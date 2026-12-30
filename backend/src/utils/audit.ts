import type { Request } from "express";
import { Admin } from "../models/Admin.js";
import { AuditLog } from "../models/AuditLog.js";

export async function recordAudit(req: Request, entry: {
  action: string;
  entityType: string;
  entityId?: string;
  entityLabel: string;
  details?: string;
}) {
  if (!req.adminId) return;
  try {
    const admin = await Admin.findById(req.adminId).select("name email");
    if (!admin) return;
    await AuditLog.create({
      actorId: req.adminId,
      actorName: admin.name,
      actorEmail: admin.email,
      ...entry,
    });
  } catch (error) {
    // The business action has already succeeded; do not make the client retry it.
    console.error("Could not write audit log", error);
  }
}
