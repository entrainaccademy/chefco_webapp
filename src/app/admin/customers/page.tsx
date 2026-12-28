import { cookies } from "next/headers";
import { apiFetchServer } from "@/lib/api";
import type { Customer } from "@/lib/types";
import { CustomersTable } from "./customers-table";

export const instant = false;

export default async function CustomersPage() {
  const cookieHeader = (await cookies()).toString();
  const { customers } = await apiFetchServer<{ customers: Customer[] }>("/customers", cookieHeader);

  return (
    <div>
      <div className="admin-page-header"><div><h1 className="admin-page-title">Customers</h1></div></div>
      <CustomersTable customers={customers} />
    </div>
  );
}
