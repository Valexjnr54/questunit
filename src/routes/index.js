import { Router } from "express";
import swaggerUi from "swagger-ui-express";

import * as homeController from "@/controllers/home";
import swaggerDocument from "../../swagger.json";
import userRoutes from "./userRoutes";
import authRoutes from "./authRoutes";
import profileRoutes from "./profileRoutes";
import serviceRoutes from "./serviceRoutes";
import toolRoutes from "./toolRoutes";
import adminRoutes from "./adminRoutes";
import requestRoutes from "./requestRoutes";
import rendererRoutes from "./rendererRoutes";
import rendererSearchRoutes from "./rendererSearchRoutes";
import dispatchRoutes from "./dispatchRoutes";
import chatRoutes from "./chatRoutes";
import walletRoutes from "./walletRoutes";
import reviewRoutes from "./reviewRoutes";
import safetyRoutes from "./safetyRoutes";
import programRoutes from "./programRoutes";
import uploadRoutes from "./uploadRoutes";

const router = Router();

router.get("/", homeController.index);

router.get("/health", homeController.healthCheck);
router.use("/api-docs", swaggerUi.serve);
router.get("/api-docs", swaggerUi.setup(swaggerDocument));
router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/users", profileRoutes);
router.use("/", serviceRoutes);
router.use("/", toolRoutes);
router.use("/", requestRoutes);
router.use("/", rendererRoutes);
router.use("/", rendererSearchRoutes);
router.use("/", dispatchRoutes);
router.use("/", chatRoutes);
router.use("/", walletRoutes);
router.use("/", reviewRoutes);
router.use("/", safetyRoutes);
router.use("/", programRoutes);
router.use("/admin", adminRoutes);
router.use("/upload", uploadRoutes);

export default router;
