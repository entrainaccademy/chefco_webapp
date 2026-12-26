import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { apiFetchServer, ApiError } from "@/lib/api";
import { AdminShell } from "./admin-shell";

export const instant = false;

interface MeResponse {
  admin: { id: string; name: string; email: string };
}

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const cookieHeader = (await cookies()).toString();

  let admin: MeResponse["admin"];
  try {
    const data = await apiFetchServer<MeResponse>("/auth/me", cookieHeader);
    admin = data.admin;
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      redirect("/login");
    }
    throw err;
  }

  return <AdminShell admin={admin}>{children}</AdminShell>;
}
