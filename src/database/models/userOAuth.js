"use strict";

module.exports = (sequelize, DataTypes) => {
  const UserOAuth = sequelize.define(
    "UserOAuth",
    {
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      provider: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      providerUserId: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      accessToken: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      refreshToken: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      idToken: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      raw: {
        type: DataTypes.JSON,
        allowNull: true,
      },
      expiresAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "UserOAuth",
      tableName: "UserOAuths",
      timestamps: true,
      paranoid: true,
    }
  );

  UserOAuth.associate = function (models) {
    UserOAuth.belongsTo(models.User, { foreignKey: "userId" });
  };

  return UserOAuth;
};
