"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    // Add missing columns to Requests table
    await queryInterface.addColumn("Requests", "serviceTypeId", {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: "ServiceTypes",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "SET NULL",
    });

    await queryInterface.addColumn("Requests", "addressText", {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn("Requests", "config", {
      type: Sequelize.JSON,
      allowNull: true,
    });

    await queryInterface.addColumn("Requests", "estimatedPrice", {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });

    await queryInterface.addColumn("Requests", "finalPrice", {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });

    await queryInterface.addColumn("Requests", "cancellationReason", {
      type: Sequelize.TEXT,
      allowNull: true,
    });

    await queryInterface.addColumn("Requests", "cancelledBy", {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn("Requests", "ratingGiven", {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    });

    await queryInterface.addColumn("Requests", "matchedAt", {
      type: Sequelize.DATE,
      allowNull: true,
    });

    // Rename providerId to rendererId for consistency
    await queryInterface.renameColumn("Requests", "providerId", "rendererId");

    // Update status column to use new enum values
    await queryInterface.changeColumn("Requests", "status", {
      type: Sequelize.STRING,
      allowNull: false,
      defaultValue: "draft",
    });

    // Add indexes for better query performance
    await queryInterface.addIndex("Requests", ["status", "scheduledAt"], {
      name: "requests_status_scheduled_idx",
    });

    await queryInterface.addIndex("Requests", ["userId", "createdAt"], {
      name: "requests_user_created_idx",
    });

    await queryInterface.addIndex("Requests", ["rendererId", "createdAt"], {
      name: "requests_renderer_created_idx",
    });
  },

  async down(queryInterface, Sequelize) {
    // Remove indexes
    await queryInterface.removeIndex("Requests", "requests_status_scheduled_idx");
    await queryInterface.removeIndex("Requests", "requests_user_created_idx");
    await queryInterface.removeIndex("Requests", "requests_renderer_created_idx");

    // Rename back
    await queryInterface.renameColumn("Requests", "rendererId", "providerId");

    // Remove columns
    await queryInterface.removeColumn("Requests", "serviceTypeId");
    await queryInterface.removeColumn("Requests", "addressText");
    await queryInterface.removeColumn("Requests", "config");
    await queryInterface.removeColumn("Requests", "estimatedPrice");
    await queryInterface.removeColumn("Requests", "finalPrice");
    await queryInterface.removeColumn("Requests", "cancellationReason");
    await queryInterface.removeColumn("Requests", "cancelledBy");
    await queryInterface.removeColumn("Requests", "ratingGiven");
    await queryInterface.removeColumn("Requests", "matchedAt");
  },
};

