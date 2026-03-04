/**
 * Application Configuration
 *
 * Simple configuration flags and settings for the application.
 */

const appConfig = {
  // Payment Settings

  // When true: Customers are charged fees for wallet funding (normal operation)
  // When false: No fees are charged (promotional period)
  chargeCustomersForWalletFunding: false,
  selfWithdrawalTransactionFee: 0,

  // Notification Settings
  enableEmailNotifications: true,
  enableSMSNotifications: true,
  enablePushNotifications: true,

  // Feature Flags
  enableUSDWallet: true,
  enableWalletTransfers: true,
  enableFundingReminders: false,
};

module.exports = appConfig;
