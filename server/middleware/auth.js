const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * protect - verifies JWT and attaches req.user (works for user, vendor, admin)
 */
const protect = async (req, res, next) => {
    try {
        let token;
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }
        if (!token) return res.status(401).json({ message: 'Not authorized, no token' });

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = await User.findById(decoded.id).select('-password');
        if (!req.user) return res.status(401).json({ message: 'User not found' });
        next();
    } catch (error) {
        res.status(401).json({ message: 'Not authorized, token failed' });
    }
};

/**
 * authorize(...roles) - restricts access to specific roles
 */
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ message: `Role '${req.user.role}' is not authorized` });
        }
        next();
    };
};

/**
 * vendorOnly - shorthand: only approved vendors
 */
const vendorOnly = async (req, res, next) => {
    try {
        let token;
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }
        if (!token) return res.status(401).json({ message: 'Not authorized, no token' });

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded.role !== 'vendor') return res.status(403).json({ message: 'Vendor access required' });

        const vendor = await User.findById(decoded.id).select('-password');
        if (!vendor) return res.status(401).json({ message: 'Vendor not found' });
        if (!vendor.isApproved) return res.status(403).json({ message: 'Vendor account not yet approved by admin' });

        req.user = vendor;
        next();
    } catch (error) {
        res.status(401).json({ message: 'Not authorized, token failed' });
    }
};

/**
 * adminOnly
 */
const adminOnly = (req, res, next) => {
    if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
    }
    next();
};

module.exports = { protect, authorize, vendorOnly, adminOnly };