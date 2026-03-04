// utils/notificationHelpers.js

const db = require("@/database");
const emailService = require("@/utilityService/emailService");
const SMSService = require("@/utilityService/SMSService");

/**
 * Send notifications to a user across all available channels
 * @param {number} userId - The user ID
 * @param {string} title - Notification title
 * @param {string} message - Notification message
 * @param {object} options - Additional options
 * @param {object} options.data - Additional data for the notification
 * @param {string} options.emailSubject - Subject for email (defaults to title)
 * @param {boolean} options.sendSMS - Whether to send SMS (default: false)
 * @param {string} options.emailTemplate - Email template to use (default: "defaultTemplate")
 * @param {object} options.emailPayload - Custom email payload (will be merged with default payload)
 */
async function sendMultiChannelNotification(
  userId,
  title,
  message,
  options = {}
) {
  const {
    data = {},
    emailSubject = null,
    sendSMS = false,
    emailTemplate = "defaultTemplate",
    emailPayload = {},
    isNewEmailSender = false,
  } = options;

  try {
    // Get user details
    const user = await db.User.findByPk(userId);
    if (!user) {
      console.log(`User not found for notification: ${userId}`);
      return;
    }

    // Create in-app notification
    // await db.Notification.create({
    //   userId,
    //   type: data.type || "general",
    //   title,
    //   message,
    //   data,
    // });
    console.log(data, "<<<<<<<<<<<<<<<<");

    // Push notifications removed - firebase-admin dependency removed

    // Send email notification
    if (user.email) {
      // Create default email payload
      const defaultPayload = {
        receiverName: user.firstName || user.fullName || "User",
        mailTitle: title,
        customMessage: message,
      };

      // Merge default payload with custom payload
      const finalEmailPayload = {
        ...defaultPayload,
        ...emailPayload,
      };
      console.log("EMAIL PAYLOAD DEBUG:", finalEmailPayload); // Debug log
      if (isNewEmailSender) {
        await emailService.sendTemplateEmail(
          emailTemplate,
          finalEmailPayload,
          user.email,
          emailSubject || title
        );
      } else {
        await emailService.sendEmail(
          emailTemplate,
          finalEmailPayload,
          user.email,
          emailSubject || title
        );
      }
    }

    // Send SMS notification if requested and phone number exists
    // if (sendSMS && user.phone) {
    //   // Truncate message if too long for SMS
    //   const smsMessage =
    //     message.length > 160 ? message.substring(0, 157) + "..." : message;
    //   await SMSService.sendSMS(user.phone, smsMessage);
    // }

    return {
      success: true,
      channels: {
        inApp: true,
        push: false, // Push notifications disabled - firebase-admin removed
        email: !!user.email,
        sms: sendSMS && !!user.phone,
      },
    };
  } catch (error) {
    console.log("Notification error:", error);
    // Don't throw error, just log it
    return {
      success: false,
      error: error.message,
    };
  }
}

module.exports = {
  sendMultiChannelNotification,
};
