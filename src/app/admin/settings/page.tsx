import { cookies } from "next/headers";
import { apiFetchServer } from "@/lib/api";
import type { Settings } from "@/lib/types";
import { SettingsForm } from "./settings-form";

export const instant = false;

export default async function SettingsPage() {
  const cookieHeader = (await cookies()).toString();
  const { settings } = await apiFetchServer<{ settings: Settings }>("/settings", cookieHeader);

  return (
    <div>
      <div className="admin-page-header"><div><h1 className="admin-page-title">Settings</h1></div></div>
      <div className="mt-6">
        <SettingsForm settings={settings} />
      </div>
    </div>
  );
}
