const adminService = require("@/services/adminService");
const { successMessage, errorMessage } = require("@/helpers/utilityFunctions");
const getDashboard = async (req, res) => {
  try {
    const dashboardData = await adminService.getDashboard();
    res.json(
      successMessage(dashboardData, "Dashboard data retrieved successfully")
    );
  } catch (error) {
    res.status(500).json(errorMessage(null, error.message));
  }
};
const getPendingRenderers = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const renderers = await adminService.getPendingRenderers({ page, limit });
    res.json(
      successMessage(renderers, "Pending renderers retrieved successfully")
    );
  } catch (error) {
    res.status(500).json(errorMessage(null, error.message));
  }
};

const approveRenderer = async (req, res) => {
  try {
    const { id } = req.params;
    const { notes, hourlyRate, availability } = req.body;
    const result = await adminService.approveRenderer(id, {
      notes,
      hourlyRate,
      availability,
    });
    res.json(successMessage(result, "Renderer approved successfully"));
  } catch (error) {
    res.status(500).json(errorMessage(null, error.message));
  }
};

const rejectRenderer = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason, notes } = req.body;
    const result = await adminService.rejectRenderer(id, { reason, notes });
    res.json(successMessage(result, "Renderer rejected successfully"));
  } catch (error) {
    res.status(500).json(errorMessage(null, error.message));
  }
};
const createService = async (req, res) => {
  try {
    const serviceData = req.body;
    if (req.file) {
      serviceData.iconUrl = req.file.cloudinaryUrl || `${req.protocol}://${req.get("host")}/uploads/icons/${req.file.filename}`;
    }
    const service = await adminService.createService(serviceData);
    res
      .status(201)
      .json(successMessage(service, "Service created successfully"));
  } catch (error) {
    res.status(500).json(errorMessage(null, error.message));
  }
};

const updateService = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    if (req.file) {
      updateData.iconUrl = req.file.cloudinaryUrl || `${req.protocol}://${req.get("host")}/uploads/icons/${req.file.filename}`;
    }
    const service = await adminService.updateService(id, updateData);
    res.json(successMessage(service, "Service updated successfully"));
  } catch (error) {
    res.status(500).json(errorMessage(null, error.message));
  }
};

const deleteService = async (req, res) => {
  try {
    const { id } = req.params;
    await adminService.deleteService(id);
    res.json(successMessage(null, "Service deleted successfully"));
  } catch (error) {
    res.status(500).json(errorMessage(null, error.message));
  }
};

const createServiceType = async (req, res) => {
  try {
    const serviceTypeData = req.body;
    if (req.file) {
      serviceTypeData.iconUrl = req.file.cloudinaryUrl || `${req.protocol}://${req.get("host")}/uploads/icons/${req.file.filename}`;
    }
    const serviceType = await adminService.createServiceType(serviceTypeData);
    res
      .status(201)
      .json(successMessage(serviceType, "Service type created successfully"));
  } catch (error) {
    res.status(500).json(errorMessage(null, error.message));
  }
};

const updateServiceType = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    if (req.file) {
      updateData.iconUrl = req.file.cloudinaryUrl || `${req.protocol}://${req.get("host")}/uploads/icons/${req.file.filename}`;
    }
    const serviceType = await adminService.updateServiceType(id, updateData);
    res.json(successMessage(serviceType, "Service type updated successfully"));
  } catch (error) {
    res.status(500).json(errorMessage(null, error.message));
  }
};

const deleteServiceType = async (req, res) => {
  try {
    const { id } = req.params;
    await adminService.deleteServiceType(id);
    res.json(successMessage(null, "Service type deleted successfully"));
  } catch (error) {
    res.status(500).json(errorMessage(null, error.message));
  }
};
const createTool = async (req, res) => {
  try {
    const toolData = req.body;
    const tool = await adminService.createTool(toolData);
    res.status(201).json(successMessage(tool, "Tool created successfully"));
  } catch (error) {
    res.status(500).json(errorMessage(null, error.message));
  }
};

const updateTool = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const tool = await adminService.updateTool(id, updateData);
    res.json(successMessage(tool, "Tool updated successfully"));
  } catch (error) {
    res.status(500).json(errorMessage(null, error.message));
  }
};

const deleteTool = async (req, res) => {
  try {
    const { id } = req.params;
    await adminService.deleteTool(id);
    res.json(successMessage(null, "Tool deleted successfully"));
  } catch (error) {
    res.status(500).json(errorMessage(null, error.message));
  }
};
const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, role, status, search } = req.query;
    const users = await adminService.getAllUsers({
      page,
      limit,
      role,
      status,
      search,
    });
    res.json(successMessage(users, "Users retrieved successfully"));
  } catch (error) {
    res.status(500).json(errorMessage(null, error.message));
  }
};

const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await adminService.getUserById(id);
    res.json(successMessage(user, "User details retrieved successfully"));
  } catch (error) {
    res.status(500).json(errorMessage(null, error.message));
  }
};

const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, reason } = req.body;
    const result = await adminService.updateUserStatus(id, { status, reason });
    res.json(successMessage(result, "User status updated successfully"));
  } catch (error) {
    res.status(500).json(errorMessage(null, error.message));
  }
};

module.exports = {
  getDashboard,
  getPendingRenderers,
  approveRenderer,
  rejectRenderer,
  createService,
  updateService,
  deleteService,
  createServiceType,
  updateServiceType,
  deleteServiceType,
  createTool,
  updateTool,
  deleteTool,
  getAllUsers,
  getUserById,
  updateUserStatus,
};
