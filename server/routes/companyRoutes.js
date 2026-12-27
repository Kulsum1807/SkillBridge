import express from 'express';
import {
    createCompany,
    updateCompany,
    getMyCompany,
    getCompanyById,
    getAllCompanies,
    getRecruiterDashboard,
    updateApplicationStatus,
    getJobApplicants,
} from '../controllers/companyController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public
router.get('/', getAllCompanies);
router.get('/:id', getCompanyById);

// Recruiter only
router.post('/', protect, authorize('recruiter'), createCompany);
router.put('/', protect, authorize('recruiter'), updateCompany);
router.get('/my/company', protect, authorize('recruiter'), getMyCompany);
router.get('/my/dashboard', protect, authorize('recruiter', 'admin'), getRecruiterDashboard);
router.get('/my/applicants/:jobId', protect, authorize('recruiter', 'admin'), getJobApplicants);
router.put('/application/:jobId/:applicantId', protect, authorize('recruiter', 'admin'), updateApplicationStatus);

export default router;