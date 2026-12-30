import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { AuditLog } from "../models/AuditLog.js";

export const auditLogsRouter = Router();
auditLogsRouter.use(requireAuth);

const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  entityType: z.string().optional(),
  search: z.string().trim().max(100).optional(),
});

auditLogsRouter.get("/", async (req, res, next) => {
  try {
    const { page, entityType, search } = querySchema.parse(req.query);
    const filter: Record<string, unknown> = {};
    if (entityType && entityType !== "all") filter.entityType = entityType;
    if (search) {
      const safe = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const pattern = new RegExp(safe, "i");
      filter.$or = [{ actorName: pattern }, { actorEmail: pattern }, { entityLabel: pattern }, { action: pattern }];
    }
    const limit = 25;
    const [logs, total] = await Promise.all([
      AuditLog.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      AuditLog.countDocuments(filter),
    ]);
    res.json({ logs, page, total, totalPages: Math.max(1, Math.ceil(total / limit)) });
  } catch (error) {
    next(error);
  }
});
