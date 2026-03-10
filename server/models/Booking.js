const mongoose = require('mongoose');

/**
 * Booking Schema - Represents a room rental booking (check-in / check-out)
 */
const bookingSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
        vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        // Check-in / Check-out dates
        startDate: { type: Date, required: true }, // check-in
        endDate: { type: Date, required: true },   // check-out
        totalDays: { type: Number },
        totalAmount: { type: Number, required: true },
        status: {
            type: String,
            enum: ['pending', 'confirmed', 'rejected', 'cancelled'],
            default: 'pending',
        },
        paymentInfo: {
            stripePaymentIntentId: { type: String },
            stripeChargeId: { type: String },
            paymentStatus: { type: String, enum: ['pending', 'paid', 'refunded'], default: 'pending' },
            paidAt: { type: Date },
        },
        notes: { type: String },
        approvalToken: { type: String },
        tokenExpires: { type: Date },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Booking', bookingSchema);
