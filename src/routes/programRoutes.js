const express = require("express");
const router = express.Router();
const programController = require("@/controllers/programController");

// Public routes — accessible by the renderer app (no auth required)
router.get("/programs", programController.getAllPrograms);
router.get("/programs/:id", programController.getProgramById);
router.get("/programs/:programId/stages", programController.getStagesByProgram);
router.get("/stages/:id", programController.getStageById);
router.get("/stages/:stageId/videos", programController.getVideosByStage);
router.get("/videos/:id", programController.getVideoById);

module.exports = router;
