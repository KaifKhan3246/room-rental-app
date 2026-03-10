require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

connectDB();

const app = express();

/* ===== CORS (ONLY THIS, NOTHING ELSE) ===== */


app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174'],
  credentials: true
}));

/* ===== BODY PARSER ===== */

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* ===== ROUTES ===== */

app.get('/api/health', (req, res) =>
  res.json({ status: 'OK', message: 'StayEase API running 🏠' })
);

app.use('/api/auth', require('./routes/auth'));
app.use('/api/rooms', require('./routes/rooms'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/reviews', require('./routes/reviews'));
app.use('/api/admin', require('./routes/admin'));

/* ===== ERROR HANDLER ===== */

app.use(errorHandler);

const PORT = process.env.PORT || 5002;

app.listen(PORT, () => {
  console.log(`🏠 StayEase Server running on port ${PORT}`);
});