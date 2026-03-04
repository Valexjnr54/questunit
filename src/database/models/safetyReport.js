"use strict";

module.exports = (sequelize, DataTypes) => {
  const SafetyReport = sequelize.define(
    "SafetyReport",
    {
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      requestId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      message: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      contactedEmergencyService: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      timestamp: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      severity: DataTypes.STRING, // low, medium, high, critical
      status: {
        type: DataTypes.STRING,
        defaultValue: "pending",
      }, // pending, reviewed, resolved
      reviewedBy: DataTypes.INTEGER,
      reviewedAt: DataTypes.DATE,
      resolution: DataTypes.TEXT,
      emergencyContactNotified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      location: DataTypes.JSON,
    },
    {
      sequelize,
      modelName: "SafetyReport",
      tableName: "SafetyReports",
      timestamps: true,
      paranoid: true,
    }
  );

  SafetyReport.associate = function (models) {
    SafetyReport.belongsTo(models.User, { foreignKey: "userId" });
    SafetyReport.belongsTo(models.Request, { foreignKey: "requestId" });
    SafetyReport.belongsTo(models.User, {
      as: "reviewer",
      foreignKey: "reviewedBy",
    });
  };

  return SafetyReport;
};
