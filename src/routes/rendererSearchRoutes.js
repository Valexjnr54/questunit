const express = require("express");
const router = express.Router();
const rendererSearchController = require("../controllers/rendererSearchController");
const { validateRequest } = require("@/middleware");
const {
  searchRenderersValidation,
} = require("@/validations/rendererSearchValidations");
router.get(
  "/renderers/search",
  validateRequest(searchRenderersValidation),
  rendererSearchController.searchRenderers
);

module.exports = router;
