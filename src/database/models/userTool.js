"use strict";

module.exports = (sequelize, DataTypes) => {
  const UserTool = sequelize.define(
    "UserTool",
    {
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      toolId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      imageUrl: DataTypes.STRING,
      isVerified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      verificationDate: DataTypes.DATE,
      notes: DataTypes.TEXT,
    },
    {
      sequelize,
      modelName: "UserTool",
      tableName: "UserTools",
      timestamps: true,
      paranoid: true,
    }
  );

  UserTool.associate = function (models) {
    UserTool.belongsTo(models.User, { foreignKey: "userId" });
    UserTool.belongsTo(models.Tool, { foreignKey: "toolId" });
  };

  return UserTool;
};
