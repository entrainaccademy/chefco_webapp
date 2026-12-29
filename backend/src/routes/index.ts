import { Router } from "express";
import { authRouter } from "./auth.js";
import { categoriesRouter } from "./categories.js";
import { customersRouter } from "./customers.js";
import { dashboardRouter } from "./dashboard.js";
import { faqsRouter } from "./faqs.js";
import { healthRouter } from "./health.js";
import { ordersRouter } from "./orders.js";
import { productsRouter } from "./products.js";
import { settingsRouter } from "./settings.js";
import { supportRequestsRouter } from "./supportRequests.js";
import { uploadsRouter } from "./uploads.js";
import { userRouter } from "./user/index.js";

export const apiRouter = Router();

apiRouter.use("/health", healthRouter);
apiRouter.use("/auth", authRouter);
apiRouter.use("/categories", categoriesRouter);
apiRouter.use("/products", productsRouter);
apiRouter.use("/orders", ordersRouter);
apiRouter.use("/customers", customersRouter);
apiRouter.use("/settings", settingsRouter);
apiRouter.use("/dashboard", dashboardRouter);
apiRouter.use("/uploads", uploadsRouter);
apiRouter.use("/faqs", faqsRouter);
apiRouter.use("/support-requests", supportRequestsRouter);
apiRouter.use("/user", userRouter);
