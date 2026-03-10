const Room = require('../models/Room');
const User = require('../models/User');

// @desc   Get all rooms with filters
// @route  GET /api/rooms
const getRooms = async (req, res) => {
    try {
        const { propertyType, minPrice, maxPrice, city, availability, amenities, search } = req.query;
        let query = { isActive: true };

        if (propertyType) query.propertyType = propertyType;
        if (availability !== undefined) query.availabilityStatus = availability === 'true';
        if (city) query['location.city'] = new RegExp(city, 'i');
        if (search) query.title = new RegExp(search, 'i');
        if (minPrice || maxPrice) {
            query.rentPrice = {};
            if (minPrice) query.rentPrice.$gte = Number(minPrice);
            if (maxPrice) query.rentPrice.$lte = Number(maxPrice);
        }
        if (amenities) {
            const amenityList = amenities.split(',').map(a => a.trim()).filter(Boolean);
            if (amenityList.length > 0) query.amenities = { $all: amenityList };
        }

        const rooms = await Room.find(query)
            .populate('vendorId', 'name businessName')
            .sort({ createdAt: -1 });

        res.json({ success: true, count: rooms.length, data: rooms });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc   Get single room
// @route  GET /api/rooms/:id
const getRoom = async (req, res) => {
    try {
        const room = await Room.findById(req.params.id)
            .populate('vendorId', 'name businessName phone email');
        if (!room) return res.status(404).json({ message: 'Room not found' });
        res.json({ success: true, data: room });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc   Create room (vendor only)
// @route  POST /api/rooms
const createRoom = async (req, res) => {
    try {
        const room = await Room.create({ ...req.body, vendorId: req.user._id });
        await User.findByIdAndUpdate(req.user._id, { $push: { rooms: room._id } });
        res.status(201).json({ success: true, data: room });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc   Update room (vendor only — own rooms)
// @route  PUT /api/rooms/:id
const updateRoom = async (req, res) => {
    try {
        const room = await Room.findOne({ _id: req.params.id, vendorId: req.user._id });
        if (!room) return res.status(404).json({ message: 'Room not found or unauthorized' });
        const updated = await Room.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        res.json({ success: true, data: updated });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc   Delete room (vendor only — own rooms)
// @route  DELETE /api/rooms/:id
const deleteRoom = async (req, res) => {
    try {
        const room = await Room.findOne({ _id: req.params.id, vendorId: req.user._id });
        if (!room) return res.status(404).json({ message: 'Room not found or unauthorized' });
        await Room.findByIdAndUpdate(req.params.id, { isActive: false });
        await User.findByIdAndUpdate(req.user._id, { $pull: { rooms: req.params.id } });
        res.json({ success: true, message: 'Room removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc   Get vendor's own rooms
// @route  GET /api/rooms/vendor/my
const getMyRooms = async (req, res) => {
    try {
        const rooms = await Room.find({ vendorId: req.user._id, isActive: true });
        res.json({ success: true, count: rooms.length, data: rooms });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getRooms, getRoom, createRoom, updateRoom, deleteRoom, getMyRooms };
