const axios = require("axios");

class SMSService {
  constructor() {
    // Do not read the API key at construction time because environment
    // variables may not be loaded yet. Read it lazily in sendSMS().
    this.baseUrl = "https://api.ng.termii.com/api";
    this.sender = "N-Alert"; // Change this to your desired sender ID
  }

  async sendSMS(phoneNumber, message, route = "generic") {
    try {
      // Ensure TERMII_API_KEY is available (lazy-load .env if necessary)
      let apiKey = process.env.TERMII_API_KEY;
      if (!apiKey) {
        try {
          // Load .env in case it wasn't loaded earlier
          // eslint-disable-next-line global-require
          require("dotenv").config();
        } catch (e) {
          // ignore
        }
        apiKey = process.env.TERMII_API_KEY;
      }

      if (!apiKey) {
        console.error("TERMII_API_KEY is not set. SMS not sent.");
        return {
          success: false,
          message: "TERMII_API_KEY is not configured",
        };
      }

      const toNumbers = Array.isArray(phoneNumber)
        ? phoneNumber
        : [phoneNumber];

      const requestData = {
        to: toNumbers,
        from: this.sender,
        sms: message,
        type: "plain",
        api_key: apiKey,
        channel: route,
      };
      console.log(requestData, "requestData");

      const response = await axios.post(
        `${this.baseUrl}/sms/sends`,
        requestData,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      console.log("SMS sent successfully:", response);
      return response.data;
    } catch (error) {
      console.error(
        "Error sending SMS:",
        error.response ? error.response.data : error.message
      );
      // throw new Error("Failed to send SMS");
      return {
        success: false,
        message: "Failed to send SMS",
        error: error.response ? error.response.data : error.message,
      };
    }
  }

  async sendOTP(phoneNumber, otp) {
    const message = `Welcome, Your QuestUnite authentication code is ${otp}.  It will expire in 5 minutes.`;
    return this.sendSMS(phoneNumber, message, "dnd");
  }
}

module.exports = new SMSService();
