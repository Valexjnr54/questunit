import "dotenv/config";
// dotenv.config();

console.log({
  DB_HOST: process.env.DB_HOST,
  DB_PORT: process.env.DB_PORT,
  DB_NAME: process.env.DB_NAME,
  DB_USER: process.env.DB_USER,
  DB_PASSWORD: process.env.DB_PASSWORD,
});

const { DB_HOST, DB_PORT = 5432, DB_NAME, DB_USER, DB_PASSWORD } = process.env;
console.log(process.env, "process.envprocess.env");

const defaultConfig = {
  dialect: "postgres",
  timezone: "+01:00",
  username: DB_USER,
  password: DB_PASSWORD,
  database: DB_NAME,
  host: DB_HOST,
  port: Number(DB_PORT),
  define: {
    paranoid: true,
  },
  // username: "root",
  // password: "",
  // database: "bloom",
  // host: "localhost",
  // port: Number("3306"),
  // define: {
  //   paranoid: true,
  // },
  logging: console.log,
};

console.log(defaultConfig, "defaultConfig");

export const development = {
  ...defaultConfig,
  dialect: "mysql",
};

export const test = {
  ...defaultConfig,
  logging: false,
};

export const production = {
  ...defaultConfig,
  logging: false,
};
