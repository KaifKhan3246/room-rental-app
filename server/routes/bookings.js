const express = require('express');
const router = express.Router();
const { createBooking, getMyBookings, getVendorBookings, getBooking, updateBookingStatus } = require('../controllers/bookingController');
const { protect, vendorOnly } = require('../middleware/auth');

router.post('/', protect, createBooking);
router.get('/my', protect, getMyBookings);
router.get('/vendor', vendorOnly, getVendorBookings);
router.get('/:id', protect, getBooking);
router.put('/:id/status', protect, updateBookingStatus);
router.get('/action/:id/:status/:token', require('../controllers/bookingController').actionFromEmail);

module.exports = router;
