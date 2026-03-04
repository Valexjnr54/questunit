"use strict";

module.exports = (sequelize, DataTypes) => {
  const OTP = sequelize.define(
    "OTP",
    {
      identifier: {
        type: DataTypes.STRING,
        allowNull: false,
        comment: "Phone number or email address",
      },
      otp: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      type: {
        type: DataTypes.ENUM(
          "registration",
          "password_reset",
          "phone_verification",
          "email_verification"
        ),
        allowNull: false,
        defaultValue: "registration",
      },
      isUsed: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      expiresAt: {
        type: DataTypes.DATE,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: "OTP",
      tableName: "OTPs",
      timestamps: true,
      paranoid: true,
    }
  );

  OTP.associate = function (models) {
    // No associations needed for OTP
  };

  return OTP;
};
