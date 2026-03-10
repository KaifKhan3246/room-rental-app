const express = require('express');
const router = express.Router();
const { getRooms, getRoom, createRoom, updateRoom, deleteRoom, getMyRooms } = require('../controllers/roomController');
const { protect, vendorOnly } = require('../middleware/auth');

router.get('/', getRooms);
router.get('/vendor/my', vendorOnly, getMyRooms);
router.get('/:id', getRoom);
router.post('/', vendorOnly, createRoom);
router.put('/:id', vendorOnly, updateRoom);
router.delete('/:id', vendorOnly, deleteRoom);

module.exports = router;
