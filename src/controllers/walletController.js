const walletService = require("@/services/walletService");
const { successMessage, errorMessage } = require("@/helpers/utilityFunctions");
class WalletController {
  async getWallet(req, res) {
    try {
      const userId = req.user.id;
      const wallet = await walletService.getUserWallet(userId);
      return res
        .status(200)
        .json(successMessage(wallet, "Wallet retrieved successfully"));
    } catch (error) {
      console.error("Error in getWallet:", error);
      return res
        .status(error.statusCode || 500)
        .json(errorMessage(null, error.message || "Failed to get wallet"));
    }
  }
  async getWalletTransactions(req, res) {
    try {
      const userId = req.user.id;
      const { page, limit } = req.query;
      const result = await walletService.getWalletTransactions(userId, {
        page: parseInt(page) || 1,
        limit: parseInt(limit) || 20,
      });
      return res
        .status(200)
        .json(successMessage(result, "Transactions retrieved successfully"));
    } catch (error) {
      console.error("Error in getWalletTransactions:", error);
      return res
        .status(error.statusCode || 500)
        .json(errorMessage(null, error.message || "Failed to get transactions"));
    }
  }
  async initializeFunding(req, res) {
    try {
      const userId = req.user.id;
      const { amount, currency, method } = req.body;
      const result = await walletService.initializeFunding(userId, {
        amount,
        currency,
        method,
      });
      return res
        .status(200)
        .json(
          successMessage(
            {
              transaction: result.transaction,
              paymentLink: result.paymentLink,
              reference: result.reference,
            },
            "Payment initialized successfully"
          )
        );
    } catch (error) {
      console.error("Error in initializeFunding:", error);
      return res
        .status(error.statusCode || 500)
        .json(errorMessage(null, error.message || "Failed to initialize funding"));
    }
  }
  async processWebhook(req, res) {
    try {
      const signature = req.headers["x-fincra-signature"] || req.headers["signature"];
      const webhookData = req.body;
      const result = await walletService.processWebhook(webhookData, signature);
      return res.status(200).json(successMessage(result, "Webhook processed"));
    } catch (error) {
      console.error("Error in processWebhook:", error);
      return res.status(200).json(errorMessage(null, error.message || "Webhook processing failed"));
    }
  }
}
module.exports = new WalletController();
