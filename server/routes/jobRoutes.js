import express from 'express';
import {
    getAllJobs,
    getJobById,
    createJob,
    updateJob,
    deleteJob,
    applyForJob,
    toggleSaveJob,
    getMyPostedJobs,
    getMyAppliedJobs,
    getMySavedJobs,
} from '../controllers/jobController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// ── Public routes ──
router.get('/', getAllJobs);

// ── Jobseeker routes ──
router.get('/my/saved', protect, authorize('jobseeker'), getMySavedJobs);
router.get('/my/applied', protect, authorize('jobseeker'), getMyAppliedJobs);
router.post('/:id/apply', protect, authorize('jobseeker'), applyForJob);
router.post('/:id/save', protect, authorize('jobseeker'), toggleSaveJob);

// ── Recruiter routes ──
router.get('/my/posted', protect, authorize('recruiter', 'admin'), getMyPostedJobs);
router.post('/', protect, authorize('recruiter', 'admin'), createJob);
router.put('/:id', protect, authorize('recruiter', 'admin'), updateJob);
router.delete('/:id', protect, authorize('recruiter', 'admin'), deleteJob);

// ── Public /:id last ──
router.get('/:id', getJobById);

export default router;