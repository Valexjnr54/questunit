"use strict";

module.exports = (sequelize, DataTypes) => {
  const Chat = sequelize.define(
    "Chat",
    {
      requestId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true,
      }, // one chat per request
      isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      lastMessageAt: DataTypes.DATE,
      lastMessageId: DataTypes.INTEGER,
    },
    {
      sequelize,
      modelName: "Chat",
      tableName: "Chats",
      timestamps: true,
      paranoid: true,
    }
  );

  Chat.associate = function (models) {
    Chat.belongsTo(models.Request, { foreignKey: "requestId" });
    Chat.hasMany(models.ChatMessage, { foreignKey: "chatId" });
    Chat.belongsTo(models.ChatMessage, {
      as: "lastMessage",
      foreignKey: "lastMessageId",
    });
  };

  return Chat;
};
