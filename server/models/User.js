const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * User Schema - Represents a customer who can book vehicles
 */
const userSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true, minlength: 6 },
    phone: { type: String },
    avatar: { type: String, default: '' },
    role: { type: String, default: 'user', enum: ['user', 'vendor', 'admin'] },
    isApproved: {
        type: Boolean,
        default: function () {
            return this.role === 'vendor' ? false : true;
        }
    }, // vendors need admin approval
    businessName: { type: String }, // vendor only
    address: { type: String }, // vendor only
    rooms: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Room' }], // vendor only
    totalRevenue: { type: Number, default: 0 }, // vendor only
    bookings: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Booking' }],
    isActive: { type: Boolean, default: true },
}, { timestamps: true });

// Hash password before saving
// Hash password before saving
userSchema.pre('save', async function () {
    if (!this.isModified('password')) return; // no next() needed
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});


// Compare entered password with hashed password
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);