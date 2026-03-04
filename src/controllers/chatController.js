const chatService = require("@/services/chatService");
const { successMessage, errorMessage } = require("@/helpers/utilityFunctions");
class ChatController {
  async createChat(req, res) {
    try {
      const userId = req.user.id;
      const { requestId } = req.body;
      const chat = await chatService.createOrGetChat(requestId, userId);
      return res
        .status(201)
        .json(successMessage(chat, "Chat created successfully"));
    } catch (error) {
      console.error("Error in createChat:", error);
      return res
        .status(error.statusCode || 500)
        .json(errorMessage(null, error.message || "Failed to create chat"));
    }
  }
  async getUserChats(req, res) {
    try {
      const userId = req.user.id;
      const { page, limit } = req.query;
      const result = await chatService.getUserChats(userId, {
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 10,
      });
      return res
        .status(200)
        .json(successMessage(result, "Chats retrieved successfully"));
    } catch (error) {
      console.error("Error in getUserChats:", error);
      return res
        .status(error.statusCode || 500)
        .json(errorMessage(null, error.message || "Failed to get chats"));
    }
  }
  async getChatMessages(req, res) {
    try {
      const userId = req.user.id;
      const { chatId } = req.params;
      const { page, limit } = req.query;
      const result = await chatService.getChatMessages(
        parseInt(chatId),
        userId,
        {
          page: parseInt(page) || 1,
          limit: parseInt(limit) || 50,
        }
      );
      return res
        .status(200)
        .json(successMessage(result, "Messages retrieved successfully"));
    } catch (error) {
      console.error("Error in getChatMessages:", error);
      return res
        .status(error.statusCode || 500)
        .json(errorMessage(null, error.message || "Failed to get messages"));
    }
  }
  async sendMessage(req, res) {
    try {
      const userId = req.user.id;
      const { chatId } = req.params;
      const { message, mediaUrl, messageType, metadata } = req.body;
      const chatMessage = await chatService.sendMessage(
        parseInt(chatId),
        userId,
        {
          message,
          mediaUrl,
          messageType,
          metadata,
        }
      );
      return res
        .status(201)
        .json(successMessage(chatMessage, "Message sent successfully"));
    } catch (error) {
      console.error("Error in sendMessage:", error);
      return res
        .status(error.statusCode || 500)
        .json(errorMessage(null, error.message || "Failed to send message"));
    }
  }
  async markAsRead(req, res) {
    try {
      const userId = req.user.id;
      const { chatId } = req.params;
      const { messageId, timestamp } = req.body;
      const result = await chatService.markAsRead(parseInt(chatId), userId, {
        messageId: messageId ? parseInt(messageId) : null,
        timestamp,
      });
      return res
        .status(200)
        .json(
          successMessage(
            result,
            `${result.markedCount} message(s) marked as read`
          )
        );
    } catch (error) {
      console.error("Error in markAsRead:", error);
      return res
        .status(error.statusCode || 500)
        .json(errorMessage(null, error.message || "Failed to mark messages as read"));
    }
  }
  async getChatByRequestId(req, res) {
    try {
      const userId = req.user.id;
      const { requestId } = req.params;
      const chat = await chatService.getChatByRequestId(
        parseInt(requestId),
        userId
      );
      return res
        .status(200)
        .json(successMessage(chat, "Chat retrieved successfully"));
    } catch (error) {
      console.error("Error in getChatByRequestId:", error);
      return res
        .status(error.statusCode || 500)
        .json(errorMessage(null, error.message || "Failed to get chat"));
    }
  }
}
module.exports = new ChatController();
