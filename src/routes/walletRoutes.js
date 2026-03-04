const express = require("express");
const router = express.Router();
const walletController = require("@/controllers/walletController");
const { isAuthenticated } = require("@/middleware/isAuthenticated");
const { validateRequest } = require("@/middleware");
const {
  getWalletTransactionsValidation,
  initializeFundingValidation,
} = require("@/validations/walletValidations");
router.get("/wallet", isAuthenticated, walletController.getWallet.bind(walletController));
router.get(
  "/wallet/transactions",
  isAuthenticated,
  validateRequest(getWalletTransactionsValidation),
  walletController.getWalletTransactions.bind(walletController)
);
router.post(
  "/wallet/fund/initialize",
  isAuthenticated,
  validateRequest(initializeFundingValidation),
  walletController.initializeFunding.bind(walletController)
);
router.post(
  "/wallet/fund/webhook",
  walletController.processWebhook.bind(walletController)
);
module.exports = router;
