const mongoose = require('mongoose');

/**
 * Room Schema - Represents a rental room/property
 */
const roomSchema = new mongoose.Schema(
    {
        vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        title: { type: String, required: true, trim: true },
        description: { type: String, trim: true },
        propertyType: {
            type: String,
            required: true,
            enum: ['pg', 'hostel', 'flat', 'apartment'],
        },
        rentPrice: { type: Number, required: true }, // per day
        location: {
            address: { type: String },
            city: { type: String },
        },
        roomCapacity: { type: Number, default: 1 },
        amenities: [{ type: String }], // e.g. ['WiFi', 'AC', 'Parking', 'Kitchen']
        images: [{ type: String }],
        availabilityStatus: { type: Boolean, default: true },
        isActive: { type: Boolean, default: true },
        rating: { type: Number, default: 0 },
        totalReviews: { type: Number, default: 0 },
        totalBookings: { type: Number, default: 0 },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Room', roomSchema);
