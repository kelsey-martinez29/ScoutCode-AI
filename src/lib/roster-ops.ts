import { generateAccessCode, generateAccountId, normalizeCode, scoutAuthEmail } from "./codes";
import {
  MAX_SCOUTS_PER_COUNSELOR,
  canAddScout,
  remainingRosterSpots,
  rosterLimitMessage,
} from "./roster-limit";
import { formatScoutInitials, normalizeInitial } from "./scout-identity";
import { deriveScoutPassword, generateScoutPin, isWeakPin } from "./scout-pin";

export type DemoScout = {
  firstInitial: string;
  middleInitial: string | null;
  lastInitial: string;
};

export const DEMO_SCOUTS: DemoScout[] = [
  { firstInitial: "A", middleInitial: null, lastInitial: "Q" },
  { firstInitial: "B", middleInitial: "X", lastInitial: "Z" },
  { firstInitial: "C", middleInitial: null, lastInitial: "Z" },
  { firstInitial: "D", middleInitial: "Q", lastInitial: "X" },
  { firstInitial: "E", middleInitial: null, lastInitial: "X" },
  { firstInitial: "F", middleInitial: null, lastInitial: "Z" },
  { firstInitial: "G", middleInitial: "A", lastInitial: "Q" },
  { firstInitial: "H", middleInitial: null, lastInitial: "X" },
  { firstInitial: "J", middleInitial: null, lastInitial: "Q" },
  { firstInitial: "K", middleInitial: "L", lastInitial: "Z" },
  { firstInitial: "M", middleInitial: null, lastInitial: "X" },
  { firstInitial: "N", middleInitial: null, lastInitial: "Q" },
  { firstInitial: "P", middleInitial: "R", lastInitial: "Z" },
  { firstInitial: "R", middleInitial: null, lastInitial: "X" },
  { firstInitial: "S", middleInitial: null, lastInitial: "Q" },
];

// The real Supabase admin client and the in-memory test double both satisfy this.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AdminClient = any;

export type CreatedScout = { id: string; accountId: string; pin: string; name: string };

export async function countCounselorScouts(
  admin: AdminClient,
  counselorId: string,
): Promise<number> {
  const { count, error } = await admin
    .from("scouts")
    .select("id", { count: "exact", head: true })
    .eq("counselor_id", counselorId);
  if (error) throw new Error("Could not count this counselor's roster.");
  return count ?? 0;
}

export async function getOwnedScout(
  admin: AdminClient,
  counselorId: string,
  scoutId: string,
): Promise<{
  id: string;
  account_id: string;
  first_initial: string;
  middle_initial: string | null;
  last_initial: string;
  counselor_id: string | null;
  active: boolean;
} | null> {
  const { data, error } = await admin
    .from("scouts")
    .select("id, account_id, first_initial, middle_initial, last_initial, counselor_id, active")
    .eq("id", scoutId)
    .eq("counselor_id", counselorId)
    .maybeSingle();
  if (error) throw new Error("Could not load Scout.");
  return data ?? null;
}

export async function createOwnedScout(
  admin: AdminClient,
  counselorId: string,
  firstInitial: string,
  middleInitial: string | null,
  lastInitial: string,
  isDemo: boolean,
  chosenPin?: string,
): Promise<CreatedScout> {
  const count = await countCounselorScouts(admin, counselorId);
  if (!canAddScout(count)) {
    throw Object.assign(new Error(rosterLimitMessage()), { code: "ROSTER_FULL" });
  }
  const pin = chosenPin ?? generateScoutPin();
  if (isWeakPin(pin)) throw new Error("Choose a less obvious 4-digit PIN.");
  const accountId = generateAccountId();
  const first = normalizeInitial(firstInitial);
  const last = normalizeInitial(lastInitial);
  const middle = middleInitial ? normalizeInitial(middleInitial) : null;
  const { data: u, error } = await admin.auth.admin.createUser({
    email: scoutAuthEmail(accountId),
    password: normalizeCode(generateAccessCode()),
    email_confirm: true,
    app_metadata: { scout: true },
  });
  if (error || !u.user) throw new Error("Could not create scout account");
  const id = u.user.id;
  const password = await deriveScoutPassword(id, pin);
  const pw = await admin.auth.admin.updateUserById(id, { password });
  const r1 = await admin.from("user_roles").insert({ user_id: id, role: "scout" });
  const r2 = await admin.from("scouts").insert({
    id,
    account_id: accountId,
    first_initial: first,
    middle_initial: middle,
    last_initial: last,
    is_demo: isDemo,
    counselor_id: counselorId,
  });
  if (pw.error || r1.error || r2.error) {
    await admin.auth.admin.deleteUser(id);
    throw new Error("Could not save scout profile");
  }
  return {
    id,
    accountId,
    pin,
    name: formatScoutInitials({ first_initial: first, middle_initial: middle, last_initial: last }),
  };
}

export async function createOwnedDemoRoster(
  admin: AdminClient,
  counselorId: string,
): Promise<{ ok: true; credentials: CreatedScout[] } | { ok: false; error: string }> {
  const free = remainingRosterSpots(await countCounselorScouts(admin, counselorId));
  if (free <= 0) return { ok: false, error: "Roster is already full." };
  const credentials: CreatedScout[] = [];
  for (const demo of DEMO_SCOUTS.slice(0, free)) {
    credentials.push(
      await createOwnedScout(
        admin,
        counselorId,
        demo.firstInitial,
        demo.middleInitial,
        demo.lastInitial,
        true,
      ),
    );
  }
  return { ok: true, credentials };
}

export async function deleteOwnedScout(
  admin: AdminClient,
  counselorId: string,
  scoutId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const scout = await getOwnedScout(admin, counselorId, scoutId);
  if (!scout) return { ok: false, error: "Scout not found" };

  const loginById = await admin
    .from("login_attempts")
    .delete()
    .eq("account_key", `scout:${scout.id}`);
  const loginByAccount = await admin
    .from("login_attempts")
    .delete()
    .eq("account_key", `scout:${scout.account_id}`);
  if (loginById.error || loginByAccount.error)
    return { ok: false, error: "Could not delete Scout login history." };

  // responses, signoffs, code_drafts, and lesson_progress cascade from scouts.id
  const removed = await admin
    .from("scouts")
    .delete()
    .eq("id", scoutId)
    .eq("counselor_id", counselorId);
  if (removed.error) return { ok: false, error: "Could not delete Scout record." };

  // user_roles cascade from auth.users
  const auth = await admin.auth.admin.deleteUser(scoutId);
  if (auth.error)
    return {
      ok: false,
      error: "Scout record deleted, but the login account could not be removed.",
    };

  return { ok: true };
}

export { MAX_SCOUTS_PER_COUNSELOR };
