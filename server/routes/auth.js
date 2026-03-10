const express = require('express');
const router = express.Router();
const { registerUser, loginUser, registerVendor, loginVendor, loginAdmin, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/user/register', registerUser);
router.post('/user/login', loginUser);
router.post('/vendor/register', registerVendor);
router.post('/vendor/login', loginVendor);
router.post('/admin/login', loginAdmin);
router.get('/me', protect, getMe);

module.exports = router;
