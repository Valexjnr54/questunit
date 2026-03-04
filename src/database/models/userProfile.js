"use strict";

module.exports = (sequelize, DataTypes) => {
  const UserProfile = sequelize.define(
    "UserProfile",
    {
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      firstName: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      lastName: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      dob: DataTypes.DATE,
      gender: DataTypes.STRING,
      bvn: DataTypes.STRING,
      nin: DataTypes.STRING,
      profilePhoto: DataTypes.STRING,
      tools: DataTypes.JSON,
      address: DataTypes.STRING,
      city: DataTypes.STRING(100),
      state: DataTypes.STRING(100),
      country: DataTypes.STRING(100),
      lat: DataTypes.FLOAT,
      lng: DataTypes.FLOAT,
      bio: DataTypes.TEXT,
      hourlyRate: DataTypes.DECIMAL(10, 2),
      skills: DataTypes.JSON,
      experience: DataTypes.INTEGER,
      currency: {
        type: DataTypes.STRING,
        defaultValue: "NGN",
      },
      isAvailable: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      averageRating: {
        type: DataTypes.DECIMAL(3, 2),
        defaultValue: 0,
      },
      totalReviews: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      completedRequests: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
    },
    {
      sequelize,
      modelName: "UserProfile",
      tableName: "UserProfiles",
      timestamps: true,
      paranoid: true,
    }
  );

  UserProfile.associate = function (models) {
    UserProfile.belongsTo(models.User, { foreignKey: "userId" });
  };

  return UserProfile;
};
