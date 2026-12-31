"use client";

import { useState } from "react";
import type { Customer } from "@/lib/types";
import { TablePagination, useTablePagination } from "../table-pagination";
import { ContactIcons } from "./contact-icons";
import { FilterToggle } from "../filter-toggle";

export function CustomersTable({ customers }: { customers: Customer[] }) {
  const [query, setQuery] = useState("");
  const [orderFilter, setOrderFilter] = useState("all");
  const search = query.trim().toLowerCase();
  const filteredCustomers = customers.filter((customer) =>
    (!search || `${customer.name} ${customer.phone} ${customer.address ?? ""}`.toLowerCase().includes(search)) &&
    (orderFilter === "all" || (orderFilter === "repeat" ? customer.totalOrders > 1 : customer.totalOrders === 1)),
  );
  const pagination = useTablePagination(filteredCustomers, `${search}|${orderFilter}`);

  if (customers.length === 0) {
    return <p className="admin-empty">No customers yet. Customer records will appear after orders are placed.</p>;
  }

  return (
    <div>
      <div className="admin-list-toolbar">
        <FilterToggle id="customer-filter-toggle" />
        <div className="admin-toolbar-top">
          <div className="admin-search"><label htmlFor="customer-search" className="admin-label">Search customers</label><input id="customer-search" className="admin-field" type="search" placeholder="Name, phone, or address" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
        </div>
        <div className="admin-filter-extra">
          <div className="admin-filter"><label htmlFor="customer-orders-filter" className="admin-label">Orders</label><select id="customer-orders-filter" className="admin-field" value={orderFilter} onChange={(e) => setOrderFilter(e.target.value)}><option value="all">All customers</option><option value="repeat">Repeat customers</option><option value="single">One order</option></select></div>
        </div>
      </div>
      <p className="admin-list-count">Showing {filteredCustomers.length} of {customers.length} customers</p>
      {filteredCustomers.length === 0 ? <p className="admin-empty">No customers match your search or filters.</p> : <div className="admin-table-wrap admin-customers-scroll"><table className="admin-table">
        <thead><tr><th>Name</th><th>Phone</th><th>Address</th><th>Orders</th><th>Total spent</th><th>Last order</th><th /></tr></thead>
        <tbody>{pagination.visibleItems.map((customer) => <tr key={customer.phone}>
          <td>{customer.name}</td>
          <td>{customer.phone}</td>
          <td>{customer.address ?? "—"}</td>
          <td>{customer.totalOrders}</td>
          <td>₹{customer.totalSpent.toFixed(2)}</td>
          <td>{new Date(customer.lastOrderAt).toLocaleDateString()}</td>
          <td><ContactIcons phone={customer.phone} name={customer.name} /></td>
        </tr>)}</tbody>
      </table></div>}
      <TablePagination page={pagination.page} totalPages={pagination.totalPages} firstItem={pagination.firstItem} lastItem={pagination.lastItem} totalItems={filteredCustomers.length} onPageChange={pagination.setPage} />
    </div>
  );
}
