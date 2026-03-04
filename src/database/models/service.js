"use strict";

module.exports = (sequelize, DataTypes) => {
  const Service = sequelize.define(
    "Service",
    {
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      iconUrl: DataTypes.STRING,
      description: DataTypes.TEXT,
      isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      category: DataTypes.STRING,
      basePrice: DataTypes.DECIMAL(10, 2),
      currency: {
        type: DataTypes.STRING,
        defaultValue: "NGN",
      },
      estimatedDuration: DataTypes.INTEGER, // in minutes
      requirements: DataTypes.JSON,
      safetyGuidelines: DataTypes.TEXT,
    },
    {
      sequelize,
      modelName: "Service",
      tableName: "Services",
      timestamps: true,
      paranoid: true,
    }
  );

  Service.associate = function (models) {
    Service.hasMany(models.ServiceType, { foreignKey: "serviceId" });
    Service.hasMany(models.UserService, { foreignKey: "serviceId" });
    Service.hasMany(models.Request, { foreignKey: "serviceId" });
  };

  return Service;
};
