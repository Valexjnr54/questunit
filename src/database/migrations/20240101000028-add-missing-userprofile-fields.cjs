"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("UserProfiles", "city", {
      type: Sequelize.STRING(100),
      allowNull: true,
    });

    await queryInterface.addColumn("UserProfiles", "state", {
      type: Sequelize.STRING(100),
      allowNull: true,
    });

    await queryInterface.addColumn("UserProfiles", "country", {
      type: Sequelize.STRING(100),
      allowNull: true,
    });

    await queryInterface.addColumn("UserProfiles", "skills", {
      type: Sequelize.JSON,
      allowNull: true,
    });

    await queryInterface.addColumn("UserProfiles", "experience", {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn("UserProfiles", "city");
    await queryInterface.removeColumn("UserProfiles", "state");
    await queryInterface.removeColumn("UserProfiles", "country");
    await queryInterface.removeColumn("UserProfiles", "skills");
    await queryInterface.removeColumn("UserProfiles", "experience");
  },
};
