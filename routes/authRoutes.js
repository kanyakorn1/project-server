const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/verify-staff', authController.verifyStaff);
router.post('/login', authController.login);
router.put('/users/profile', authController.updateProfile);

module.exports = router;
