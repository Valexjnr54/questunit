const Joi = require("joi");

const getWalletTransactionsValidation = Joi.object({
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
});

const initializeFundingValidation = Joi.object({
  amount: Joi.number().positive().required(),
  currency: Joi.string().valid("NGN", "USD", "EUR", "GBP").default("NGN").optional(),
  method: Joi.string().valid("card", "transfer", "ussd").default("card").optional(),
});

const processWebhookValidation = Joi.object({
  reference: Joi.string().required(),
  status: Joi.string().required(),
  amount: Joi.number().required(),
  currency: Joi.string().optional(),
  message: Joi.string().optional(),
});

module.exports = {
  getWalletTransactionsValidation,
  initializeFundingValidation,
  processWebhookValidation,
};
