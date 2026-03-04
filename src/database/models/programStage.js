"use strict";

module.exports = (sequelize, DataTypes) => {
  const ProgramStage = sequelize.define(
    "ProgramStage",
    {
      programId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: "Programs", key: "id" },
      },
      title: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      shortTitle: {
        type: DataTypes.STRING,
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
      modelName: "ProgramStage",
      tableName: "ProgramStages",
      timestamps: true,
      paranoid: true,
    }
  );

  ProgramStage.associate = function (models) {
    ProgramStage.belongsTo(models.Program, {
      foreignKey: "programId",
      as: "program",
    });
    ProgramStage.hasMany(models.ProgramVideo, {
      foreignKey: "stageId",
      as: "videos",
    });
  };

  return ProgramStage;
};
