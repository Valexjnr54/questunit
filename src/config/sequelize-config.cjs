const dotenv = require("dotenv");

dotenv.config();

console.log("Loading sequelize-config.cjs");

module.exports = {
  development: {
    dialect: "mysql",
    host: process.env.DB_HOST || "localhost",
    username: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "questunit",
    port: Number(process.env.DB_PORT) || 3306,
    timezone: "+01:00",
    define: {
      paranoid: true,
    },
    logging: console.log,
    pool: {
      max: 20, // Increase from default 5
      min: 0,
      acquire: 60000, // Increase timeout to 60 seconds
      idle: 10000,
    },
    dialectOptions: {
      // For MySQL
      connectTimeout: 60000, // 60 seconds
      // For PostgreSQL
      // statement_timeout: 60000, // 60 seconds
      // idle_in_transaction_session_timeout: 60000, // 60 seconds
    },
  },
  test: {
    dialect: "mysql",
    logging: false,
  },
  production: {
    dialect: "mysql",
    host: process.env.DB_HOST,
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    logging: false,
    port: Number(process.env.DB_PORT),
    timezone: "+01:00",
    define: {
      paranoid: true,
    },
    logging: console.log,
  },
  staging: {
    // dialect: "postgres",
    // // url:
    // //   "postgresql://postgres.kgjasowtgxzlawqiekoy:gNdRfkw2iGB3fZe@aws-0-us-east-1.pooler.supabase.com:6543/postgres",
    // url:
    //   "postgresql://postgres.kgjasowtgxzlawqiekoy:[YOUR-PASSWORD]@aws-0-us-east-1.pooler.supabase.com:5432/postgres",
    // logging: console.log,
    // define: {
    //   paranoid: true,
    // },
    // dialectOptions: {
    //   // ssl: {
    //   //   require: false,
    //   //   rejectUnauthorized: false,
    //   // },
    //   ssl: { require: true, rejectUnauthorized: false },
    // },

    // username: process.env.postgres_username,
    // password: process.env.postgres_password,
    // database: process.env.postgres_db,
    // host: process.env.postgres_server,
    // port: process.env.postgres_port,
    username: process.env.postgres_username || "postgres.kgjasowtgxzlawqiekoy",
    password: process.env.postgres_password || "gNdRfkw2iGB3fZe@123",
    database: process.env.postgres_db || "postgres",
    host: process.env.postgres_server || "aws-0-us-east-1.pooler.supabase.com",
    port: process.env.postgres_port || "6543",
    ssl: true,
    dialect: "postgres",
    dialectOptions: {
      ssl: { require: true, rejectUnauthorized: false },
    },
    protocol: "postgres",
    logging: true,
    // autoLoadModels: true,
    // synchronize: true,
    // sync: { alter: true },
  },
};
