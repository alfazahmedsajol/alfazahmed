import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { FilePlus2, FolderPlus, ImageUp, Mail } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/admin/")({
  head: () => ({
    meta: [
      { title: "Admin dashboard — Alfaz Ahmed" },
      { name: "description", content: "Manage site content." },
      { property: "og:title", content: "Admin dashboard — Alfaz Ahmed" },
      { property: "og:description", content: "Manage site content." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

type T = "projects" | "blog_posts" | "skills" | "services" | "certifications" | "messages";
async function count(table: T, filter?: [string, string | boolean]) {
  let q = supabase.from(table).select("id", { count: "exact", head: true });
  if (filter) q = q.eq(filter[0], filter[1] as never);
  const { count: c, error } = await q;
  if (error) throw error;
  return c ?? 0;
}

function AdminPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const admin = useQuery({
    queryKey: ["is-admin"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("claim_owner_admin");
      if (error) throw error;
      return data === true;
    },
  });
  const stats = useQuery({
    enabled: admin.data === true,
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const [p, pp, b, bp, s, sv, c, m] = await Promise.all([
        count("projects"), count("projects", ["status", "published"]),
        count("blog_posts"), count("blog_posts", ["status", "published"]),
        count("skills"), count("services"), count("certifications"),
        count("messages", ["is_read", false]),
      ]);
      const { data: msgs } = await supabase.from("messages").select("id,name,subject,created_at").order("created_at", { ascending: false }).limit(5);
      return { cards: [["Total projects", p], ["Published projects", pp], ["Blog posts", b], ["Published posts", bp], ["Skills", s], ["Services", sv], ["Certifications", c], ["Unread messages", m]] as const, msgs: msgs ?? [] };
    },
  });

  async function logout() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  if (admin.isLoading) return <p className="p-10 text-muted-foreground">Checking access…</p>;
  if (!admin.data)
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-semibold">Not authorized</h1>
        <p className="mt-2 text-muted-foreground">This account doesn't have admin access. Confirm your email first if you just signed up.</p>
        <Button className="mt-6" variant="outline" onClick={logout}>Sign out</Button>
      </div>
    );

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-semibold">Dashboard</h1>
        <Button variant="outline" onClick={logout}>Log out</Button>
      </div>
      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        {([
          ["/admin/$section", { section: "blog" }, "New post", FilePlus2],
          ["/admin/$section", { section: "projects" }, "Add project", FolderPlus],
          ["/admin/media", undefined, "Upload media", ImageUp],
          ["/admin/messages", undefined, "Messages", Mail],
        ] as const).map(([to, params, label, Icon]) => (
          <Link
            key={label}
            to={to}
            params={params as never}
            className="group flex items-center gap-3 rounded-xl border border-primary/30 bg-primary/10 p-4 text-sm font-medium text-primary transition-all hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-lg"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground"><Icon className="h-4 w-4" /></span>
            {label}
          </Link>
        ))}
      </div>
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {(stats.data?.cards ?? []).map(([label, n]) => (
          <div key={label} className={`panel relative overflow-hidden p-5 ${label === "Unread messages" && n > 0 ? "border-primary/60" : ""}`}>
            <span className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-primary to-accent" aria-hidden />
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
            <p className="mt-2 font-display text-3xl font-bold text-primary">{n}</p>
          </div>
        ))}
      </div>
      <h2 className="mt-10 font-display text-xl">Recent messages</h2>
      <div className="panel mt-4 divide-y divide-border">
        {stats.data?.msgs.length ? stats.data.msgs.map((m) => (
          <Link key={m.id} to="/admin/messages" className="flex justify-between gap-3 p-4 text-sm transition-colors hover:bg-primary/5">
            <span className="min-w-0 truncate">{m.name} — {m.subject ?? "(no subject)"}</span>
            <span className="text-muted-foreground">{new Date(m.created_at).toLocaleDateString()}</span>
          </Link>
        )) : <p className="p-4 text-sm text-muted-foreground">No messages yet.</p>}
      </div>
    </div>
  );
}
