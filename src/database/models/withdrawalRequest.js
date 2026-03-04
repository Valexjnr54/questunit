"use strict";

module.exports = (sequelize, DataTypes) => {
  const WithdrawalRequest = sequelize.define(
    "WithdrawalRequest",
    {
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      bankDetails: {
        type: DataTypes.JSON,
        allowNull: false,
      },
      status: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "pending",
      }, // pending, processing, paid, failed
      requestedAt: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      processedAt: DataTypes.DATE,
      reference: {
        type: DataTypes.STRING,
        unique: true,
      },
      failureReason: DataTypes.TEXT,
      processedBy: DataTypes.INTEGER,
      notes: DataTypes.TEXT,
      fee: DataTypes.DECIMAL(10, 2),
      netAmount: DataTypes.DECIMAL(10, 2),
    },
    {
      sequelize,
      modelName: "WithdrawalRequest",
      tableName: "WithdrawalRequests",
      timestamps: true,
      paranoid: true,
    }
  );

  WithdrawalRequest.associate = function (models) {
    WithdrawalRequest.belongsTo(models.User, { foreignKey: "userId" });
    WithdrawalRequest.belongsTo(models.User, {
      as: "processor",
      foreignKey: "processedBy",
    });
  };

  return WithdrawalRequest;
};
