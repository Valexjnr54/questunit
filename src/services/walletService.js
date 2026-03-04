const db = require("@/database");
const CustomError = require("@/helpers/CustomError");
const configs = require("@/config/constant");
const paginate = require("@/utils/paginationHelper");
const fincraService = require("./fincraService");
const crypto = require("crypto");
class WalletService {
  async getUserWallet(userId) {
    try {
      let wallet = await db.Wallet.findOne({
        where: { userId },
        include: [
          {
            model: db.User,
            attributes: ["id", "email", "phone"],
          },
        ],
      });
      if (!wallet) {
        wallet = await db.Wallet.create({
          userId,
          balance: 0,
          currency: "NGN",
          isActive: true,
        });
      }
      return wallet;
    } catch (error) {
      console.error("Error getting user wallet:", error);
      throw new CustomError(500, "Failed to get wallet");
    }
  }
  async getWalletTransactions(userId, options = {}) {
    try {
      const { page = 1, limit = 20 } = options;
      const wallet = await this.getUserWallet(userId);
      const result = await paginate(db.Transaction, {
        page,
        limit,
        where: {
          walletId: wallet.id,
        },
        order: [["createdAt", "DESC"]],
      });
      return result;
    } catch (error) {
      console.error("Error getting wallet transactions:", error);
      throw new CustomError(500, "Failed to get wallet transactions");
    }
  }
  async initializeFunding(userId, fundingData) {
    try {
      const { amount, currency = "NGN", method = "card" } = fundingData;
      if (amount <= 0) {
        throw new CustomError(400, "Amount must be greater than 0");
      }
      const user = await db.User.findByPk(userId, {
        include: [{ model: db.UserProfile }],
      });
      if (!user) {
        throw new CustomError(404, "User not found");
      }
      const reference = `WALLET_FUND_${userId}_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`;
      const existingTransaction = await db.Transaction.findOne({
        where: { reference },
      });
      if (existingTransaction) {
        throw new CustomError(409, "Transaction already exists with this reference");
      }
      const wallet = await this.getUserWallet(userId);
      const transaction = await db.Transaction.create({
        walletId: wallet.id,
        amount: parseFloat(amount),
        type: configs.transactionTypes.credit,
        source: configs.transactionSources.topUp,
        reference,
        status: configs.transactionStatus.Pending,
        description: `Wallet funding via ${method}`,
        metadata: {
          method,
          currency,
          userId,
        },
      });
      const customerName =
        user.UserProfile?.firstName && user.UserProfile?.lastName
          ? `${user.UserProfile.firstName} ${user.UserProfile.lastName}`
          : user.email || user.phone || "Customer";
      const callbackUrl = `${process.env.APP_URL || "http://localhost:3000"}/api/v1/wallet/fund/webhook`;
      const paymentData = {
        amount,
        currency,
        method,
        customerEmail: user.email,
        customerName,
        reference,
        callbackUrl,
      };
      const paymentResponse = await fincraService.initializePayment(paymentData);
      await transaction.update({
        metadata: {
          ...transaction.metadata,
          paymentReference: paymentResponse.reference || paymentResponse.id,
          paymentLink: paymentResponse.paymentLink || paymentResponse.url,
          fincraResponse: paymentResponse,
        },
      });
      return {
        transaction,
        paymentLink: paymentResponse.paymentLink || paymentResponse.url,
        reference: paymentResponse.reference || paymentResponse.id,
        paymentData: paymentResponse,
      };
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      console.error("Error initializing wallet funding:", error);
      throw new CustomError(500, "Failed to initialize wallet funding");
    }
  }
  async processWebhook(webhookData, signature) {
    try {
      const secret = process.env.FINCRA_WEBHOOK_SECRET;
      if (secret && !fincraService.verifyWebhookSignature(webhookData, signature, secret)) {
        throw new CustomError(401, "Invalid webhook signature");
      }
      const { reference, status, amount, currency } = webhookData;
      const transaction = await db.Transaction.findOne({
        where: { reference },
        include: [{ model: db.Wallet }],
      });
      if (!transaction) {
        console.error("Transaction not found for reference:", reference);
        throw new CustomError(404, "Transaction not found");
      }
      if (transaction.status === configs.transactionStatus.Successful) {
        return { message: "Transaction already processed", transaction };
      }
      const transactionAmount = parseFloat(amount);
      const dbTransaction = await db.sequelize.transaction();
      try {
        if (status === "success" || status === "completed") {
          await transaction.update(
            {
              status: configs.transactionStatus.Successful,
              processedAt: new Date(),
              metadata: {
                ...transaction.metadata,
                webhookData,
              },
            },
            { transaction: dbTransaction }
          );
          const wallet = await db.Wallet.findByPk(transaction.walletId, {
            lock: dbTransaction.LOCK.UPDATE,
            transaction: dbTransaction,
          });
          await wallet.update(
            {
              balance: parseFloat(wallet.balance) + transactionAmount,
              lastUpdated: new Date(),
            },
            { transaction: dbTransaction }
          );
          await dbTransaction.commit();
          return { message: "Wallet funded successfully", transaction, wallet };
        } else if (status === "failed" || status === "cancelled") {
          await transaction.update(
            {
              status: configs.transactionStatus.Failed,
              processedAt: new Date(),
              failureReason: webhookData.message || "Payment failed",
              metadata: {
                ...transaction.metadata,
                webhookData,
              },
            },
            { transaction: dbTransaction }
          );
          await dbTransaction.commit();
          return { message: "Payment failed", transaction };
        } else {
          await transaction.update(
            {
              metadata: {
                ...transaction.metadata,
                webhookData,
              },
            },
            { transaction: dbTransaction }
          );
          await dbTransaction.commit();
          return { message: "Payment still pending", transaction };
        }
      } catch (error) {
        await dbTransaction.rollback();
        throw error;
      }
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      console.error("Error processing webhook:", error);
      throw new CustomError(500, "Failed to process webhook");
    }
  }
  async creditWallet(walletId, amount, source, description, metadata = {}) {
    try {
      const reference = `${source}_${walletId}_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`;
      const dbTransaction = await db.sequelize.transaction();
      try {
        const transaction = await db.Transaction.create(
          {
            walletId,
            amount: parseFloat(amount),
            type: configs.transactionTypes.credit,
            source,
            reference,
            status: configs.transactionStatus.Successful,
            description,
            metadata,
            processedAt: new Date(),
          },
          { transaction: dbTransaction }
        );
        const wallet = await db.Wallet.findByPk(walletId, {
          lock: dbTransaction.LOCK.UPDATE,
          transaction: dbTransaction,
        });
        await wallet.update(
          {
            balance: parseFloat(wallet.balance) + parseFloat(amount),
            lastUpdated: new Date(),
          },
          { transaction: dbTransaction }
        );
        await dbTransaction.commit();
        return { transaction, wallet };
      } catch (error) {
        await dbTransaction.rollback();
        throw error;
      }
    } catch (error) {
      console.error("Error crediting wallet:", error);
      throw new CustomError(500, "Failed to credit wallet");
    }
  }
  async debitWallet(walletId, amount, source, description, metadata = {}) {
    try {
      const reference = `${source}_${walletId}_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`;
      const dbTransaction = await db.sequelize.transaction();
      try {
        const wallet = await db.Wallet.findByPk(walletId, {
          lock: dbTransaction.LOCK.UPDATE,
          transaction: dbTransaction,
        });
        if (parseFloat(wallet.balance) < parseFloat(amount)) {
          throw new CustomError(400, "Insufficient wallet balance");
        }
        const transaction = await db.Transaction.create(
          {
            walletId,
            amount: parseFloat(amount),
            type: configs.transactionTypes.debit,
            source,
            reference,
            status: configs.transactionStatus.Pending,
            description,
            metadata,
          },
          { transaction: dbTransaction }
        );
        await wallet.update(
          {
            balance: parseFloat(wallet.balance) - parseFloat(amount),
            lastUpdated: new Date(),
          },
          { transaction: dbTransaction }
        );
        await transaction.update(
          {
            status: configs.transactionStatus.Successful,
            processedAt: new Date(),
          },
          { transaction: dbTransaction }
        );
        await dbTransaction.commit();
        return { transaction, wallet };
      } catch (error) {
        await dbTransaction.rollback();
        throw error;
      }
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      console.error("Error debiting wallet:", error);
      throw new CustomError(500, "Failed to debit wallet");
    }
  }
}
module.exports = new WalletService();
