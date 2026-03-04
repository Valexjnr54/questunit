const db = require("@/database");
const CustomError = require("@/helpers/CustomError");
const configs = require("@/config/constant");
const paginate = require("@/utils/paginationHelper");

class ChatService {
  async createOrGetChat(requestId, userId = null) {
    try {
      const request = await db.Request.findByPk(requestId);
      if (!request) {
        throw new CustomError(404, "Request not found");
      }
      if (userId && request.userId !== userId && request.rendererId !== userId) {
        throw new CustomError(403, "You don't have access to this request");
      }
      let chat = await db.Chat.findOne({
        where: { requestId },
      });
      if (chat) {
        return chat;
      }
      if (
        request.status !== configs.requestStatus.matched &&
        request.status !== configs.requestStatus.accepted &&
        request.status !== configs.requestStatus.inProgress &&
        request.status !== configs.requestStatus.completed
      ) {
        throw new CustomError(
          400,
          "Chat can only be created for matched, accepted, in-progress, or completed requests"
        );
      }
      chat = await db.Chat.create({
        requestId,
        isActive: true,
      });
      chat = await db.Chat.findByPk(chat.id);
      return chat;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      console.error("Error creating/getting chat:", error);
      throw new CustomError(500, "Failed to create or get chat");
    }
  }

  async getUserChats(userId, options = {}) {
    try {
      const { page = 1, limit = 10 } = options;
      const requests = await db.Request.findAll({
        where: {
          [db.Sequelize.Op.or]: [{ userId }, { rendererId: userId }],
        },
        attributes: ["id"],
      });
      const requestIds = requests.map((r) => r.id);
      if (requestIds.length === 0) {
        return {
          data: [],
          totalCount: 0,
          currentPage: page,
          totalPages: 0,
          hasNextPage: false,
          hasPreviousPage: false,
          nextPage: null,
          previousPage: null,
        };
      }
      const result = await paginate(db.Chat, {
        page,
        limit,
        where: {
          requestId: { [db.Sequelize.Op.in]: requestIds },
          isActive: true,
        },
        include: [
          {
            model: db.Request,
            as: "Request",
            include: [
              {
                model: db.User,
                as: "requester",
                attributes: ["id", "email", "phone"],
                include: [
                  {
                    model: db.UserProfile,
                    attributes: ["firstName", "lastName", "profilePhoto"],
                  },
                ],
              },
              {
                model: db.User,
                as: "renderer",
                attributes: ["id", "email", "phone"],
                include: [
                  {
                    model: db.UserProfile,
                    attributes: ["firstName", "lastName", "profilePhoto"],
                  },
                ],
              },
              {
                model: db.Service,
                attributes: ["id", "name"],
              },
            ],
          },
          {
            model: db.ChatMessage,
            as: "lastMessage",
            attributes: ["id", "message", "messageType", "createdAt", "senderId"],
            include: [
              {
            model: db.User,
            as: "sender",
            attributes: ["id", "email", "phone"],
            include: [
              {
                model: db.UserProfile,
                attributes: ["firstName", "lastName", "profilePhoto"],
              },
            ],
              },
            ],
          },
        ],
        order: [[db.sequelize.literal("`Chat`.`lastMessageAt` IS NULL"), "ASC"], ["lastMessageAt", "DESC"], ["updatedAt", "DESC"]],
      });
      const chatsWithUnread = await Promise.all(
        result.data.map(async (chat) => {
          const unreadCount = await db.ChatMessage.count({
            where: {
              chatId: chat.id,
              senderId: { [db.Sequelize.Op.ne]: userId },
              isRead: false,
            },
          });
          return {
            ...chat.toJSON(),
            unreadCount,
          };
        })
      );
      return {
        ...result,
        data: chatsWithUnread,
      };
    } catch (error) {
      console.error("Error getting user chats:", error);
      throw new CustomError(500, "Failed to get user chats");
    }
  }
  async getChatMessages(chatId, userId, options = {}) {
    try {
      const { page = 1, limit = 50 } = options;      const chat = await db.Chat.findByPk(chatId);
      if (!chat) {
        throw new CustomError(404, "Chat not found");
      }      const request = await db.Request.findByPk(chat.requestId);
      if (request.userId !== userId && request.rendererId !== userId) {
        throw new CustomError(403, "You don't have access to this chat");
      }
      const result = await paginate(db.ChatMessage, {
        page,
        limit,
        where: {
          chatId,
        },
        include: [
          {
            model: db.User,
            as: "sender",
            attributes: ["id", "email", "phone"],
            include: [
              {
                model: db.UserProfile,
                attributes: ["firstName", "lastName", "profilePhoto"],
              },
            ],
          },
        ],
        order: [["createdAt", "DESC"]],
      });      result.data = result.data.reverse();
      return result;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      console.error("Error getting chat messages:", error);
      throw new CustomError(500, "Failed to get chat messages");
    }
  }
  async sendMessage(chatId, userId, messageData) {
    try {
      const { message, mediaUrl, messageType = "text", metadata } = messageData;      if (!message && !mediaUrl) {
        throw new CustomError(400, "Message or mediaUrl is required");
      }      const chat = await db.Chat.findByPk(chatId);
      if (!chat) {
        throw new CustomError(404, "Chat not found");
      }      const request = await db.Request.findByPk(chat.requestId);
      if (request.userId !== userId && request.rendererId !== userId) {
        throw new CustomError(403, "You don't have access to this chat");
      }      if (!chat.isActive) {
        throw new CustomError(400, "Chat is not active");
      }      const chatMessage = await db.ChatMessage.create({
        chatId,
        senderId: userId,
        message: message || null,
        mediaUrl: mediaUrl || null,
        messageType,
        metadata: metadata || null,
        isRead: false,
        isSystemMessage: false,
      });      await chat.update({
        lastMessageAt: new Date(),
        lastMessageId: chatMessage.id,
      });      const messageWithSender = await db.ChatMessage.findByPk(chatMessage.id, {
        include: [
          {
            model: db.User,
            as: "sender",
            attributes: ["id", "email", "phone"],
            include: [
              {
                model: db.UserProfile,
                attributes: ["firstName", "lastName", "profilePhoto"],
              },
            ],
          },
        ],
      });
      return messageWithSender;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      console.error("Error sending message:", error);
      throw new CustomError(500, "Failed to send message");
    }
  }
  async markAsRead(chatId, userId, options = {}) {
    try {
      const { messageId, timestamp } = options;      const chat = await db.Chat.findByPk(chatId);
      if (!chat) {
        throw new CustomError(404, "Chat not found");
      }      const request = await db.Request.findByPk(chat.requestId);
      if (request.userId !== userId && request.rendererId !== userId) {
        throw new CustomError(403, "You don't have access to this chat");
      }      const whereClause = {
        chatId,
        senderId: { [db.Sequelize.Op.ne]: userId },
        isRead: false,
      };
      if (messageId) {
        whereClause.id = { [db.Sequelize.Op.lte]: messageId };
      } else if (timestamp) {
        whereClause.createdAt = { [db.Sequelize.Op.lte]: new Date(timestamp) };
      } else {
      }
      const [updatedCount] = await db.ChatMessage.update(
        {
          isRead: true,
          readAt: new Date(),
        },
        {
          where: whereClause,
        }
      );
      return {
        markedCount: updatedCount,
      };
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      console.error("Error marking messages as read:", error);
      throw new CustomError(500, "Failed to mark messages as read");
    }
  }
  async getChatByRequestId(requestId, userId) {
    try {
      const chat = await db.Chat.findOne({
        where: { requestId },
      });
      if (!chat) {
        throw new CustomError(404, "Chat not found for this request");
      }      const request = await db.Request.findByPk(requestId);
      if (request.userId !== userId && request.rendererId !== userId) {
        throw new CustomError(403, "You don't have access to this chat");
      }
      return chat;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      console.error("Error getting chat by request ID:", error);
      throw new CustomError(500, "Failed to get chat");
    }
  }
}
module.exports = new ChatService();
