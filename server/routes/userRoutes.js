const express = require('express');
const router = express.Router();
const {
    registerUser,
    loginUser,
    getUserProfile,
    getUsers,
    syncFavorites,
} = require('../controllers/userController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/', registerUser);
router.get('/', protect, admin, getUsers);
router.post('/login', loginUser);
router.get('/profile', protect, getUserProfile);
router.put('/favorites', protect, syncFavorites);

module.exports = router;
