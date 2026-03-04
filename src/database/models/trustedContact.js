"use strict";

module.exports = (sequelize, DataTypes) => {
  const TrustedContact = sequelize.define(
    "TrustedContact",
    {
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      phone: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      email: DataTypes.STRING,
      isEmergency: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      relationship: DataTypes.STRING,
      isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      notificationPreference: DataTypes.STRING, // sms, email, both
    },
    {
      sequelize,
      modelName: "TrustedContact",
      tableName: "TrustedContacts",
      timestamps: true,
      paranoid: true,
    }
  );

  TrustedContact.associate = function (models) {
    TrustedContact.belongsTo(models.User, { foreignKey: "userId" });
  };

  return TrustedContact;
};
