const { GoogleGenerativeAI } = require('@google/generative-ai');
const Room = require('../models/Room');
const Booking = require('../models/Booking');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

// @desc   Get AI smart pricing suggestion for a room
// @route  POST /api/ai/price
const getSmartPricing = async (req, res) => {
    try {
        const { roomId } = req.body;
        const room = await Room.findById(roomId);
        if (!room) return res.status(404).json({ message: 'Room not found' });

        const recentBookings = await Booking.countDocuments({
            roomId,
            createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
        });

        const prompt = `You are a real estate and rental pricing expert. Analyze this rental room/property and suggest an optimal daily rent price.

Room Details:
- Title: ${room.title}
- Property Type: ${room.propertyType}
- Current Price: ₹${room.rentPrice}/day
- Capacity: ${room.roomCapacity} guests
- Amenities: ${room.amenities.join(', ')}
- Rating: ${room.rating}/5 (${room.totalReviews} reviews)
- Bookings in last 30 days: ${recentBookings}
- City: ${room.location.city || 'Unknown'}

Provide a JSON response with:
{
  "suggestedPrice": <number>,
  "minPrice": <number>,
  "maxPrice": <number>,
  "reasoning": "<brief explanation>",
  "demandLevel": "low|medium|high"
}`;

        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        const pricing = jsonMatch ? JSON.parse(jsonMatch[0]) : { suggestedPrice: room.rentPrice, reasoning: 'AI analysis unavailable' };

        res.json({ success: true, data: pricing });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc   Get AI room recommendations for a user
// @route  GET /api/ai/recommendations
const getRecommendations = async (req, res) => {
    try {
        const userBookings = await Booking.find({ userId: req.user._id })
            .populate('roomId', 'propertyType title amenities rentPrice')
            .limit(10)
            .sort({ createdAt: -1 });

        const availableRooms = await Room.find({ availabilityStatus: true }).limit(20);

        const bookingHistory = userBookings.map((b) => ({
            type: b.roomId?.propertyType,
            title: b.roomId?.title,
            price: b.roomId?.rentPrice,
        }));

        const prompt = `You are a room recommendation AI. Based on a user's booking history, recommend rooms/properties from the available list.

User's Booking History:
${JSON.stringify(bookingHistory, null, 2)}

Available Rooms (IDs and details):
${availableRooms.map((v) => `ID: ${v._id}, ${v.propertyType} - ${v.title}, ₹${v.rentPrice}/day, Amenities: ${v.amenities.join(', ')}`).join('\n')}

Return a JSON array of up to 5 room IDs that best match the user's preferences:
{ "recommendedIds": ["id1", "id2", ...], "reason": "<brief explanation>" }`;

        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : { recommendedIds: [] };

        const recommended = await Room.find({
            _id: { $in: parsed.recommendedIds },
            availabilityStatus: true,
        }).populate('vendorId', 'name businessName');

        res.json({ success: true, data: recommended, reason: parsed.reason });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc   Analyze review sentiment for properties
// @route  POST /api/ai/sentiment
const analyzeSentiment = async (req, res) => {
    try {
        const { comment, rating } = req.body;

        const prompt = `Analyze the sentiment of this room rental review.

Review: "${comment}"
Star Rating: ${rating}/5

Return JSON:
{ "label": "positive|neutral|negative", "score": <0.0-1.0 confidence>, "summary": "<one sentence summary>" }`;

        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        const sentiment = jsonMatch ? JSON.parse(jsonMatch[0]) : { label: 'neutral', score: 0.5 };

        res.json({ success: true, data: sentiment });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc   AI Chatbot for room rental support
// @route  POST /api/ai/chat
const aiChat = async (req, res) => {
    try {
        const { message, history } = req.body;

        const systemContext = `You are a helpful assistant for StayEase, a room rental platform. 
You help users with: finding rooms, PGs, hostels, apartments, understanding pricing, booking assistance, and property owner support.
Keep responses concise and friendly. If asked about specific bookings, ask for booking ID.`;

        const chatHistory = (history || []).map((h) => ({
            role: h.role,
            parts: [{ text: h.content }],
        }));

        const chat = model.startChat({
            history: [{ role: 'user', parts: [{ text: systemContext }] }, { role: 'model', parts: [{ text: 'Greetings! I am StayEase AI, how can I help you find your next home today?' }] }, ...chatHistory],
        });

        const result = await chat.sendMessage(message);
        res.json({ success: true, reply: result.response.text() });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getSmartPricing, getRecommendations, analyzeSentiment, aiChat };
