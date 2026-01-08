const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Route POST untuk Register dan Login
router.post('/register', authController.register);
router.post('/login', authController.login);
router.put('/users/:id', authController.updateProfile);
router.get('/users', authController.getAllUsers);

module.exports = router;