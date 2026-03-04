"use strict";

module.exports = (sequelize, DataTypes) => {
  const ServiceType = sequelize.define(
    "ServiceType",
    {
      serviceId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      description: DataTypes.TEXT,
      basePrice: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      currency: {
        type: DataTypes.STRING,
        defaultValue: "NGN",
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      estimatedDuration: DataTypes.INTEGER, // in minutes
      requirements: DataTypes.JSON,
      iconUrl: DataTypes.STRING,
    },
    {
      sequelize,
      modelName: "ServiceType",
      tableName: "ServiceTypes",
      timestamps: true,
      paranoid: true,
    }
  );

  ServiceType.associate = function (models) {
    ServiceType.belongsTo(models.Service, { foreignKey: "serviceId" });
  };

  return ServiceType;
};
