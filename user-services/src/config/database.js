const { Sequelize } = require('sequelize');
require('dotenv').config();

// Pastikan urutan parameter: DB_NAME, DB_USER, DB_PASSWORD
const sequelize = new Sequelize(
  process.env.DB_NAME, 
  process.env.DB_USER, 
  process.env.DB_PASSWORD, 
  {
    host: process.env.DB_HOST,
    dialect: 'postgres', // Wajib Postgres
    port: process.env.DB_PORT || 5432,
    logging: false,
  }
);

module.exports = sequelize;