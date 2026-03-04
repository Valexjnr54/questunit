"use strict";

module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define(
    "User",
    {
      phone: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: true,
      },
      email: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: true,
      },
      passwordHash: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      role: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "requester",
      },
      status: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "pending",
      },
      isVerified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      isPhoneVerified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      isEmailVerified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      lastLoginAt: DataTypes.DATE,
      fcmToken: DataTypes.STRING,
      deviceId: DataTypes.STRING,
      isOnline: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      lastSeenAt: DataTypes.DATE,
    },
    {
      sequelize,
      modelName: "User",
      tableName: "Users",
      timestamps: true,
      paranoid: true,
    }
  );

  User.associate = function (models) {
    User.hasOne(models.UserProfile, { foreignKey: "userId" });
    User.hasMany(models.UserService, { foreignKey: "userId" });
    User.hasMany(models.UserTool, { foreignKey: "userId" });
    User.hasMany(models.Document, { foreignKey: "userId" });
    User.hasOne(models.Wallet, { foreignKey: "userId" });
    User.hasMany(models.Request, { as: "requester", foreignKey: "userId" });
    User.hasMany(models.Request, { as: "renderer", foreignKey: "rendererId" });
    User.hasMany(models.Notification, { foreignKey: "userId" });
    User.hasMany(models.WithdrawalRequest, { foreignKey: "userId" });
    User.hasMany(models.SearchLog, { foreignKey: "userId" });
    User.hasMany(models.TrustedContact, { foreignKey: "userId" });
    User.hasMany(models.SafetyReport, { foreignKey: "userId" });
    User.hasMany(models.ChatMessage, { foreignKey: "senderId" });
    User.hasMany(models.UserProgramProgress, { foreignKey: "userId" });
    User.hasMany(models.Review, { as: "reviewer", foreignKey: "reviewerId" });
    User.hasMany(models.Review, { as: "reviewed", foreignKey: "reviewedId" });
    User.hasMany(models.UserOAuth, { foreignKey: "userId" });
  };

  return User;
};
