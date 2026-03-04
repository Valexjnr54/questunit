const { Sequelize } = require('sequelize');
const config = require('./src/config/sequelize-config.cjs').development;

const sequelize = new Sequelize(config);

sequelize.authenticate()
  .then(() => console.log('✅ Connection OK'))
    .catch(err => console.error('❌ Connection failed:', err));
  