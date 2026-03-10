const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Booking = require('../models/Booking');
const User = require('../models/User');

// @desc   Create Stripe payment intent
// @route  POST /api/payments/create-intent
const createPaymentIntent = async (req, res) => {
    try {
        const { bookingId } = req.body;
        const booking = await Booking.findById(bookingId);
        if (!booking) return res.status(404).json({ message: 'Booking not found' });

        // Create a PaymentIntent with the booking amount
        const paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(booking.totalAmount * 100), // Stripe uses cents
            currency: 'usd',
            metadata: { bookingId: bookingId.toString(), userId: booking.userId.toString() },
        });

        res.json({ success: true, clientSecret: paymentIntent.client_secret });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc   Confirm payment and update booking
// @route  POST /api/payments/confirm
const confirmPayment = async (req, res) => {
    try {
        const { bookingId, paymentIntentId } = req.body;

        // Verify payment with Stripe
        const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
        if (paymentIntent.status !== 'succeeded') {
            return res.status(400).json({ message: 'Payment not successful' });
        }

        // Update booking payment info
        const booking = await Booking.findByIdAndUpdate(
            bookingId,
            {
                status: 'confirmed',
                'paymentInfo.stripePaymentIntentId': paymentIntentId,
                'paymentInfo.paymentStatus': 'paid',
                'paymentInfo.paidAt': new Date(),
            },
            { new: true }
        );

        // Update vendor revenue (Vendor is now consolidated into User model)
        await User.findByIdAndUpdate(booking.vendorId, { $inc: { totalRevenue: booking.totalAmount } });

        res.json({ success: true, data: booking });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc   Process refund
// @route  POST /api/payments/refund
const processRefund = async (req, res) => {
    try {
        const { bookingId } = req.body;
        const booking = await Booking.findById(bookingId);
        if (!booking) return res.status(404).json({ message: 'Booking not found' });
        if (booking.paymentInfo.paymentStatus !== 'paid') {
            return res.status(400).json({ message: 'No payment to refund' });
        }

        const refund = await stripe.refunds.create({
            payment_intent: booking.paymentInfo.stripePaymentIntentId,
        });

        await Booking.findByIdAndUpdate(bookingId, {
            status: 'cancelled',
            'paymentInfo.paymentStatus': 'refunded',
        });

        res.json({ success: true, refundId: refund.id });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createPaymentIntent, confirmPayment, processRefund };
