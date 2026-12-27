import express from 'express';
import {
    analyzeSkillGap,
    generateMockInterview,
    checkATS,
    rankApplicants,
} from '../controllers/aiController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Jobseeker routes
router.get('/skill-gap/:jobId', protect, authorize('jobseeker'), analyzeSkillGap);
router.get('/mock-interview/:jobId', protect, authorize('jobseeker'), generateMockInterview);
router.get('/ats-check/:jobId', protect, authorize('jobseeker'), checkATS);

// Recruiter routes
router.get('/rank-applicants/:jobId', protect, authorize('recruiter', 'admin'), rankApplicants);

export default router;