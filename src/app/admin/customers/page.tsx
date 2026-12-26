import { cookies } from "next/headers";
import { apiFetchServer } from "@/lib/api";
import type { Customer } from "@/lib/types";

export const instant = false;

export default async function CustomersPage() {
  const cookieHeader = (await cookies()).toString();
  const { customers } = await apiFetchServer<{ customers: Customer[] }>("/customers", cookieHeader);

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900">Customers</h1>
      <p className="mt-1 text-sm text-gray-500">Built from everyone who has placed an order.</p>

      {customers.length === 0 ? (
        <p className="mt-4 text-sm text-gray-500">No customers yet.</p>
      ) : (
        <table className="mt-4 w-full overflow-hidden rounded-lg border border-gray-200 bg-white text-sm">
          <thead className="bg-gray-50 text-left text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Address</th>
              <th className="px-4 py-3">Orders</th>
              <th className="px-4 py-3">Total spent</th>
              <th className="px-4 py-3">Last order</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {customers.map((customer) => (
              <tr key={customer.phone}>
                <td className="px-4 py-3 font-medium text-gray-900">{customer.name}</td>
                <td className="px-4 py-3 text-gray-500">{customer.phone}</td>
                <td className="px-4 py-3 text-gray-500">{customer.address ?? "—"}</td>
                <td className="px-4 py-3 text-gray-700">{customer.totalOrders}</td>
                <td className="px-4 py-3 text-gray-700">₹{customer.totalSpent.toFixed(2)}</td>
                <td className="px-4 py-3 text-gray-500">{new Date(customer.lastOrderAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
