const axios = require("axios");

/**
 * Sends push notifications to renderers via the Expo Push Notifications service.
 *
 * To use this:
 * 1. Frontend: install expo-notifications, register for push token
 * 2. Frontend: save Expo push token to User.fcmToken via PATCH /users/device-token
 * 3. This service sends to https://exp.host/--/api/v2/push/send
 *
 * No Firebase project configuration needed for Expo-managed push.
 */
class NotificationService {
  /**
   * Send a single Expo push notification.
   * @param {string} pushToken - Expo push token (ExponentPushToken[...])
   * @param {string} title
   * @param {string} body
   * @param {object} data - Extra payload (available in notification handler on device)
   */
  async sendPushNotification(pushToken, title, body, data = {}) {
    if (!pushToken) return;

    // Accept both Expo push tokens and FCM tokens
    const isExpoPushToken = pushToken.startsWith("ExponentPushToken[");
    if (!isExpoPushToken) {
      // For raw FCM tokens you would need Firebase Admin SDK
      // Log and skip for now
      console.log("Non-Expo push token — skipping:", pushToken.slice(0, 20));
      return;
    }

    try {
      const response = await axios.post(
        "https://exp.host/--/api/v2/push/send",
        {
          to: pushToken,
          title,
          body,
          data,
          sound: "default",
          badge: 1,
          channelId: "incoming-requests",
        },
        {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        }
      );

      if (response.data?.data?.status === "error") {
        console.error("Expo push error:", response.data.data.message);
      }
    } catch (err) {
      console.error(
        "Failed to send push notification:",
        err?.response?.data || err.message
      );
    }
  }

  /**
   * Notify all eligible renderers (candidates) about a new request.
   * @param {Array} renderers - Array of User objects with fcmToken
   * @param {object} requestData - The request that was created
   */
  async notifyRenderers(renderers, requestData) {
    const { id, amount, Service } = requestData;
    const serviceName = Service?.name || "a service";
    const formattedAmount = Number(amount).toLocaleString("en-NG");

    const notifications = renderers
      .filter((r) => r.fcmToken)
      .map((renderer) =>
        this.sendPushNotification(
          renderer.fcmToken,
          "New Request Available!",
          `${serviceName} · ₦${formattedAmount}`,
          { requestId: id, type: "incoming_request" }
        )
      );

    await Promise.allSettled(notifications);
  }
}

module.exports = new NotificationService();
