import express from 'express';
import {
    getProfile,
    updateProfile,
    uploadResume,
    uploadProfilePicture,
} from '../controllers/userController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import {
    uploadResume as resumeUpload,
    uploadProfilePic as profilePicUpload,
} from '../config/cloudinary.js';

const router = express.Router();

// All routes require login
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);

// File uploads
router.post(
    '/resume',
    protect,
    authorize('jobseeker'),
    resumeUpload.single('resume'),  // 'resume' = form field name
    uploadResume
);

router.post(
    '/profile-pic',
    protect,
    profilePicUpload.single('profilePic'),
    uploadProfilePicture
);

export default router;