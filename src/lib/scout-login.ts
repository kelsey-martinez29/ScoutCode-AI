import { pickerLabels } from "./scout-identity";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AdminClient = { from: (table: string) => any };

export async function counselorBySlug(admin: AdminClient, slug: string) {
  const { data, error } = await admin
    .from("counselors")
    .select("id, roster_slug")
    .eq("roster_slug", slug)
    .maybeSingle();
  if (error) throw new Error("Could not load roster sign-in.");
  return data as { id: string; roster_slug: string } | null;
}

export async function listActiveRosterPicker(admin: AdminClient, slug: string) {
  const counselor = await counselorBySlug(admin, slug);
  if (!counselor) return null;
  const { data, error } = await admin
    .from("scouts")
    .select("id, first_initial, middle_initial, last_initial, active, counselor_id, created_at")
    .eq("counselor_id", counselor.id)
    .eq("active", true)
    .order("created_at");
  if (error) throw new Error("Could not load roster sign-in.");
  return {
    counselorId: counselor.id,
    scouts: pickerLabels(data ?? []),
  };
}

/** A Scout may sign in only through their own counselor's roster link. */
export async function scoutOnCounselorRoster(
  admin: AdminClient,
  slug: string,
  scoutId: string,
): Promise<{ id: string; account_id: string; active: boolean; counselor_id: string } | null> {
  const counselor = await counselorBySlug(admin, slug);
  if (!counselor) return null;
  const { data, error } = await admin
    .from("scouts")
    .select("id, account_id, active, counselor_id")
    .eq("id", scoutId)
    .eq("counselor_id", counselor.id)
    .maybeSingle();
  if (error) throw new Error("Could not load Scout.");
  if (!data?.active) return null;
  return data;
}
