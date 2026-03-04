const db = require("@/database");
const CustomError = require("@/helpers/CustomError");
const paginate = require("@/utils/paginationHelper");

class ToolService {
  
  async getAllTools(options = {}) {
    try {
      const { page = 1, limit = 10, category, search } = options;

      let whereClause = {
        status: "active",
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

      const tools = await paginate(db.Tool, {
        page,
        limit,
        where: whereClause,
        order: [["name", "ASC"]],
      });

      return tools;
    } catch (error) {
      console.error("Error in getAllTools:", error);
      throw error;
    }
  }

  
  async getToolById(toolId) {
    try {
      const tool = await db.Tool.findByPk(toolId, {
        where: { status: "active" },
      });

      if (!tool) {
        throw new CustomError(404, "Tool not found");
      }

      return tool;
    } catch (error) {
      console.error("Error in getToolById:", error);
      throw error;
    }
  }

  
  async getUserTools(userId, options = {}) {
    try {
      const { page = 1, limit = 10 } = options;

      const userTools = await paginate(db.UserTool, {
        page,
        limit,
        where: { userId },
        include: [
          {
            model: db.Tool,
            attributes: [
              "id",
              "name",
              "description",
              "category",
              "basePrice",
              "requirements",
            ],
          },
        ],
        order: [["createdAt", "DESC"]],
      });

      return userTools;
    } catch (error) {
      console.error("Error in getUserTools:", error);
      throw error;
    }
  }

  
  async addUserTool(userId, toolData) {
    try {
      
      const user = await db.User.findByPk(userId);
      if (!user) {
        throw new CustomError(404, "User not found");
      }

      if (user.role !== "renderer") {
        throw new CustomError(403, "Only renderers can add tools");
      }

      
      const tool = await db.Tool.findByPk(toolData.toolId);
      if (!tool) {
        throw new CustomError(404, "Tool not found");
      }

      
      const existingUserTool = await db.UserTool.findOne({
        where: {
          userId,
          toolId: toolData.toolId,
        },
      });

      if (existingUserTool) {
        throw new CustomError(400, "You already own this tool");
      }

      
      const userTool = await db.UserTool.create({
        userId,
        toolId: toolData.toolId,
        condition: toolData.condition || "good",
        purchaseDate: toolData.purchaseDate || null,
        purchasePrice: toolData.purchasePrice || null,
        warrantyExpiry: toolData.warrantyExpiry || null,
        maintenanceHistory: toolData.maintenanceHistory || null,
        availability: toolData.availability || null,
        rentalPrice: toolData.rentalPrice || null,
        location: toolData.location || null,
        description: toolData.description || null,
        images: toolData.images || null,
        documents: toolData.documents || null,
        status: "active",
      });

      
      const userToolWithDetails = await db.UserTool.findByPk(userTool.id, {
        include: [
          {
            model: db.Tool,
            attributes: [
              "id",
              "name",
              "description",
              "category",
              "basePrice",
              "requirements",
            ],
          },
        ],
      });

      return userToolWithDetails;
    } catch (error) {
      console.error("Error in addUserTool:", error);
      throw error;
    }
  }

  
  async updateUserTool(userId, userToolId, updateData) {
    try {
      
      const userTool = await db.UserTool.findOne({
        where: {
          id: userToolId,
          userId,
        },
        include: [
          {
            model: db.Tool,
            attributes: [
              "id",
              "name",
              "description",
              "category",
              "basePrice",
              "requirements",
            ],
          },
        ],
      });

      if (!userTool) {
        throw new CustomError(404, "User tool not found");
      }

      
      await userTool.update({
        condition: updateData.condition || userTool.condition,
        purchaseDate: updateData.purchaseDate || userTool.purchaseDate,
        purchasePrice: updateData.purchasePrice || userTool.purchasePrice,
        warrantyExpiry: updateData.warrantyExpiry || userTool.warrantyExpiry,
        maintenanceHistory:
          updateData.maintenanceHistory || userTool.maintenanceHistory,
        availability: updateData.availability || userTool.availability,
        rentalPrice: updateData.rentalPrice || userTool.rentalPrice,
        location: updateData.location || userTool.location,
        description: updateData.description || userTool.description,
        images: updateData.images || userTool.images,
        documents: updateData.documents || userTool.documents,
      });

      
      const updatedUserTool = await db.UserTool.findByPk(userToolId, {
        include: [
          {
            model: db.Tool,
            attributes: [
              "id",
              "name",
              "description",
              "category",
              "basePrice",
              "requirements",
            ],
          },
        ],
      });

      return updatedUserTool;
    } catch (error) {
      console.error("Error in updateUserTool:", error);
      throw error;
    }
  }

  
  async removeUserTool(userId, userToolId) {
    try {
      
      const userTool = await db.UserTool.findOne({
        where: {
          id: userToolId,
          userId,
        },
      });

      if (!userTool) {
        throw new CustomError(404, "User tool not found");
      }

      
      await userTool.destroy();

      return true;
    } catch (error) {
      console.error("Error in removeUserTool:", error);
      throw error;
    }
  }
}

module.exports = new ToolService();
