"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("Tools", "basePrice", {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
      comment: "Base rental price for the tool",
    });

    await queryInterface.addColumn("Tools", "status", {
      type: Sequelize.STRING,
      allowNull: false,
      defaultValue: "active",
      comment: "Tool status: active, inactive, rented, maintenance",
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn("Tools", "basePrice");
    await queryInterface.removeColumn("Tools", "status");
  },
};
