"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    // Using a simple hash for testing - in production, use bcrypt
    const hashedPassword =
      "$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi"; // "password"

    // First, create the admin user
    await queryInterface.bulkInsert("Users", [
      {
        email: "admin@questunit.com",
        phone: "+2348012345000",
        passwordHash: hashedPassword,
        role: "admin",
        status: "active",
        isEmailVerified: true,
        isPhoneVerified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);

    // Get the admin user ID
    const adminUser = await queryInterface.sequelize.query(
      'SELECT id FROM Users WHERE email = "admin@questunit.com"',
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );

    const adminUserId = adminUser[0].id;

    // Then create the admin profile
    await queryInterface.bulkInsert("UserProfiles", [
      {
        userId: adminUserId,
        firstName: "Admin",
        lastName: "User",
        bio: "System Administrator",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);

    // Create admin wallet
    await queryInterface.bulkInsert("Wallets", [
      {
        userId: adminUserId,
        balance: 0.0,
        currency: "NGN",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },

  async down(queryInterface, Sequelize) {
    // Delete admin user (this will cascade to profile and wallet)
    await queryInterface.bulkDelete("Users", {
      email: "admin@questunit.com",
    });
  },
};
