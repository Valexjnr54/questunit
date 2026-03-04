"use strict";

module.exports = (sequelize, DataTypes) => {
  const Request = sequelize.define(
    "Request",
    {
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      rendererId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      serviceId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      serviceTypeId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      status: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "draft",
      },
      address: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      addressText: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      locationLat: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      locationLng: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      scheduledAt: DataTypes.DATE,
      config: DataTypes.JSON,
      estimatedPrice: DataTypes.DECIMAL(10, 2),
      finalPrice: DataTypes.DECIMAL(10, 2),
      amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      currency: {
        type: DataTypes.STRING,
        defaultValue: "NGN",
      },
      paymentStatus: {
        type: DataTypes.STRING,
        defaultValue: "pending",
      },
      matchedAt: DataTypes.DATE,
      acceptedAt: DataTypes.DATE,
      startedAt: DataTypes.DATE,
      completedAt: DataTypes.DATE,
      rejectedReason: DataTypes.STRING,
      cancellationReason: DataTypes.TEXT,
      cancelledBy: DataTypes.STRING,
      ratingGiven: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      candidates: DataTypes.JSON, // Array of eligible renderer IDs
      currentCandidate: DataTypes.INTEGER, // Current renderer being offered
      candidateOfferedAt: DataTypes.DATE, // When current candidate was notified
      expiresAt: DataTypes.DATE, // When request expires
      notes: DataTypes.TEXT,
      safetyCode: {
        type: DataTypes.STRING,
        unique: true,
      },
      emergencyContact: DataTypes.JSON,
      specialInstructions: DataTypes.TEXT,
      estimatedDuration: DataTypes.INTEGER, // in minutes
    },
    {
      sequelize,
      modelName: "Request",
      tableName: "Requests",
      timestamps: true,
      paranoid: true,
    }
  );

  Request.associate = function (models) {
    Request.belongsTo(models.User, { as: "requester", foreignKey: "userId" });
    Request.belongsTo(models.User, {
      as: "renderer",
      foreignKey: "rendererId",
    });
    Request.belongsTo(models.Service, { foreignKey: "serviceId" });
    Request.belongsTo(models.ServiceType, {
      foreignKey: "serviceTypeId",
      as: "serviceType",
    });
    Request.hasOne(models.Chat, { foreignKey: "requestId" });
    Request.hasMany(models.SafetyReport, { foreignKey: "requestId" });
    Request.hasMany(models.Review, { foreignKey: "requestId" });
    Request.hasMany(models.RequestEvent, { foreignKey: "requestId" });
  };

  return Request;
};
