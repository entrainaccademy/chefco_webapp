import { Router } from "express";
import { userAddressesRouter } from "./addresses.js";
import { userAuthRouter } from "./auth.js";
import { userCategoriesRouter } from "./categories.js";
import { userHelpRouter } from "./help.js";
import { userOrdersRouter } from "./orders.js";
import { userProductsRouter } from "./products.js";
import { userSettingsRouter } from "./settings.js";

export const userRouter = Router();

userRouter.use("/auth", userAuthRouter);
userRouter.use("/addresses", userAddressesRouter);
userRouter.use("/categories", userCategoriesRouter);
userRouter.use("/products", userProductsRouter);
userRouter.use("/orders", userOrdersRouter);
userRouter.use("/settings", userSettingsRouter);
userRouter.use("/help", userHelpRouter);
