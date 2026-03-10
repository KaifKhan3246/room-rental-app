const mongoose = require('mongoose');

/**
 * Review Schema - User reviews for vehicles with AI sentiment analysis
 */
const reviewSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
        bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
        rating: { type: Number, required: true, min: 1, max: 5 },
        comment: { type: String, required: true, maxlength: 1000 },
        // AI-analyzed sentiment
        sentiment: {
            label: { type: String, enum: ['positive', 'neutral', 'negative'], default: 'neutral' },
            score: { type: Number, default: 0 }, // 0-1 confidence score
        },
        isVerified: { type: Boolean, default: true }, // Only users who booked can review
    },
    { timestamps: true }
);

// Prevent duplicate reviews per booking
reviewSchema.index({ bookingId: 1 }, { unique: true });

module.exports = mongoose.model('Review', reviewSchema);
