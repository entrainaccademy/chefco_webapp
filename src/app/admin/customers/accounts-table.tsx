"use client";

import { useState } from "react";
import type { CustomerAccount } from "@/lib/types";
import { TablePagination, useTablePagination } from "../table-pagination";
import { ContactIcons } from "./contact-icons";

export function AccountsTable({ accounts }: { accounts: CustomerAccount[] }) {
  const [query, setQuery] = useState("");
  const search = query.trim().toLowerCase();
  const filteredAccounts = accounts.filter((account) =>
    !search || `${account.name} ${account.email} ${account.phone}`.toLowerCase().includes(search),
  );
  const pagination = useTablePagination(filteredAccounts, search);

  if (accounts.length === 0) {
    return <p className="admin-empty">No customer accounts yet. Use "Add customer" to create one.</p>;
  }

  return (
    <div>
      <div className="admin-list-toolbar">
        <div className="admin-search"><label htmlFor="account-search" className="admin-label">Search accounts</label><input id="account-search" className="admin-field" type="search" placeholder="Name, email, or phone" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
      </div>
      <p className="admin-list-count">Showing {filteredAccounts.length} of {accounts.length} accounts</p>
      {filteredAccounts.length === 0 ? <p className="admin-empty">No accounts match your search.</p> : <div className="admin-table-wrap"><table className="admin-table">
        <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Status</th><th>Joined</th><th /></tr></thead>
        <tbody>{pagination.visibleItems.map((account) => <tr key={account._id}>
          <td>{account.name}</td>
          <td>{account.email}</td>
          <td>{account.phone}</td>
          <td><span className={`rounded-full px-2 py-0.5 text-xs font-medium ${account.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>{account.isActive ? "Active" : "Inactive"}</span></td>
          <td>{new Date(account.createdAt).toLocaleDateString()}</td>
          <td><ContactIcons phone={account.phone} name={account.name} /></td>
        </tr>)}</tbody>
      </table></div>}
      <TablePagination page={pagination.page} totalPages={pagination.totalPages} firstItem={pagination.firstItem} lastItem={pagination.lastItem} totalItems={filteredAccounts.length} onPageChange={pagination.setPage} />
    </div>
  );
}
