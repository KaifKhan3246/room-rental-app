const express = require('express');
const router = express.Router();
const { createReview, getRoomReviews } = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');

router.post('/', protect, createReview);
router.get('/room/:roomId', getRoomReviews);

module.exports = router;
