const express = require("express");
const router = express.Router();
const adminController = require("@/controllers/adminController");
const serviceController = require("@/controllers/serviceController");
const programController = require("@/controllers/programController");
const { validateRequest } = require("@/middleware");
const { isAuthenticated } = require("@/middleware/isAuthenticated");
const {
  uploadServiceIcon,
  uploadServiceTypeIcon,
} = require("@/middleware/upload");
const {
  approveRendererValidation,
  rejectRendererValidation,
  createServiceValidation,
  updateServiceValidation,
  createServiceTypeValidation,
  updateServiceTypeValidation,
  createToolValidation,
  updateToolValidation,
  updateUserStatusValidation,
} = require("@/validations/adminValidations");
const {
  createProgramValidation,
  updateProgramValidation,
  createStageValidation,
  updateStageValidation,
  createVideoValidation,
  updateVideoValidation,
} = require("@/validations/programValidations");
const isAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      data: null,
      message: "Admin access required",
    });
  }
  next();
};
router.use(isAuthenticated, isAdmin);
router.get("/dashboard", adminController.getDashboard);
router.get("/renderers/pending", adminController.getPendingRenderers);
router.post(
  "/renderers/:id/approve",
  validateRequest(approveRendererValidation),
  adminController.approveRenderer
);
router.post(
  "/renderers/:id/reject",
  validateRequest(rejectRendererValidation),
  adminController.rejectRenderer
);
router.get("/services", serviceController.getAllServices);
router.get("/services/:id", serviceController.getServiceById);
router.post(
  "/services",
  uploadServiceIcon,
  validateRequest(createServiceValidation),
  adminController.createService
);
router.put(
  "/services/:id",
  uploadServiceIcon,
  validateRequest(updateServiceValidation),
  adminController.updateService
);
router.delete("/services/:id", adminController.deleteService);
router.get("/service-types", serviceController.getAllServiceTypes);
router.get("/service-types/:id", serviceController.getServiceTypeById);
router.post(
  "/service-types",
  uploadServiceTypeIcon,
  validateRequest(createServiceTypeValidation),
  adminController.createServiceType
);
router.put(
  "/service-types/:id",
  uploadServiceTypeIcon,
  validateRequest(updateServiceTypeValidation),
  adminController.updateServiceType
);
router.delete("/service-types/:id", adminController.deleteServiceType);
router.post(
  "/tools",
  validateRequest(createToolValidation),
  adminController.createTool
);
router.put(
  "/tools/:id",
  validateRequest(updateToolValidation),
  adminController.updateTool
);
router.delete("/tools/:id", adminController.deleteTool);
router.get("/users", adminController.getAllUsers);
router.get("/users/:id", adminController.getUserById);
router.put(
  "/users/:id/status",
  validateRequest(updateUserStatusValidation),
  adminController.updateUserStatus
);

// ── Programs (admin CRUD) ─────────────────────────────────────────────────────
router.get("/programs", programController.getAllPrograms);
router.get("/programs/:id", programController.getProgramById);
router.post("/programs", validateRequest(createProgramValidation), programController.createProgram);
router.put("/programs/:id", validateRequest(updateProgramValidation), programController.updateProgram);
router.delete("/programs/:id", programController.deleteProgram);

// ── Stages (admin CRUD) ───────────────────────────────────────────────────────
router.get("/programs/:programId/stages", programController.getStagesByProgram);
router.get("/stages/:id", programController.getStageById);
router.post("/stages", validateRequest(createStageValidation), programController.createStage);
router.put("/stages/:id", validateRequest(updateStageValidation), programController.updateStage);
router.delete("/stages/:id", programController.deleteStage);

// ── Videos (admin CRUD) ───────────────────────────────────────────────────────
router.get("/stages/:stageId/videos", programController.getVideosByStage);
router.get("/videos/:id", programController.getVideoById);
router.post("/videos", validateRequest(createVideoValidation), programController.createVideo);
router.put("/videos/:id", validateRequest(updateVideoValidation), programController.updateVideo);
router.delete("/videos/:id", programController.deleteVideo);

module.exports = router;
