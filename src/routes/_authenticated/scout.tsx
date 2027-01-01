import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AppHeader, NavLink } from "@/components/AppHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getMyRole } from "@/lib/session";
import { meQuery } from "@/lib/queries";
import { formatScoutInitials } from "@/lib/scout-identity";
import { ArtPicture } from "@/components/art/ArtPicture";

export const Route = createFileRoute("/_authenticated/scout")({
  beforeLoad: async () => {
    const role = await getMyRole();
    if (role === "counselor") throw redirect({ to: "/counselor" });
    if (role !== "scout") throw redirect({ to: "/auth" });
  },
  head: () => ({
    meta: [
      { title: "My badge — ScoutCode AI" },
      { name: "description", content: "Your Programming merit badge progress." },
    ],
  }),
  component: ScoutLayout,
});

function ScoutLayout() {
  const { data } = useQuery(meQuery);
  const s = data?.scout;
  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader
        home="/scout"
        who={s ? `${formatScoutInitials(s)}${s.is_demo ? " · FICTIONAL DEMO" : ""}` : ""}
        nav={
          <>
            <NavLink to="/scout">My modules</NavLink>
            <NavLink to="/scout/start">Start</NavLink>
            <NavLink to="/scout/lab">Code Lab</NavLink>
            <NavLink to="/scout/glossary">Glossary</NavLink>
            <NavLink to="/scout/resources">Resources</NavLink>
          </>
        }
      />
      <div className="no-print mx-auto hidden max-w-7xl justify-end px-4 pt-4 sm:flex sm:px-8">
        <ArtPicture
          name="compass-brass"
          alt=""
          decorative
          imgClassName="h-16 w-auto"
        />
      </div>
      <div className="flex-1">
        <Outlet />
      </div>
      <SiteFooter band />
    </div>
  );
}
