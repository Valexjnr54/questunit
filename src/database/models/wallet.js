"use strict";

module.exports = (sequelize, DataTypes) => {
  const Wallet = sequelize.define(
    "Wallet",
    {
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      balance: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
      },
      currency: {
        type: DataTypes.STRING,
        defaultValue: "NGN",
      },
      lastUpdated: DataTypes.DATE,
      isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      accountNumber: {
        type: DataTypes.STRING,
        unique: true,
      },
      bankName: DataTypes.STRING,
      accountName: DataTypes.STRING,
    },
    {
      sequelize,
      modelName: "Wallet",
      tableName: "Wallets",
      timestamps: true,
      paranoid: true,
    }
  );

  Wallet.associate = function (models) {
    Wallet.belongsTo(models.User, { foreignKey: "userId" });
    Wallet.hasMany(models.Transaction, { foreignKey: "walletId" });
  };

  return Wallet;
};
