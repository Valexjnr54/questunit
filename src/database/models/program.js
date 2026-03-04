"use strict";

module.exports = (sequelize, DataTypes) => {
  const Program = sequelize.define(
    "Program",
    {
      title: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      description: DataTypes.TEXT,
      isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      order: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
    },
    {
      sequelize,
      modelName: "Program",
      tableName: "Programs",
      timestamps: true,
      paranoid: true,
    }
  );

  Program.associate = function (models) {
    Program.hasMany(models.ProgramStage, {
      foreignKey: "programId",
      as: "stages",
    });
  };

  return Program;
};
