const db = require("@/database");
const { Op } = require("sequelize");
const CustomError = require("@/helpers/CustomError");
const paginate = require("@/utils/paginationHelper");
const configs = require("@/config/constant");
const { deleteIconFile } = require("@/utils/fileHelper");
const getDashboard = async () => {
  try {
    
    const totalUsers = await db.User.count();
    const totalRequesters = await db.User.count({
      where: { role: "requester" },
    });
    const totalRenderers = await db.User.count({ where: { role: "renderer" } });
    const pendingRenderers = await db.User.count({
      where: { role: "renderer", status: "pending" },
    });
    const activeServices = await db.Service.count({
      where: { status: "active" },
    });
    const activeTools = await db.Tool.count({ where: { status: "active" } });

    
    const recentUsers = await db.User.findAll({
      order: [["createdAt", "DESC"]],
      limit: 5,
      attributes: ["id", "email", "phone", "role", "status", "createdAt"],
      include: [
        {
          model: db.UserProfile,
          attributes: ["firstName", "lastName"],
        },
      ],
    });

    const recentServices = await db.Service.findAll({
      order: [["createdAt", "DESC"]],
      limit: 5,
      attributes: ["id", "name", "category", "status", "createdAt"],
    });

    return {
      counts: {
        totalUsers,
        totalRequesters,
        totalRenderers,
        pendingRenderers,
        activeServices,
        activeTools,
      },
      recentActivities: {
        users: recentUsers,
        services: recentServices,
      },
    };
  } catch (error) {
    throw new CustomError(500, "Failed to get dashboard data");
  }
};
const getPendingRenderers = async ({ page, limit }) => {
  try {
    const options = {
      page,
      limit,
      where: { role: "renderer", status: "pending" },
      include: [
        {
          model: db.UserProfile,
          attributes: ["bio", "hourlyRate", "skills", "experience"],
        },
        {
          model: db.UserService,
          include: [{ model: db.Service, attributes: ["name", "category"] }],
        },
      ],
      order: [["createdAt", "ASC"]],
    };

    return await paginate(db.User, options);
  } catch (error) {
    throw new CustomError(500, "Failed to get pending renderers");
  }
};

const approveRenderer = async (userId, { notes, hourlyRate, availability }) => {
  try {
    const user = await db.User.findByPk(userId);
    if (!user) {
      throw new CustomError(404, "User not found");
    }

    if (user.role !== "renderer") {
      throw new CustomError(400, "User is not a renderer");
    }

    if (user.status !== "pending") {
      throw new CustomError(400, "User is not pending approval");
    }

    
    await user.update({ status: "active" });

    
    if (hourlyRate) {
      await db.UserProfile.update({ hourlyRate }, { where: { userId } });
    }

    
    await db.UserService.update(
      {
        approvalStatus: "approved",
        approvedBy: "admin", 
        approvedAt: new Date(),
      },
      { where: { userId } }
    );

    
    await db.Notification.create({
      userId,
      type: "approval",
      title: "Account Approved",
      message:
        "Your renderer account has been approved. You can now start offering services.",
      data: { notes },
    });

    return { userId, status: "approved", notes };
  } catch (error) {
    if (error instanceof CustomError) throw error;
    throw new CustomError(500, "Failed to approve renderer");
  }
};

const rejectRenderer = async (userId, { reason, notes }) => {
  try {
    const user = await db.User.findByPk(userId);
    if (!user) {
      throw new CustomError(404, "User not found");
    }

    if (user.role !== "renderer") {
      throw new CustomError(400, "User is not a renderer");
    }

    if (user.status !== "pending") {
      throw new CustomError(400, "User is not pending approval");
    }

    
    await user.update({ status: "rejected" });

    
    await db.UserService.update(
      {
        approvalStatus: "rejected",
        rejectionReason: reason,
        approvedBy: "admin", 
        approvedAt: new Date(),
      },
      { where: { userId } }
    );

    
    await db.Notification.create({
      userId,
      type: "rejection",
      title: "Account Rejected",
      message: `Your renderer account has been rejected. Reason: ${reason}`,
      data: { reason, notes },
    });

    return { userId, status: "rejected", reason, notes };
  } catch (error) {
    if (error instanceof CustomError) throw error;
    throw new CustomError(500, "Failed to reject renderer");
  }
};
const createService = async (serviceData) => {
  try {
    const service = await db.Service.create(serviceData);
    return service;
  } catch (error) {
    throw new CustomError(500, "Failed to create service");
  }
};

const updateService = async (serviceId, updateData) => {
  try {
    const service = await db.Service.findByPk(serviceId);
    if (!service) {
      throw new CustomError(404, "Service not found");
    }

    const oldIconUrl = service.iconUrl;
    await service.update(updateData);

    if (updateData.iconUrl && oldIconUrl && oldIconUrl !== updateData.iconUrl) {
      deleteIconFile(oldIconUrl);
    }

    return service;
  } catch (error) {
    if (error instanceof CustomError) throw error;
    throw new CustomError(500, "Failed to update service");
  }
};

const deleteService = async (serviceId) => {
  try {
    const service = await db.Service.findByPk(serviceId);
    if (!service) {
      throw new CustomError(404, "Service not found");
    }


    const userServicesCount = await db.UserService.count({
      where: { serviceId },
    });

    if (userServicesCount > 0) {
      throw new CustomError(
        400,
        "Cannot delete service that is being used by users"
      );
    }

    const iconUrl = service.iconUrl;
    await service.destroy();
    deleteIconFile(iconUrl);
    return { message: "Service deleted successfully" };
  } catch (error) {
    if (error instanceof CustomError) throw error;
    throw new CustomError(500, "Failed to delete service");
  }
};

const createServiceType = async (serviceTypeData) => {
  try {
    
    const service = await db.Service.findByPk(serviceTypeData.serviceId);
    if (!service) {
      throw new CustomError(404, "Service not found");
    }

    const serviceType = await db.ServiceType.create(serviceTypeData);
    return serviceType;
  } catch (error) {
    if (error instanceof CustomError) throw error;
    throw new CustomError(500, "Failed to create service type");
  }
};

const updateServiceType = async (serviceTypeId, updateData) => {
  try {
    const serviceType = await db.ServiceType.findByPk(serviceTypeId);
    if (!serviceType) {
      throw new CustomError(404, "Service type not found");
    }

    const oldIconUrl = serviceType.iconUrl;
    await serviceType.update(updateData);

    if (updateData.iconUrl && oldIconUrl && oldIconUrl !== updateData.iconUrl) {
      deleteIconFile(oldIconUrl);
    }

    return serviceType;
  } catch (error) {
    if (error instanceof CustomError) throw error;
    throw new CustomError(500, "Failed to update service type");
  }
};

const deleteServiceType = async (serviceTypeId) => {
  try {
    const serviceType = await db.ServiceType.findByPk(serviceTypeId);
    if (!serviceType) {
      throw new CustomError(404, "Service type not found");
    }

    const iconUrl = serviceType.iconUrl;
    await serviceType.destroy();
    deleteIconFile(iconUrl);
    return { message: "Service type deleted successfully" };
  } catch (error) {
    if (error instanceof CustomError) throw error;
    throw new CustomError(500, "Failed to delete service type");
  }
};
const createTool = async (toolData) => {
  try {
    const tool = await db.Tool.create(toolData);
    return tool;
  } catch (error) {
    throw new CustomError(500, "Failed to create tool");
  }
};

const updateTool = async (toolId, updateData) => {
  try {
    const tool = await db.Tool.findByPk(toolId);
    if (!tool) {
      throw new CustomError(404, "Tool not found");
    }

    await tool.update(updateData);
    return tool;
  } catch (error) {
    if (error instanceof CustomError) throw error;
    throw new CustomError(500, "Failed to update tool");
  }
};

const deleteTool = async (toolId) => {
  try {
    const tool = await db.Tool.findByPk(toolId);
    if (!tool) {
      throw new CustomError(404, "Tool not found");
    }

    
    const userToolsCount = await db.UserTool.count({
      where: { toolId },
    });

    if (userToolsCount > 0) {
      throw new CustomError(
        400,
        "Cannot delete tool that is being used by users"
      );
    }

    await tool.destroy();
    return { message: "Tool deleted successfully" };
  } catch (error) {
    if (error instanceof CustomError) throw error;
    throw new CustomError(500, "Failed to delete tool");
  }
};
const getAllUsers = async ({ page, limit, role, status, search }) => {
  try {
    const whereClause = {};

    if (role) {
      whereClause.role = role;
    }

    if (status) {
      whereClause.status = status;
    }

    if (search) {
      whereClause[Op.or] = [
        { firstName: { [Op.like]: `%${search}%` } },
        { lastName: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { phone: { [Op.like]: `%${search}%` } },
      ];
    }

    const options = {
      page,
      limit,
      where: whereClause,
      include: [
        {
          model: db.UserProfile,
          attributes: ["bio", "hourlyRate", "skills", "experience"],
        },
        {
          model: db.Wallet,
          attributes: ["balance"],
        },
      ],
      order: [["createdAt", "DESC"]],
    };

    return await paginate(db.User, options);
  } catch (error) {
    throw new CustomError(500, "Failed to get users");
  }
};

const getUserById = async (userId) => {
  try {
    const user = await db.User.findByPk(userId, {
      include: [
        {
          model: db.UserProfile,
          attributes: [
            "bio",
            "hourlyRate",
            "skills",
            "experience",
            "city",
            "state",
            "country",
          ],
        },
        {
          model: db.Wallet,
          attributes: ["balance"],
        },
        {
          model: db.UserService,
          include: [{ model: db.Service, attributes: ["name", "category"] }],
        },
        {
          model: db.UserTool,
          include: [{ model: db.Tool, attributes: ["name", "category"] }],
        },
        {
          model: db.Document,
          attributes: ["type", "status", "createdAt"],
        },
      ],
    });

    if (!user) {
      throw new CustomError(404, "User not found");
    }

    return user;
  } catch (error) {
    if (error instanceof CustomError) throw error;
    throw new CustomError(500, "Failed to get user");
  }
};

const updateUserStatus = async (userId, { status, reason }) => {
  try {
    const user = await db.User.findByPk(userId);
    if (!user) {
      throw new CustomError(404, "User not found");
    }

    const oldStatus = user.status;
    await user.update({ status });

    
    await db.Notification.create({
      userId,
      type: "status_change",
      title: "Account Status Updated",
      message: `Your account status has been changed from ${oldStatus} to ${status}. ${
        reason ? `Reason: ${reason}` : ""
      }`,
      data: { oldStatus, newStatus: status, reason },
    });

    return { userId, status, reason };
  } catch (error) {
    if (error instanceof CustomError) throw error;
    throw new CustomError(500, "Failed to update user status");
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
