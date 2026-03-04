const serviceService = require("../services/serviceService");
const { successMessage, errorMessage } = require("@/helpers/utilityFunctions");
const getAllServices = async (req, res) => {
  try {
    const { page = 1, limit = 10, category, search } = req.query;
    const services = await serviceService.getAllServices({
      page,
      limit,
      category,
      search,
    });

    return res
      .status(200)
      .json(successMessage(services, "Services retrieved successfully"));
  } catch (error) {
    console.error("Error in getAllServices:", error);
    return res
      .status(error.statusCode || 500)
      .json(errorMessage(null, error.message || "Failed to retrieve services"));
  }
};
const getServiceById = async (req, res) => {
  try {
    const { id } = req.params;
    const service = await serviceService.getServiceById(id);

    return res
      .status(200)
      .json(successMessage(service, "Service retrieved successfully"));
  } catch (error) {
    console.error("Error in getServiceById:", error);
    return res
      .status(error.statusCode || 500)
      .json(errorMessage(null, error.message || "Failed to retrieve service"));
  }
};
const getUserServices = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;
    const services = await serviceService.getUserServices(userId, {
      page,
      limit,
    });

    return res
      .status(200)
      .json(successMessage(services, "User services retrieved successfully"));
  } catch (error) {
    console.error("Error in getUserServices:", error);
    return res
      .status(error.statusCode || 500)
      .json(
        errorMessage(null, error.message || "Failed to retrieve user services")
      );
  }
};
const addUserService = async (req, res) => {
  try {
    const userId = req.user.id;
    const serviceData = req.body;

    const userService = await serviceService.addUserService(
      userId,
      serviceData
    );

    return res
      .status(201)
      .json(successMessage(userService, "Service added successfully"));
  } catch (error) {
    console.error("Error in addUserService:", error);
    return res
      .status(error.statusCode || 500)
      .json(errorMessage(null, error.message || "Failed to add service"));
  }
};
const updateUserService = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const updateData = req.body;

    const userService = await serviceService.updateUserService(
      userId,
      id,
      updateData
    );

    return res
      .status(200)
      .json(successMessage(userService, "Service updated successfully"));
  } catch (error) {
    console.error("Error in updateUserService:", error);
    return res
      .status(error.statusCode || 500)
      .json(errorMessage(null, error.message || "Failed to update service"));
  }
};
const removeUserService = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    await serviceService.removeUserService(userId, id);

    return res
      .status(200)
      .json(successMessage(null, "Service removed successfully"));
  } catch (error) {
    console.error("Error in removeUserService:", error);
    return res
      .status(error.statusCode || 500)
      .json(errorMessage(null, error.message || "Failed to remove service"));
  }
};

const getAllServiceTypes = async (req, res) => {
  try {
    const { page = 1, limit = 10, serviceId, search } = req.query;
    const serviceTypes = await serviceService.getAllServiceTypes({
      page,
      limit,
      serviceId,
      search,
    });

    return res
      .status(200)
      .json(successMessage(serviceTypes, "Service types retrieved successfully"));
  } catch (error) {
    console.error("Error in getAllServiceTypes:", error);
    return res
      .status(error.statusCode || 500)
      .json(errorMessage(null, error.message || "Failed to retrieve service types"));
  }
};
const getServiceTypeById = async (req, res) => {
  try {
    const { id } = req.params;
    const serviceType = await serviceService.getServiceTypeById(id);

    return res
      .status(200)
      .json(successMessage(serviceType, "Service type retrieved successfully"));
  } catch (error) {
    console.error("Error in getServiceTypeById:", error);
    return res
      .status(error.statusCode || 500)
      .json(errorMessage(null, error.message || "Failed to retrieve service type"));
  }
};

module.exports = {
  getAllServices,
  getServiceById,
  getUserServices,
  addUserService,
  updateUserService,
  removeUserService,
  getAllServiceTypes,
  getServiceTypeById,
};
