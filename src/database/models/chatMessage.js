"use strict";

module.exports = (sequelize, DataTypes) => {
  const ChatMessage = sequelize.define(
    "ChatMessage",
    {
      chatId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      senderId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      message: DataTypes.TEXT,
      mediaUrl: DataTypes.STRING,
      messageType: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "text",
      }, // text, image, audio
      readAt: DataTypes.DATE,
      isRead: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      isSystemMessage: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      metadata: DataTypes.JSON,
    },
    {
      sequelize,
      modelName: "ChatMessage",
      tableName: "ChatMessages",
      timestamps: true,
      paranoid: true,
    }
  );

  ChatMessage.associate = function (models) {
    ChatMessage.belongsTo(models.Chat, { foreignKey: "chatId" });
    ChatMessage.belongsTo(models.User, { as: "sender", foreignKey: "senderId" });
    ChatMessage.hasMany(models.Chat, {
      as: "lastMessageForChat",
      foreignKey: "lastMessageId",
    });
  };

  return ChatMessage;
};
