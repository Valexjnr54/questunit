"use strict";

module.exports = (sequelize, DataTypes) => {
  const SearchLog = sequelize.define(
    "SearchLog",
    {
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      lat: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      lng: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      radiusInKm: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      searchType: {
        type: DataTypes.STRING,
        allowNull: false,
      }, // 'service', 'renderer'
      resultCount: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      searchQuery: DataTypes.STRING,
      filters: DataTypes.JSON,
      searchDuration: DataTypes.INTEGER, // in milliseconds
      userAgent: DataTypes.STRING,
      ipAddress: DataTypes.STRING,
    },
    {
      sequelize,
      modelName: "SearchLog",
      tableName: "SearchLogs",
      timestamps: true,
      paranoid: true,
    }
  );

  SearchLog.associate = function (models) {
    SearchLog.belongsTo(models.User, { foreignKey: "userId" });
  };

  return SearchLog;
};
