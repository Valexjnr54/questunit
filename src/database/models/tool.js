"use strict";

module.exports = (sequelize, DataTypes) => {
  const Tool = sequelize.define(
    "Tool",
    {
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      description: DataTypes.TEXT,
      imageUrl: DataTypes.STRING,
      category: DataTypes.STRING,
      isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      requirements: DataTypes.JSON,
    },
    {
      sequelize,
      modelName: "Tool",
      tableName: "Tools",
      timestamps: true,
      paranoid: true,
    }
  );

  Tool.associate = function (models) {
    Tool.hasMany(models.UserTool, { foreignKey: "toolId" });
  };

  return Tool;
};
