"use client";

import { useState } from "react";
import type { Customer, CustomerAccount } from "@/lib/types";
import { CustomersTable } from "./customers-table";
import { AccountsTable } from "./accounts-table";

export function CustomersTabs({ accounts, customers }: { accounts: CustomerAccount[]; customers: Customer[] }) {
  const [tab, setTab] = useState<"accounts" | "orders">("accounts");

  return (
    <div>
      <div className="admin-tabs">
        <button type="button" className={`admin-tab${tab === "accounts" ? " is-active" : ""}`} onClick={() => setTab("accounts")}>
          Customer accounts <span className="admin-tab-count">{accounts.length}</span>
        </button>
        <button type="button" className={`admin-tab${tab === "orders" ? " is-active" : ""}`} onClick={() => setTab("orders")}>
          Order history <span className="admin-tab-count">{customers.length}</span>
        </button>
      </div>

      {tab === "accounts" ? (
        <div className="mt-5">
          <p className="mb-4 text-sm text-gray-500">Registered website logins, including ones you create here.</p>
          <AccountsTable accounts={accounts} />
        </div>
      ) : (
        <div className="mt-5">
          <p className="mb-4 text-sm text-gray-500">Customers derived from past orders (including guest checkouts).</p>
          <CustomersTable customers={customers} />
        </div>
      )}
    </div>
  );
}
