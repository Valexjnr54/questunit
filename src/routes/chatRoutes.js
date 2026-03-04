const express = require("express");
const router = express.Router();
const chatController = require("@/controllers/chatController");
const { isAuthenticated } = require("@/middleware/isAuthenticated");
const { validateRequest } = require("@/middleware");
const {
  createChatValidation,
  getChatsValidation,
  getMessagesValidation,
  sendMessageValidation,
  markAsReadValidation,
} = require("@/validations/chatValidations");
router.post(
  "/chats",
  isAuthenticated,
  validateRequest(createChatValidation),
  chatController.createChat.bind(chatController)
);
router.get(
  "/chats",
  isAuthenticated,
  validateRequest(getChatsValidation),
  chatController.getUserChats.bind(chatController)
);
router.get(
  "/chats/:chatId/messages",
  isAuthenticated,
  validateRequest(getMessagesValidation),
  chatController.getChatMessages.bind(chatController)
);
router.post(
  "/chats/:chatId/messages",
  isAuthenticated,
  validateRequest(sendMessageValidation),
  chatController.sendMessage.bind(chatController)
);
router.post(
  "/chats/:chatId/read",
  isAuthenticated,
  validateRequest(markAsReadValidation),
  chatController.markAsRead.bind(chatController)
);
router.get(
  "/requests/:requestId/chat",
  isAuthenticated,
  chatController.getChatByRequestId.bind(chatController)
);
module.exports = router;
