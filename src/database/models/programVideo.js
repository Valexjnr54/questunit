"use strict";

module.exports = (sequelize, DataTypes) => {
  const ProgramVideo = sequelize.define(
    "ProgramVideo",
    {
      stageId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: "ProgramStages", key: "id" },
      },
      title: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      category: DataTypes.STRING,
      level: DataTypes.STRING,
      difficulty: DataTypes.STRING,
      equipment: DataTypes.STRING,
      duration: DataTypes.STRING,
      youtubeUrl: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      order: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
    },
    {
      sequelize,
      modelName: "ProgramVideo",
      tableName: "ProgramVideos",
      timestamps: true,
      paranoid: true,
    }
  );

  ProgramVideo.associate = function (models) {
    ProgramVideo.belongsTo(models.ProgramStage, {
      foreignKey: "stageId",
      as: "stage",
    });
  };

  return ProgramVideo;
};
