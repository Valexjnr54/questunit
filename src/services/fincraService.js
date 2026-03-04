const FincraSDK = require("fincra-node-sdk");
const CustomError = require("@/helpers/CustomError");

class FincraService {
  constructor() {
    const Fincra = FincraSDK.Fincra || FincraSDK;
    this.fincra = new Fincra({
      apiKey: process.env.FINCRA_API_KEY,
      environment: process.env.FINCRA_ENVIRONMENT || "sandbox",
    });
  }

  async initializePayment(paymentData) {
    try {
      const {
        amount,
        currency = "NGN",
        method = "card",
        customerEmail,
        customerName,
        reference,
        callbackUrl,
      } = paymentData;
      let paymentRequest;
      if (method === "card") {
        paymentRequest = await this.fincra.payments.createPaymentLink({
          amount: parseFloat(amount),
          currency,
          customerEmail,
          customerName,
          reference,
          callbackUrl,
          description: `Wallet funding - ${reference}`,
        });
      } else if (method === "transfer") {
        paymentRequest = await this.fincra.payments.createBankTransfer({
          amount: parseFloat(amount),
          currency,
          customerEmail,
          customerName,
          reference,
          callbackUrl,
          description: `Wallet funding - ${reference}`,
        });
      } else if (method === "ussd") {
        paymentRequest = await this.fincra.payments.createUSSD({
          amount: parseFloat(amount),
          currency,
          customerEmail,
          customerName,
          reference,
          callbackUrl,
          description: `Wallet funding - ${reference}`,
        });
      } else {
        throw new CustomError(400, "Invalid payment method");
      }
      return paymentRequest;
    } catch (error) {
      console.error("Fincra initializePayment error:", error);
      if (error instanceof CustomError) {
        throw error;
      }
      throw new CustomError(500, "Failed to initialize payment with Fincra");
    }
  }

  verifyWebhookSignature(payload, signature, secret) {
    try {
      const crypto = require("crypto");
      const hash = crypto
        .createHmac("sha256", secret)
        .update(JSON.stringify(payload))
        .digest("hex");
      return hash === signature;
    } catch (error) {
      console.error("Error verifying webhook signature:", error);
      return false;
    }
  }

  async getPaymentStatus(reference) {
    try {
      const paymentStatus = await this.fincra.payments.getPaymentStatus({
        reference,
      });
      return paymentStatus;
    } catch (error) {
      console.error("Fincra getPaymentStatus error:", error);
      throw new CustomError(500, "Failed to get payment status from Fincra");
    }
  }
}
module.exports = new FincraService();
