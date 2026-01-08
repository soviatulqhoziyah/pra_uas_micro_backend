const express = require('express');
const cors = require('cors');
const sequelize = require('./config/database');
const authRoutes = require('./routes/authRoutes'); // Import Route
require('dotenv').config();

const app = express();
const PORT = process.env.USER_SERVICE_PORT || 4000;

app.use(cors());
app.use(express.json());

// Gunakan Route Auth
app.use('/auth', authRoutes); // Nanti aksesnya: /auth/login

app.get('/', (req, res) => {
  res.json({ message: 'User Service is Running 🚀' });
});

const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ PostgreSQL Connected.');

    // SYNC DATABASE (PENTING: Ini akan membuat tabel User otomatis)
    await sequelize.sync({ alter: true }); 
    console.log('✅ All models were synchronized successfully.');

    app.listen(PORT, () => {
      console.log(`🚀 User Service running on port ${PORT}`);
    });
  } catch (error) {
    console.error('❌ Unable to connect to the database:', error);
  }
};

startServer();