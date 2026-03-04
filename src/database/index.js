const fs = require("fs");
const path = require("path");
const Sequelize = require("sequelize");
const process = require("process");
const basename = path.basename(__filename);
const env = process.env.NODE_ENV || "development";
const config = require("../config/sequelize-config.cjs")[env];

const db = {};

let sequelize;
if (config.use_env_variable) {
  sequelize = new Sequelize(process.env[config.use_env_variable], config);
} else {
  sequelize = new Sequelize(
    config.database,
    config.username,
    config.password,
    config
  );
}
const modelsPath = path.join(__dirname, "models");

console.log("Current directory:", __dirname);
console.log("Files in directory:", fs.readdirSync(__dirname));

const modelFiles = fs.readdirSync(modelsPath).filter((file) => {
  return (
    file.indexOf(".") !== 0 &&
    file !== basename &&
    file.slice(-3) === ".js" &&
    file.indexOf(".test.js") === -1
  );
});

modelFiles.forEach((file) => {
  const model = require(path.join(modelsPath, file))(
    sequelize,
    Sequelize.DataTypes
  );
  console.log("Loaded model:", model.name);
  db[model.name] = model;
});

Object.keys(db).forEach((modelName) => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

db.sequelize = sequelize; // Attach Sequelize instance
db.Sequelize = Sequelize; // Attach Sequelize class

// Export the `db` object
module.exports = db;
