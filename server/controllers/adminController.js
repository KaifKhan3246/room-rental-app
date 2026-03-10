const User = require('../models/User');
const Room = require('../models/Room');
const Booking = require('../models/Booking');

// @desc   Get platform analytics
// @route  GET /api/admin/analytics
const getAnalytics = async (req, res) => {
    try {
        const [totalUsers, totalVendors, totalRooms, totalBookings, revenueData] = await Promise.all([
            User.countDocuments({ role: 'user' }),
            User.countDocuments({ role: 'vendor' }),
            Room.countDocuments({ isActive: true }),
            Booking.countDocuments(),
            Booking.aggregate([
                { $match: { 'paymentInfo.paymentStatus': 'paid' } },
                { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } },
            ]),
        ]);

        const recentBookings = await Booking.find()
            .populate('userId', 'name email')
            .populate('roomId', 'title propertyType')
            .sort({ createdAt: -1 })
            .limit(10);

        const topRooms = await Booking.aggregate([
            { $group: { _id: '$roomId', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 5 },
            { $lookup: { from: 'rooms', localField: '_id', foreignField: '_id', as: 'room' } },
            { $unwind: '$room' },
        ]);

        res.json({
            success: true,
            data: {
                totalUsers,
                totalVendors,
                totalRooms,
                totalBookings,
                totalRevenue: revenueData[0]?.totalRevenue || 0,
                recentBookings,
                topRooms,
            },
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc   Get all users
// @route  GET /api/admin/users
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({ role: 'user' }).select('-password').sort({ createdAt: -1 });
        res.json({ success: true, data: users });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc   Get all vendors
// @route  GET /api/admin/vendors
const getAllVendors = async (req, res) => {
    try {
        const vendors = await User.find({ role: 'vendor' }).select('-password').sort({ createdAt: -1 });
        res.json({ success: true, data: vendors });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc   Approve/reject vendor
// @route  PUT /api/admin/vendors/:id/approve
const approveVendor = async (req, res) => {
    try {
        const { isApproved } = req.body;
        const vendor = await User.findOneAndUpdate(
            { _id: req.params.id, role: 'vendor' },
            { isApproved },
            { new: true }
        ).select('-password');
        if (!vendor) return res.status(404).json({ message: 'Vendor not found' });
        res.json({ success: true, data: vendor, message: isApproved ? 'Vendor approved' : 'Vendor rejected' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc   Toggle user active status (block / unblock)
// @route  PUT /api/admin/users/:id/toggle
const toggleUserStatus = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        user.isActive = !user.isActive;
        await user.save();
        res.json({ success: true, data: { isActive: user.isActive } });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc   Get all bookings (admin view)
// @route  GET /api/admin/bookings
const getAllBookings = async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate('userId', 'name email')
            .populate('roomId', 'title propertyType')
            .populate('vendorId', 'name businessName')
            .sort({ createdAt: -1 });
        res.json({ success: true, data: bookings });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc   Admin: add a room directly
// @route  POST /api/admin/rooms
const addRoom = async (req, res) => {
    try {
        const { vendorId, ...rest } = req.body;
        const room = await Room.create({ ...rest, vendorId: vendorId || req.user._id });
        res.status(201).json({ success: true, data: room });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc   Admin: delete a room
// @route  DELETE /api/admin/rooms/:id
const deleteRoom = async (req, res) => {
    try {
        await Room.findByIdAndUpdate(req.params.id, { isActive: false });
        res.json({ success: true, message: 'Room deactivated' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getAnalytics, getAllUsers, getAllVendors, approveVendor, toggleUserStatus, getAllBookings, addRoom, deleteRoom };
