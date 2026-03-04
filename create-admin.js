const db = require("./src/database");

async function createAdminUser() {
  try {
    // Check if admin already exists
    const existingAdmin = await db.User.findOne({
      where: { email: "admin@questunit.com" },
    });

    if (existingAdmin) {
      console.log("Admin user already exists");
      return;
    }

    // Use a simple hash for testing
    const hashedPassword =
      "$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi"; // "password"

    // Create admin user
    const adminUser = await db.User.create({
      email: "admin@questunit.com",
      phone: "+2348012345000",
      passwordHash: hashedPassword,
      role: "admin",
      status: "active",
      isEmailVerified: true,
      isPhoneVerified: true,
    });

    // Create admin profile
    await db.UserProfile.create({
      userId: adminUser.id,
      firstName: "Admin",
      lastName: "User",
      bio: "System Administrator",
    });

    // Create admin wallet
    await db.Wallet.create({
      userId: adminUser.id,
      balance: 0.0,
      currency: "NGN",
    });

    console.log("Admin user created successfully!");
    console.log("Email: admin@questunit.com");
    console.log("Password: password");
    console.log("User ID:", adminUser.id);
  } catch (error) {
    console.error("Error creating admin user:", error.message);
  } finally {
    process.exit(0);
  }
}

createAdminUser();
