"use strict";

module.exports = (sequelize, DataTypes) => {
  const UserProgramProgress = sequelize.define(
    "UserProgramProgress",
    {
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      programVideoId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      completedAt: DataTypes.DATE,
      score: DataTypes.INTEGER, // for quizzes/assessments
      timeSpent: DataTypes.INTEGER, // in seconds
      isCompleted: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      progress: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      }, // percentage completed (0-100)
      lastWatchedAt: DataTypes.DATE,
      notes: DataTypes.TEXT,
    },
    {
      sequelize,
      modelName: "UserProgramProgress",
      tableName: "UserProgramProgress",
      timestamps: true,
      paranoid: true,
    }
  );

  UserProgramProgress.associate = function (models) {
    UserProgramProgress.belongsTo(models.User, { foreignKey: "userId" });
    UserProgramProgress.belongsTo(models.ProgramVideo, {
      foreignKey: "programVideoId",
    });
  };

  return UserProgramProgress;
};
