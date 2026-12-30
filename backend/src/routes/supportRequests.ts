import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { HttpError } from "../middleware/errors.js";
import { SUPPORT_REQUEST_STATUSES, SupportRequest } from "../models/SupportRequest.js";
import { recordAudit } from "../utils/audit.js";

export const supportRequestsRouter = Router();

supportRequestsRouter.use(requireAuth);

const statusInput = z.object({
  status: z.enum(SUPPORT_REQUEST_STATUSES),
});

supportRequestsRouter.get("/", async (req, res, next) => {
  try {
    const filter: Record<string, unknown> = {};
    if (typeof req.query.status === "string") {
      filter.status = req.query.status;
    }
    const supportRequests = await SupportRequest.find(filter).sort({ createdAt: -1 });
    res.json({ supportRequests });
  } catch (error) {
    next(error);
  }
});

supportRequestsRouter.patch("/:id/status", async (req, res, next) => {
  try {
    const { status } = statusInput.parse(req.body);
    const previous = await SupportRequest.findById(req.params.id);
    const supportRequest = await SupportRequest.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!supportRequest) throw new HttpError(404, "Support request not found");
    if (previous?.status !== status) await recordAudit(req, { action: "Status changed", entityType: "support", entityId: supportRequest._id.toString(), entityLabel: `Request from ${supportRequest.name}`, details: `${previous?.status ?? "unknown"} → ${status}` });
    res.json({ supportRequest });
  } catch (error) {
    next(error);
  }
});
