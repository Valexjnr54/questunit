const db = require("@/database");
const CustomError = require("@/helpers/CustomError");
const paginate = require("@/utils/paginationHelper");

class ServiceService {
  
  async getAllServices(options = {}) {
    try {
      const { page = 1, limit = 10, category, search } = options;

      let whereClause = {
        isActive: true,
      };

      
      if (category) {
        whereClause.category = category;
      }

      
      if (search) {
        whereClause[db.Sequelize.Op.or] = [
          { name: { [db.Sequelize.Op.like]: `%${search}%` } },
          { description: { [db.Sequelize.Op.like]: `%${search}%` } },
        ];
      }

      const services = await paginate(db.Service, {
        page,
        limit,
        where: whereClause,
        include: [
          {
            model: db.ServiceType,
            attributes: ["id", "name", "description", "iconUrl"],
          },
        ],
        order: [["name", "ASC"]],
      });

      return services;
    } catch (error) {
      console.error("Error in getAllServices:", error);
      throw error;
    }
  }


  async getServiceById(serviceId) {
    try {
      const service = await db.Service.findOne({
        where: { id: serviceId, isActive: true },
        include: [
          {
            model: db.ServiceType,
            attributes: ["id", "name", "description", "iconUrl"],
          },
        ],
      });

      if (!service) {
        throw new CustomError(404, "Service not found");
      }

      return service;
    } catch (error) {
      console.error("Error in getServiceById:", error);
      throw error;
    }
  }

  
  async getUserServices(userId, options = {}) {
    try {
      const { page = 1, limit = 10 } = options;

      const userServices = await paginate(db.UserService, {
        page,
        limit,
        where: { userId },
        include: [
          {
            model: db.Service,
            attributes: [
              "id",
              "name",
              "description",
              "category",
              "basePrice",
              "estimatedDuration",
              "iconUrl",
            ],
          },
        ],
        order: [["createdAt", "DESC"]],
      });

      return userServices;
    } catch (error) {
      console.error("Error in getUserServices:", error);
      throw error;
    }
  }

  
  async addUserService(userId, serviceData) {
    try {
      
      const user = await db.User.findByPk(userId);
      if (!user) {
        throw new CustomError(404, "User not found");
      }

      if (user.role !== "renderer") {
        throw new CustomError(403, "Only renderers can add services");
      }

      
      const service = await db.Service.findByPk(serviceData.serviceId);
      if (!service) {
        throw new CustomError(404, "Service not found");
      }

      
      const existingUserService = await db.UserService.findOne({
        where: {
          userId,
          serviceId: serviceData.serviceId,
        },
      });

      if (existingUserService) {
        throw new CustomError(400, "You already offer this service");
      }

      
      const userService = await db.UserService.create({
        userId,
        serviceId: serviceData.serviceId,
        customPricing: serviceData.customPricing || null,
        experience: serviceData.experience || 0,
        certification: serviceData.certification || null,
        portfolio: serviceData.portfolio || null,
        availability: serviceData.availability || null,
        serviceArea: serviceData.serviceArea || null,
        description: serviceData.description || null,
        status: "pending", 
        approvalStatus: "pending",
      });

      
      const userServiceWithDetails = await db.UserService.findByPk(
        userService.id,
        {
          include: [
            {
              model: db.Service,
              attributes: [
                "id",
                "name",
                "description",
                "category",
                "basePrice",
                "estimatedDuration",
                "iconUrl",
              ],
            },
          ],
        }
      );

      return userServiceWithDetails;
    } catch (error) {
      console.error("Error in addUserService:", error);
      throw error;
    }
  }

  
  async updateUserService(userId, userServiceId, updateData) {
    try {
      
      const userService = await db.UserService.findOne({
        where: {
          id: userServiceId,
          userId,
        },
        include: [
          {
            model: db.Service,
            attributes: [
              "id",
              "name",
              "description",
              "category",
              "basePrice",
              "estimatedDuration",
              "iconUrl",
            ],
          },
        ],
      });

      if (!userService) {
        throw new CustomError(404, "User service not found");
      }

      
      await userService.update({
        customPricing: updateData.customPricing || userService.customPricing,
        experience:
          updateData.experience !== undefined
            ? updateData.experience
            : userService.experience,
        certification: updateData.certification || userService.certification,
        portfolio: updateData.portfolio || userService.portfolio,
        availability: updateData.availability || userService.availability,
        serviceArea: updateData.serviceArea || userService.serviceArea,
        description: updateData.description || userService.description,
      });

      
      const updatedUserService = await db.UserService.findByPk(userServiceId, {
        include: [
          {
            model: db.Service,
            attributes: [
              "id",
              "name",
              "description",
              "category",
              "basePrice",
              "estimatedDuration",
              "iconUrl",
            ],
          },
        ],
      });

      return updatedUserService;
    } catch (error) {
      console.error("Error in updateUserService:", error);
      throw error;
    }
  }

  
  async getAllServiceTypes(options = {}) {
    try {
      const { page = 1, limit = 10, serviceId, search } = options;

      let whereClause = {
        isActive: true,
      };

      if (serviceId) {
        whereClause.serviceId = serviceId;
      }

      if (search) {
        whereClause[db.Sequelize.Op.or] = [
          { name: { [db.Sequelize.Op.like]: `%${search}%` } },
          { description: { [db.Sequelize.Op.like]: `%${search}%` } },
        ];
      }

      const serviceTypes = await paginate(db.ServiceType, {
        page,
        limit,
        where: whereClause,
        include: [
          {
            model: db.Service,
            attributes: ["id", "name", "category", "iconUrl"],
          },
        ],
        order: [["name", "ASC"]],
      });

      return serviceTypes;
    } catch (error) {
      console.error("Error in getAllServiceTypes:", error);
      throw error;
    }
  }

  async getServiceTypeById(serviceTypeId) {
    try {
      const serviceType = await db.ServiceType.findByPk(serviceTypeId, {
        include: [
          {
            model: db.Service,
            attributes: ["id", "name", "category", "iconUrl"],
          },
        ],
      });

      if (!serviceType) {
        throw new CustomError(404, "Service type not found");
      }

      if (!serviceType.isActive) {
        throw new CustomError(404, "Service type not found");
      }

      return serviceType;
    } catch (error) {
      console.error("Error in getServiceTypeById:", error);
      throw error;
    }
  }

  async removeUserService(userId, userServiceId) {
    try {
      
      const userService = await db.UserService.findOne({
        where: {
          id: userServiceId,
          userId,
        },
      });

      if (!userService) {
        throw new CustomError(404, "User service not found");
      }

      
      await userService.destroy();

      return true;
    } catch (error) {
      console.error("Error in removeUserService:", error);
      throw error;
    }
  }
}

module.exports = new ServiceService();
