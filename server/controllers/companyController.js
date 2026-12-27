import Company from '../models/Company.js';
import User from '../models/User.js';
import Job from '../models/Job.js';

// ──────────────────────────────────────────
// 🏢 CREATE COMPANY
// ──────────────────────────────────────────
export const createCompany = async (req, res) => {
    try {
        const { name, description, location, website } = req.body;

        if (!name) return res.status(400).json({ message: 'Company name is required' });

        // Check if company already exists for this recruiter
        const existing = await Company.findOne({ owner: req.user.id });
        if (existing) {
            return res.status(400).json({ message: 'You already have a company profile' });
        }

        const company = await Company.create({
            name,
            description,
            location,
            website,
            owner: req.user.id,
        });

        // Link company to recruiter's profile
        await User.findByIdAndUpdate(req.user.id, { companyId: company._id });

        res.status(201).json({ success: true, company });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ──────────────────────────────────────────
// ✏️ UPDATE COMPANY
// ──────────────────────────────────────────
export const updateCompany = async (req, res) => {
    try {
        const company = await Company.findOne({ owner: req.user.id });
        if (!company) return res.status(404).json({ message: 'Company not found' });

        const updated = await Company.findByIdAndUpdate(
            company._id,
            req.body,
            { new: true }
        );

        res.status(200).json({ success: true, company: updated });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ──────────────────────────────────────────
// 👁️ GET MY COMPANY
// ──────────────────────────────────────────
export const getMyCompany = async (req, res) => {
    try {
        const company = await Company.findOne({ owner: req.user.id });
        if (!company) return res.status(404).json({ message: 'No company found' });
        res.status(200).json({ success: true, company });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ──────────────────────────────────────────
// 🔍 GET COMPANY BY ID
// ──────────────────────────────────────────
export const getCompanyById = async (req, res) => {
    try {
        const company = await Company.findById(req.params.id)
            .populate('owner', 'name email');
        if (!company) return res.status(404).json({ message: 'Company not found' });
        res.status(200).json({ success: true, company });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ──────────────────────────────────────────
// 📋 GET ALL COMPANIES
// ──────────────────────────────────────────
export const getAllCompanies = async (req, res) => {
    try {
        const companies = await Company.find().sort({ createdAt: -1 });
        res.status(200).json({ success: true, companies });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ──────────────────────────────────────────
// 📊 GET RECRUITER DASHBOARD DATA
// ──────────────────────────────────────────
export const getRecruiterDashboard = async (req, res) => {
    try {
        // Get all jobs posted by this recruiter
        const jobs = await Job.find({ postedBy: req.user.id })
            .sort({ createdAt: -1 });

        // Calculate stats
        const totalJobs = jobs.length;
        const activeJobs = jobs.filter(j => j.isActive).length;
        const totalApplications = jobs.reduce((sum, job) => sum + job.applications.length, 0);

        // Get recent applications across all jobs
        const recentApplications = [];
        for (const job of jobs.slice(0, 5)) {
            const jobWithApplicants = await Job.findById(job._id)
                .populate('applications.applicant', 'name email skills experience');

            jobWithApplicants.applications.slice(-3).forEach(app => {
                recentApplications.push({
                    jobTitle: job.title,
                    jobId: job._id,
                    applicant: app.applicant,
                    status: app.status,
                    appliedAt: app.appliedAt,
                });
            });
        }

        res.status(200).json({
            success: true,
            stats: { totalJobs, activeJobs, totalApplications },
            jobs,
            recentApplications: recentApplications.slice(0, 10),
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ──────────────────────────────────────────
// 🔄 UPDATE APPLICATION STATUS
// ──────────────────────────────────────────
export const updateApplicationStatus = async (req, res) => {
    try {
        const { jobId, applicantId } = req.params;
        const { status } = req.body;

        const job = await Job.findById(jobId);
        if (!job) return res.status(404).json({ message: 'Job not found' });

        // Make sure this recruiter owns the job
        if (job.postedBy.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        // Find and update the application
        const application = job.applications.find(
            app => app.applicant.toString() === applicantId
        );

        if (!application) {
            return res.status(404).json({ message: 'Application not found' });
        }

        application.status = status;
        await job.save();

        res.status(200).json({ success: true, message: 'Application status updated' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ──────────────────────────────────────────
// 👥 GET JOB APPLICANTS
// ──────────────────────────────────────────
export const getJobApplicants = async (req, res) => {
    try {
        const job = await Job.findById(req.params.jobId)
            .populate('applications.applicant', 'name email skills experience education bio profilePic resumeUrl');

        if (!job) return res.status(404).json({ message: 'Job not found' });

        if (job.postedBy.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        res.status(200).json({ success: true, applications: job.applications, job });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};