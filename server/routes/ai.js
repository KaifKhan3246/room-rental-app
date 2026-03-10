const express = require('express');
const router = express.Router();
const { getSmartPricing, getRecommendations, analyzeSentiment, aiChat } = require('../controllers/aiController');
const { protect, vendorOnly } = require('../middleware/auth');

router.post('/price', vendorOnly, getSmartPricing);
router.get('/recommendations', protect, getRecommendations);
router.post('/sentiment', protect, analyzeSentiment);
router.post('/chat', aiChat); // Public chatbot

module.exports = router;
