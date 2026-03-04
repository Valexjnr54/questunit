"use strict";

module.exports = (sequelize, DataTypes) => {
  const Notification = sequelize.define(
    "Notification",
    {
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      title: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      message: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      type: {
        type: DataTypes.STRING,
        allowNull: false,
      }, // e.g. 'system', 'transaction', 'request'
      isRead: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      readAt: DataTypes.DATE,
      data: DataTypes.JSON,
      priority: {
        type: DataTypes.STRING,
        defaultValue: "normal",
      }, // low, normal, high, urgent
      actionUrl: DataTypes.STRING,
      expiresAt: DataTypes.DATE,
    },
    {
      sequelize,
      modelName: "Notification",
      tableName: "Notifications",
      timestamps: true,
      paranoid: true,
    }
  );

  Notification.associate = function (models) {
    Notification.belongsTo(models.User, { foreignKey: "userId" });
  };

  return Notification;
};
