const Review = require('../models/Review');
const Room = require('../models/Room');
const Booking = require('../models/Booking');

// @desc   Create a review for a room
// @route  POST /api/reviews
const createReview = async (req, res) => {
    try {
        const { roomId, bookingId, rating, comment } = req.body;

        // Verify booking belongs to user and is confirmed
        const booking = await Booking.findOne({ _id: bookingId, userId: req.user._id, status: 'confirmed' });
        if (!booking) return res.status(400).json({ message: 'Can only review confirmed bookings' });

        const review = await Review.create({ userId: req.user._id, roomId, bookingId, rating, comment });

        // Update room rating average
        const allReviews = await Review.find({ roomId });
        const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
        await Room.findByIdAndUpdate(roomId, { rating: avgRating.toFixed(1), totalReviews: allReviews.length });

        res.status(201).json({ success: true, data: review });
    } catch (error) {
        if (error.code === 11000) return res.status(400).json({ message: 'You already reviewed this booking' });
        res.status(500).json({ message: error.message });
    }
};

// @desc   Get reviews for a room
// @route  GET /api/reviews/room/:roomId
const getRoomReviews = async (req, res) => {
    try {
        const reviews = await Review.find({ roomId: req.params.roomId })
            .populate('userId', 'name avatar')
            .sort({ createdAt: -1 });
        res.json({ success: true, data: reviews });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createReview, getRoomReviews };
