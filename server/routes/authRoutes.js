import express from 'express';
import {
    register,
    login,
    logout,
    getMe
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes — no login needed
router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);

// Protected route — must be logged in
router.get('/me', protect, getMe);

export default router;