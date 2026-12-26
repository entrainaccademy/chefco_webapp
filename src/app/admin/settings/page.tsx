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
      <h1 className="text-2xl font-semibold text-gray-900">Settings</h1>
      <div className="mt-4">
        <SettingsForm settings={settings} />
      </div>
    </div>
  );
}
