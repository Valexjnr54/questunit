"use strict";

module.exports = (sequelize, DataTypes) => {
  const Transaction = sequelize.define(
    "Transaction",
    {
      walletId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      type: {
        type: DataTypes.STRING,
        allowNull: false,
      }, // credit or debit
      source: {
        type: DataTypes.STRING,
        allowNull: false,
      }, // request_payment, withdrawal, bonus, etc.
      reference: {
        type: DataTypes.STRING,
        unique: true,
      },
      status: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "pending",
      }, // pending, success, failed
      description: DataTypes.TEXT,
      metadata: DataTypes.JSON,
      processedAt: DataTypes.DATE,
      failureReason: DataTypes.TEXT,
    },
    {
      sequelize,
      modelName: "Transaction",
      tableName: "Transactions",
      timestamps: true,
      paranoid: true,
    }
  );

  Transaction.associate = function (models) {
    Transaction.belongsTo(models.Wallet, { foreignKey: "walletId" });
  };

  return Transaction;
};
