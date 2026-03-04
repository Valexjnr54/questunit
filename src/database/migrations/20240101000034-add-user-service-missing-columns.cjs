"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("UserServices", "serviceArea", {
      type: Sequelize.JSON,
      allowNull: true,
    });

    await queryInterface.addColumn("UserServices", "description", {
      type: Sequelize.TEXT,
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn("UserServices", "serviceArea");
    await queryInterface.removeColumn("UserServices", "description");
  },
};
