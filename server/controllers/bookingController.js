const Booking = require('../models/Booking');
const Room = require('../models/Room');
const User = require('../models/User');
const crypto = require('crypto');
const { sendBookingRequestEmail } = require('../utils/emailService');

// Helper: check for overlapping bookings on the same room
const hasOverlap = async (roomId, startDate, endDate, excludeId = null) => {
    const query = {
        roomId,
        status: { $in: ['pending', 'confirmed'] },
        $or: [
            { startDate: { $lt: new Date(endDate) }, endDate: { $gt: new Date(startDate) } },
        ],
    };
    if (excludeId) query._id = { $ne: excludeId };
    const existing = await Booking.findOne(query);
    return !!existing;
};

// @desc   Create a booking (user only)
// @route  POST /api/bookings
const createBooking = async (req, res) => {
    try {
        const { roomId, startDate, endDate, notes } = req.body;

        const room = await Room.findById(roomId);
        if (!room) return res.status(404).json({ message: 'Room not found' });
        if (!room.availabilityStatus) return res.status(400).json({ message: 'Room is not available' });

        // Check for overlapping bookings
        const overlap = await hasOverlap(roomId, startDate, endDate);
        if (overlap) return res.status(400).json({ message: 'Room is already booked for the selected dates' });

        // Calculate total days and amount
        const start = new Date(startDate);
        const end = new Date(endDate);
        const totalDays = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));
        const totalAmount = totalDays * room.rentPrice;

        const approvalToken = crypto.randomBytes(32).toString('hex');
        const tokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

        const booking = await Booking.create({
            userId: req.user._id,
            roomId,
            vendorId: room.vendorId,
            startDate: start,
            endDate: end,
            totalDays,
            totalAmount,
            notes,
            status: 'pending',
            approvalToken,
            tokenExpires
        });

        // Send email to vendor
        const vendor = await User.findById(room.vendorId);
        if (vendor) {
            await sendBookingRequestEmail(booking, vendor, room, req.user);
        }

        // Add booking to user
        await User.findByIdAndUpdate(req.user._id, { $push: { bookings: booking._id } });

        res.status(201).json({ success: true, data: booking });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc   Get user's own bookings
// @route  GET /api/bookings/my
const getMyBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ userId: req.user._id })
            .populate('roomId', 'title propertyType images rentPrice location')
            .populate('vendorId', 'name businessName phone')
            .sort({ createdAt: -1 });
        res.json({ success: true, data: bookings });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc   Get vendor's bookings
// @route  GET /api/bookings/vendor
const getVendorBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ vendorId: req.user._id })
            .populate('userId', 'name email phone')
            .populate('roomId', 'title propertyType images rentPrice')
            .sort({ createdAt: -1 });
        res.json({ success: true, data: bookings });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc   Get single booking
// @route  GET /api/bookings/:id
const getBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id)
            .populate('roomId')
            .populate('userId', 'name email phone')
            .populate('vendorId', 'name businessName');
        if (!booking) return res.status(404).json({ message: 'Booking not found' });
        res.json({ success: true, data: booking });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc   Update booking status (vendor approve/reject, user cancel)
// @route  PUT /api/bookings/:id/status
const updateBookingStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const booking = await Booking.findById(req.params.id);
        if (!booking) return res.status(404).json({ message: 'Booking not found' });

        // Role-based status transitions
        const role = req.user.role;
        const validTransitions = {
            vendor: ['confirmed', 'rejected'],
            user: ['cancelled'],
            admin: ['confirmed', 'rejected', 'cancelled'],
        };
        if (!validTransitions[role]?.includes(status)) {
            return res.status(403).json({ message: `Cannot set status '${status}' with role '${role}'` });
        }

        booking.status = status;
        await booking.save();

        res.json({ success: true, data: booking });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc   Handle booking action from email
// @route  GET /api/bookings/action/:id/:status/:token
const actionFromEmail = async (req, res) => {
    try {
        const { id, status, token } = req.params;

        const booking = await Booking.findOne({
            _id: id,
            approvalToken: token,
            tokenExpires: { $gt: Date.now() }
        });

        if (!booking) {
            return res.status(400).send(`
                <div style="font-family: sans-serif; text-align: center; padding: 50px;">
                    <h1 style="color: #ef4444;">Invalid or Expired Link</h1>
                    <p>This approval link is no longer valid or has expired.</p>
                    <a href="${process.env.CLIENT_URL}" style="color: #4f46e5;">Go to Website</a>
                </div>
            `);
        }

        if (booking.status !== 'pending') {
            return res.status(400).send(`
                <div style="font-family: sans-serif; text-align: center; padding: 50px;">
                    <h1 style="color: #6366f1;">Action Already Taken</h1>
                    <p>This booking is already <strong>${booking.status}</strong>.</p>
                    <a href="${process.env.CLIENT_URL}" style="color: #4f46e5;">Go to Website</a>
                </div>
            `);
        }

        booking.status = status === 'confirmed' ? 'confirmed' : 'rejected';
        // Clear token after use
        booking.approvalToken = undefined;
        booking.tokenExpires = undefined;
        await booking.save();

        res.send(`
            <div style="font-family: sans-serif; text-align: center; padding: 50px;">
                <h1 style="color: #10b981;">Success!</h1>
                <p>Booking has been <strong>${booking.status}</strong> successfully.</p>
                <p>Redirecting you to the dashboard...</p>
                <script>
                    setTimeout(() => {
                        window.location.href = "${process.env.CLIENT_URL}/dashboard";
                    }, 3000);
                </script>
            </div>
        `);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createBooking, getMyBookings, getVendorBookings, getBooking, updateBookingStatus, actionFromEmail };
