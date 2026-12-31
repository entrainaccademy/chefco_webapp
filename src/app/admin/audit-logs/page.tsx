import { cookies } from "next/headers";
import Link from "next/link";
import { apiFetchServer } from "@/lib/api";
import type { AuditLog } from "@/lib/types";
import { FilterToggle } from "../filter-toggle";

export const instant = false;

const TYPES = ["product", "category", "order", "settings", "faq", "support", "session"];

function pageHref(page: number, search: string, entityType: string) {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (entityType !== "all") params.set("entityType", entityType);
  params.set("page", String(page));
  return `/admin/audit-logs?${params.toString()}`;
}

export default async function AuditLogsPage({ searchParams }: { searchParams: Promise<{ page?: string; search?: string; entityType?: string }> }) {
  const params = await searchParams;
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  const search = (params.search ?? "").trim().slice(0, 100);
  const entityType = TYPES.includes(params.entityType ?? "") ? params.entityType! : "all";
  const query = new URLSearchParams({ page: String(page) });
  if (search) query.set("search", search);
  if (entityType !== "all") query.set("entityType", entityType);

  const cookieHeader = (await cookies()).toString();
  const { logs, total, totalPages } = await apiFetchServer<{ logs: AuditLog[]; total: number; totalPages: number }>(`/audit-logs?${query.toString()}`, cookieHeader);

  return (
    <div>
      <div className="admin-page-header"><div><h1 className="admin-page-title">Audit logs</h1><p className="mt-1 text-sm text-[#657d79]">Changes made in the admin panel</p></div></div>
      <form method="get" className="admin-list-toolbar">
        <FilterToggle id="audit-filter-toggle" />
        <div className="admin-toolbar-top">
          <div className="admin-search"><label htmlFor="audit-search" className="admin-label">Search logs</label><input id="audit-search" name="search" type="search" defaultValue={search} placeholder="Admin, action, or item" className="admin-field" /></div>
        </div>
        <div className="admin-filter-extra">
          <div className="admin-filter"><label htmlFor="audit-type" className="admin-label">Area</label><select id="audit-type" name="entityType" defaultValue={entityType} className="admin-field"><option value="all">All areas</option>{TYPES.map((type) => <option key={type} value={type}>{type.charAt(0).toUpperCase() + type.slice(1)}</option>)}</select></div>
          <button type="submit" className="admin-btn-secondary">Filter</button>
        </div>
      </form>
      <p className="admin-list-count">{total} {total === 1 ? "entry" : "entries"}</p>
      {logs.length === 0 ? <p className="admin-empty">No audit entries found.</p> : (
        <div className="admin-table-wrap admin-audit-scroll"><table className="admin-table admin-audit-table">
          <thead><tr><th>When</th><th>Admin</th><th>Action</th><th>Area</th><th>Item</th><th>Details</th></tr></thead>
          <tbody>{logs.map((log) => <tr key={log._id}>
            <td className="whitespace-nowrap">{new Date(log.createdAt).toLocaleString()}</td>
            <td><span className="font-semibold">{log.actorName}</span><br /><span className="text-xs text-[#657d79]">{log.actorEmail}</span></td>
            <td className="whitespace-nowrap font-semibold">{log.action}</td>
            <td className="capitalize">{log.entityType}</td>
            <td>{log.entityLabel}</td>
            <td>{log.details ?? "—"}</td>
          </tr>)}</tbody>
        </table></div>
      )}
      {totalPages > 1 && <nav aria-label="Audit log pages" className="admin-pagination"><span>Page {page} of {totalPages}</span><div className="flex gap-2">{page > 1 && <Link className="admin-page-button" href={pageHref(page - 1, search, entityType)}>Previous</Link>}{page < totalPages && <Link className="admin-page-button" href={pageHref(page + 1, search, entityType)}>Next</Link>}</div></nav>}
    </div>
  );
}
