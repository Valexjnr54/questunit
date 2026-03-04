"use strict";

module.exports = (sequelize, DataTypes) => {
  const RequestEvent = sequelize.define(
    "RequestEvent",
    {
      requestId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      type: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      payload: {
        type: DataTypes.JSON,
        allowNull: true,
      },
      createdBy: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "RequestEvent",
      tableName: "RequestEvents",
      timestamps: true,
      paranoid: false, // Events should not be soft deleted
    }
  );

  RequestEvent.associate = function (models) {
    RequestEvent.belongsTo(models.Request, { foreignKey: "requestId" });
    RequestEvent.belongsTo(models.User, {
      foreignKey: "createdBy",
      as: "creator",
    });
  };

  return RequestEvent;
};

