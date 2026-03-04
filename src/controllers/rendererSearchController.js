const rendererSearchService = require("../services/rendererSearchService");
const { successMessage, errorMessage } = require("@/helpers/utilityFunctions");
const searchRenderers = async (req, res) => {
  try {
    const { serviceId, lat, lng, radiusKm, scheduledAt, page, limit } =
      req.query;

    const results = await rendererSearchService.searchRenderers({
      serviceId: parseInt(serviceId),
      lat: parseFloat(lat),
      lng: parseFloat(lng),
      radiusKm: radiusKm ? parseFloat(radiusKm) : 5,
      scheduledAt,
      page,
      limit,
    });

    return res
      .status(200)
      .json(successMessage(results, "Renderers found successfully"));
  } catch (error) {
    console.error("Error in searchRenderers:", error);
    return res
      .status(error.statusCode || 500)
      .json(
        errorMessage(null, error.message || "Failed to search renderers")
      );
  }
};

module.exports = {
  searchRenderers,
};
