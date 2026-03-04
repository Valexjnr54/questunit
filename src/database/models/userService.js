"use strict";

module.exports = (sequelize, DataTypes) => {
  const UserService = sequelize.define(
    "UserService",
    {
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      serviceId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      customPrice: DataTypes.DECIMAL(10, 2),
      experience: DataTypes.INTEGER, // years of experience
      certification: DataTypes.JSON,
      portfolio: DataTypes.JSON,
      availability: DataTypes.JSON, // Weekly availability schedule
      serviceArea: DataTypes.JSON, // Service area (radius, cities, states)
      description: DataTypes.TEXT,
      approvalStatus: {
        type: DataTypes.STRING,
        defaultValue: "pending",
      },
    },
    {
      sequelize,
      modelName: "UserService",
      tableName: "UserServices",
      timestamps: true,
      paranoid: true,
    }
  );

  UserService.associate = function (models) {
    UserService.belongsTo(models.User, { foreignKey: "userId" });
    UserService.belongsTo(models.Service, { foreignKey: "serviceId" });
  };

  return UserService;
};
