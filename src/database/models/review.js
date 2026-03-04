"use strict";

module.exports = (sequelize, DataTypes) => {
  const Review = sequelize.define(
    "Review",
    {
      requestId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      reviewerId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      reviewedId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      rating: {
        type: DataTypes.INTEGER,
        allowNull: false,
      }, // 1-5 stars
      comment: DataTypes.TEXT,
      isAnonymous: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      isVerified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      helpfulCount: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      isReported: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      reportReason: DataTypes.TEXT,
      isHidden: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      response: DataTypes.TEXT, // response from the reviewed person
      responseAt: DataTypes.DATE,
    },
    {
      sequelize,
      modelName: "Review",
      tableName: "Reviews",
      timestamps: true,
      paranoid: true,
    }
  );

  Review.associate = function (models) {
    Review.belongsTo(models.Request, { foreignKey: "requestId" });
    Review.belongsTo(models.User, { as: "reviewer", foreignKey: "reviewerId" });
    Review.belongsTo(models.User, { as: "reviewed", foreignKey: "reviewedId" });
  };

  return Review;
};
