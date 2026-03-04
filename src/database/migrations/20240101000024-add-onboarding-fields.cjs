"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    // Add onboarding fields to Users table
    await queryInterface.addColumn("Users", "onboardingStep", {
      type: Sequelize.STRING,
      allowNull: true,
      defaultValue: "phone_verification",
    });

    await queryInterface.addColumn("Users", "isOnboardingComplete", {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });

    await queryInterface.addColumn("Users", "facialVerificationStatus", {
      type: Sequelize.STRING,
      allowNull: true,
      defaultValue: "pending",
    });

    await queryInterface.addColumn("Users", "facialVerificationImage", {
      type: Sequelize.STRING,
      allowNull: true,
    });

    // Add approval fields to UserServices table for renderer approval
    await queryInterface.addColumn("UserServices", "approvalStatus", {
      type: Sequelize.STRING,
      allowNull: false,
      defaultValue: "pending",
    });

    await queryInterface.addColumn("UserServices", "approvedBy", {
      type: Sequelize.INTEGER,
      allowNull: true,
    });

    await queryInterface.addColumn("UserServices", "approvedAt", {
      type: Sequelize.DATE,
      allowNull: true,
    });

    await queryInterface.addColumn("UserServices", "rejectionReason", {
      type: Sequelize.TEXT,
      allowNull: true,
    });

    // Add service-specific fields
    await queryInterface.addColumn("UserServices", "hourlyRate", {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });

    await queryInterface.addColumn("UserServices", "availability", {
      type: Sequelize.JSON,
      allowNull: true,
    });

    // Add verification call scheduling
    await queryInterface.addColumn("Users", "verificationCallScheduled", {
      type: Sequelize.DATE,
      allowNull: true,
    });

    await queryInterface.addColumn("Users", "verificationCallStatus", {
      type: Sequelize.STRING,
      allowNull: true,
      defaultValue: "pending",
    });

    await queryInterface.addColumn("Users", "verificationCallNotes", {
      type: Sequelize.TEXT,
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    // Remove onboarding fields from Users table
    await queryInterface.removeColumn("Users", "onboardingStep");
    await queryInterface.removeColumn("Users", "isOnboardingComplete");
    await queryInterface.removeColumn("Users", "facialVerificationStatus");
    await queryInterface.removeColumn("Users", "facialVerificationImage");
    await queryInterface.removeColumn("Users", "verificationCallScheduled");
    await queryInterface.removeColumn("Users", "verificationCallStatus");
    await queryInterface.removeColumn("Users", "verificationCallNotes");

    // Remove approval fields from UserServices table
    await queryInterface.removeColumn("UserServices", "approvalStatus");
    await queryInterface.removeColumn("UserServices", "approvedBy");
    await queryInterface.removeColumn("UserServices", "approvedAt");
    await queryInterface.removeColumn("UserServices", "rejectionReason");
    await queryInterface.removeColumn("UserServices", "hourlyRate");
    await queryInterface.removeColumn("UserServices", "availability");
  },
};
