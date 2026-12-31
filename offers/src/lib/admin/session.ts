import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { adminConfigured } from "@/lib/server/env";
import { sessionClient } from "@/lib/server/supabase";

export type Role = "viewer" | "reviewer" | "admin";
const rank: Record<Role, number> = { viewer: 0, reviewer: 1, admin: 2 };

/** Verifies the session with the auth server and loads the role. One lookup per request. */
const current = cache(async () => {
  if (!adminConfigured) return null;
  const supabase = await sessionClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const { data: row } = await supabase
    .from("admin_users").select("full_name, role, active").eq("user_id", data.user.id).maybeSingle();
  if (!row?.active) return null;
  return { supabase, id: data.user.id, name: row.full_name as string, role: row.role as Role };
});

export async function requireAdmin() {
  const admin = await current();
  if (!admin) redirect("/admin/login");
  return { ...admin, can: (min: Role) => rank[admin.role] >= rank[min] };
}
