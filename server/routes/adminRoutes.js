import express from 'express';
import {
    getDashboardStats,
    getAllUsers,
    updateUser,
    deleteUser,
    adminGetAllJobs,
    toggleJobStatus,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// All admin routes require login + admin role
router.use(protect, authorize('admin'));

router.get('/stats', getDashboardStats);
router.get('/users', getAllUsers);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.get('/jobs', adminGetAllJobs);
router.put('/jobs/:id/toggle', toggleJobStatus);

export default router;