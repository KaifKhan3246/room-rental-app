const asyncHandler = require('express-async-handler');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });
};

// @desc   Register a new user
// @route  POST /api/auth/user/register
const registerUser = asyncHandler(async (req, res) => {
    const { name, email, password, phone } = req.body;
    const exists = await User.findOne({ email });
    if (exists) { res.status(400); throw new Error('User already exists'); }
    const user = await User.create({ name, email, password, phone, role: 'user' });
    res.status(201).json({
        _id: user._id, name: user.name, email: user.email,
        role: user.role, token: generateToken(user._id, user.role),
    });
});

// @desc   Login user
// @route  POST /api/auth/user/login
const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email, role: 'user' });
    if (!user || !(await user.matchPassword(password))) { res.status(401); throw new Error('Invalid email or password'); }
    if (!user.isActive) { res.status(403); throw new Error('Account deactivated'); }
    res.json({
        _id: user._id, name: user.name, email: user.email,
        role: user.role, token: generateToken(user._id, user.role),
    });
});

// @desc   Register vendor
// @route  POST /api/auth/vendor/register
const registerVendor = asyncHandler(async (req, res) => {
    const { name, email, password, phone, businessName, address } = req.body;
    const exists = await User.findOne({ email });
    if (exists) { res.status(400); throw new Error('Email already registered'); }
    const vendor = await User.create({ name, email, password, phone, businessName, address, role: 'vendor', isApproved: false });
    res.status(201).json({
        _id: vendor._id, name: vendor.name, email: vendor.email,
        role: vendor.role, isApproved: vendor.isApproved,
        message: 'Registration successful! Awaiting admin approval.',
    });
});

// @desc   Login vendor
// @route  POST /api/auth/vendor/login
const loginVendor = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const vendor = await User.findOne({ email, role: 'vendor' });
    if (!vendor || !(await vendor.matchPassword(password))) { res.status(401); throw new Error('Invalid email or password'); }
    if (!vendor.isActive) { res.status(403); throw new Error('Account deactivated'); }
    if (!vendor.isApproved) { res.status(403); throw new Error('Account not approved yet. Please wait for admin approval.'); }
    res.json({
        _id: vendor._id, name: vendor.name, email: vendor.email, role: vendor.role,
        isApproved: vendor.isApproved, businessName: vendor.businessName,
        token: generateToken(vendor._id, vendor.role),
    });
});

// @desc   Login admin
// @route  POST /api/auth/admin/login
const loginAdmin = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const admin = await User.findOne({ email, role: 'admin' });
    if (!admin || !(await admin.matchPassword(password))) { res.status(401); throw new Error('Invalid credentials'); }
    if (!admin.isActive) { res.status(403); throw new Error('Account deactivated'); }
    res.json({
        _id: admin._id, name: admin.name, email: admin.email,
        role: admin.role, token: generateToken(admin._id, admin.role),
    });
});

// @desc   Get current user profile
// @route  GET /api/auth/me
const getMe = asyncHandler(async (req, res) => { res.json(req.user); });

module.exports = { registerUser, loginUser, registerVendor, loginVendor, loginAdmin, getMe };