"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("SearchLogs", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "Users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      lat: {
        type: Sequelize.FLOAT,
        allowNull: false,
      },
      lng: {
        type: Sequelize.FLOAT,
        allowNull: false,
      },
      radiusInKm: {
        type: Sequelize.FLOAT,
        allowNull: false,
      },
      searchType: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      resultCount: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      searchQuery: {
        type: Sequelize.STRING,
      },
      filters: {
        type: Sequelize.JSON,
      },
      searchDuration: {
        type: Sequelize.INTEGER,
      },
      userAgent: {
        type: Sequelize.STRING,
      },
      ipAddress: {
        type: Sequelize.STRING,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      deletedAt: {
        type: Sequelize.DATE,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("SearchLogs");
  },
};
