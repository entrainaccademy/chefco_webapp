import { cookies } from "next/headers";
import Link from "next/link";
import { apiFetchServer } from "@/lib/api";
import type { Customer, CustomerAccount } from "@/lib/types";
import { CustomersTabs } from "./customers-tabs";

export const instant = false;

export default async function CustomersPage() {
  const cookieHeader = (await cookies()).toString();
  const [{ customers }, { accounts }] = await Promise.all([
    apiFetchServer<{ customers: Customer[] }>("/customers", cookieHeader),
    apiFetchServer<{ accounts: CustomerAccount[] }>("/customers/accounts", cookieHeader),
  ]);

  return (
    <div>
      <div className="admin-page-header">
        <div><h1 className="admin-page-title">Customers</h1></div>
        <Link href="/admin/customers/new" className="admin-btn-primary">Add customer</Link>
      </div>

      <CustomersTabs accounts={accounts} customers={customers} />
    </div>
  );
}
