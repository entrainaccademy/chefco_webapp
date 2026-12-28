import { Router } from "express";
import { userAuthRouter } from "./auth.js";
import { userCategoriesRouter } from "./categories.js";
import { userOrdersRouter } from "./orders.js";
import { userProductsRouter } from "./products.js";
import { userSettingsRouter } from "./settings.js";

export const userRouter = Router();

userRouter.use("/auth", userAuthRouter);
userRouter.use("/categories", userCategoriesRouter);
userRouter.use("/products", userProductsRouter);
userRouter.use("/orders", userOrdersRouter);
userRouter.use("/settings", userSettingsRouter);
