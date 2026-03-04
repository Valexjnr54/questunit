"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("Services", "duration", {
      type: Sequelize.INTEGER,
      allowNull: true,
      comment: "Service duration in minutes",
    });

    await queryInterface.addColumn("Services", "status", {
      type: Sequelize.STRING,
      allowNull: false,
      defaultValue: "active",
      comment: "Service status: active, inactive, pending, suspended",
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn("Services", "duration");
    await queryInterface.removeColumn("Services", "status");
  },
};
