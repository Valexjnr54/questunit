"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addConstraint("Chats", {
      fields: ["lastMessageId"],
      type: "foreign key",
      name: "chats_lastMessageId_fkey",
      references: {
        table: "ChatMessages",
        field: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "SET NULL",
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeConstraint("Chats", "chats_lastMessageId_fkey");
  },
};
