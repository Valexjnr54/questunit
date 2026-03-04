"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    // Add candidates field to Requests table to store eligible renderer IDs
    await queryInterface.addColumn("Requests", "candidates", {
      type: Sequelize.JSON,
      allowNull: true,
      comment: "Array of eligible renderer IDs for this request",
    });

    // Add currentCandidate field to track which renderer is currently being offered the request
    await queryInterface.addColumn("Requests", "currentCandidate", {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: "Users",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "SET NULL",
      comment: "Current renderer candidate being offered the request",
    });

    // Add candidateOfferedAt to track when current candidate was notified
    await queryInterface.addColumn("Requests", "candidateOfferedAt", {
      type: Sequelize.DATE,
      allowNull: true,
      comment: "When current candidate was notified",
    });

    // Add expiresAt to track when request expires if not accepted
    await queryInterface.addColumn("Requests", "expiresAt", {
      type: Sequelize.DATE,
      allowNull: true,
      comment: "When request expires if not accepted",
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn("Requests", "candidates");
    await queryInterface.removeColumn("Requests", "currentCandidate");
    await queryInterface.removeColumn("Requests", "candidateOfferedAt");
    await queryInterface.removeColumn("Requests", "expiresAt");
  },
};

