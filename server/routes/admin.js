const express = require('express');
const router = express.Router();
const { getAnalytics, getAllUsers, getAllVendors, approveVendor, toggleUserStatus, getAllBookings, addRoom, deleteRoom } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);

router.get('/analytics', getAnalytics);
router.get('/users', getAllUsers);
router.get('/vendors', getAllVendors);
router.put('/vendors/:id/approve', approveVendor);
router.put('/users/:id/toggle', toggleUserStatus);
router.get('/bookings', getAllBookings);
router.post('/rooms', addRoom);
router.delete('/rooms/:id', deleteRoom);

module.exports = router;
