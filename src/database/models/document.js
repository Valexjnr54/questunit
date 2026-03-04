"use strict";

module.exports = (sequelize, DataTypes) => {
  const Document = sequelize.define(
    "Document",
    {
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      type: {
        type: DataTypes.STRING,
        allowNull: false,
      }, // e.g. 'NIN', 'Code of Conduct'
      url: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      status: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "pending",
      }, // pending, approved, rejected
      notes: DataTypes.TEXT,
      verifiedBy: DataTypes.INTEGER,
      verifiedAt: DataTypes.DATE,
      rejectionReason: DataTypes.TEXT,
      documentNumber: DataTypes.STRING,
      expiryDate: DataTypes.DATE,
      isExpired: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
    },
    {
      sequelize,
      modelName: "Document",
      tableName: "Documents",
      timestamps: true,
      paranoid: true,
    }
  );

  Document.associate = function (models) {
    Document.belongsTo(models.User, { foreignKey: "userId" });
    Document.belongsTo(models.User, {
      as: "verifier",
      foreignKey: "verifiedBy",
    });
  };

  return Document;
};
