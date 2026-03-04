const Joi = require("joi");

const getChatsValidation = Joi.object({
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
});

const getMessagesValidation = Joi.object({
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
});

const sendMessageValidation = Joi.object({
  message: Joi.string().min(1).max(5000).optional(),
  mediaUrl: Joi.string().uri().optional(),
  messageType: Joi.string()
    .valid("text", "image", "audio")
    .default("text")
    .optional(),
  metadata: Joi.object().optional(),
}).or("message", "mediaUrl");

const markAsReadValidation = Joi.object({
  messageId: Joi.number().integer().positive().optional(),
  timestamp: Joi.date().iso().optional(),
}).or("messageId", "timestamp");

const createChatValidation = Joi.object({
  requestId: Joi.number().integer().positive().required(),
});

module.exports = {
  createChatValidation,
  getChatsValidation,
  getMessagesValidation,
  sendMessageValidation,
  markAsReadValidation,
};
