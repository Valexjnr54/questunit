const toolService = require("../services/toolService");
const { successMessage, errorMessage } = require("@/helpers/utilityFunctions");
const getAllTools = async (req, res) => {
  try {
    const { page = 1, limit = 10, category, search } = req.query;
    const tools = await toolService.getAllTools({
      page,
      limit,
      category,
      search,
    });

    return res
      .status(200)
      .json(successMessage(tools, "Tools retrieved successfully"));
  } catch (error) {
    console.error("Error in getAllTools:", error);
    return res
      .status(error.statusCode || 500)
      .json(errorMessage(null, error.message || "Failed to retrieve tools"));
  }
};
const getToolById = async (req, res) => {
  try {
    const { id } = req.params;
    const tool = await toolService.getToolById(id);

    return res
      .status(200)
      .json(successMessage(tool, "Tool retrieved successfully"));
  } catch (error) {
    console.error("Error in getToolById:", error);
    return res
      .status(error.statusCode || 500)
      .json(errorMessage(null, error.message || "Failed to retrieve tool"));
  }
};
const getUserTools = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;
    const tools = await toolService.getUserTools(userId, { page, limit });

    return res
      .status(200)
      .json(successMessage(tools, "User tools retrieved successfully"));
  } catch (error) {
    console.error("Error in getUserTools:", error);
    return res
      .status(error.statusCode || 500)
      .json(
        errorMessage(null, error.message || "Failed to retrieve user tools")
      );
  }
};
const addUserTool = async (req, res) => {
  try {
    const userId = req.user.id;
    const toolData = req.body;

    const userTool = await toolService.addUserTool(userId, toolData);

    return res
      .status(201)
      .json(successMessage(userTool, "Tool added successfully"));
  } catch (error) {
    console.error("Error in addUserTool:", error);
    return res
      .status(error.statusCode || 500)
      .json(errorMessage(null, error.message || "Failed to add tool"));
  }
};
const updateUserTool = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const updateData = req.body;

    const userTool = await toolService.updateUserTool(userId, id, updateData);

    return res
      .status(200)
      .json(successMessage(userTool, "Tool updated successfully"));
  } catch (error) {
    console.error("Error in updateUserTool:", error);
    return res
      .status(error.statusCode || 500)
      .json(errorMessage(null, error.message || "Failed to update tool"));
  }
};
const removeUserTool = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    await toolService.removeUserTool(userId, id);

    return res
      .status(200)
      .json(successMessage(null, "Tool removed successfully"));
  } catch (error) {
    console.error("Error in removeUserTool:", error);
    return res
      .status(error.statusCode || 500)
      .json(errorMessage(null, error.message || "Failed to remove tool"));
  }
};

module.exports = {
  getAllTools,
  getToolById,
  getUserTools,
  addUserTool,
  updateUserTool,
  removeUserTool,
};
