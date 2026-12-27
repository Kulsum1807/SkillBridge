import User from '../models/User.js';
import Job from '../models/Job.js';
import Company from '../models/Company.js';

// ──────────────────────────────────────────
// 📊 DASHBOARD STATS
// ──────────────────────────────────────────
export const getDashboardStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalJobs = await Job.countDocuments();
        const totalCompanies = await Company.countDocuments();
        const activeJobs = await Job.countDocuments({ isActive: true });
        const jobSeekers = await User.countDocuments({ role: 'jobseeker' });
        const recruiters = await User.countDocuments({ role: 'recruiter' });

        const recentUsers = await User.find()
            .select('-password')
            .sort({ createdAt: -1 })
            .limit(5);

        const recentJobs = await Job.find()
            .populate('postedBy', 'name')
            .sort({ createdAt: -1 })
            .limit(5);

        res.status(200).json({
            success: true,
            stats: {
                totalUsers,
                totalJobs,
                totalCompanies,
                activeJobs,
                jobSeekers,
                recruiters,
            },
            recentUsers,
            recentJobs,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ──────────────────────────────────────────
// 👥 GET ALL USERS
// ──────────────────────────────────────────
export const getAllUsers = async (req, res) => {
    try {
        const { role, search, page = 1, limit = 10 } = req.query;
        const filter = {};

        if (role) filter.role = role;
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
            ];
        }

        const skip = (Number(page) - 1) * Number(limit);
        const users = await User.find(filter)
            .select('-password')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit));

        const total = await User.countDocuments(filter);

        res.status(200).json({
            success: true,
            users,
            pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) },
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ──────────────────────────────────────────
// 🔄 UPDATE USER STATUS / ROLE
// ──────────────────────────────────────────
export const updateUser = async (req, res) => {
    try {
        const { isActive, role } = req.body;
        const user = await User.findByIdAndUpdate(
            req.params.id,
            { isActive, role },
            { new: true }
        ).select('-password');

        if (!user) return res.status(404).json({ message: 'User not found' });

        res.status(200).json({ success: true, user });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ──────────────────────────────────────────
// 🗑️ DELETE USER
// ──────────────────────────────────────────
export const deleteUser = async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.status(200).json({ success: true, message: 'User deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ──────────────────────────────────────────
// 💼 GET ALL JOBS (admin view)
// ──────────────────────────────────────────
export const adminGetAllJobs = async (req, res) => {
    try {
        const { search, page = 1, limit = 10 } = req.query;
        const filter = {};

        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: 'i' } },
                { location: { $regex: search, $options: 'i' } },
            ];
        }

        const skip = (Number(page) - 1) * Number(limit);
        const jobs = await Job.find(filter)
            .populate('postedBy', 'name email')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit));

        const total = await Job.countDocuments(filter);

        res.status(200).json({
            success: true,
            jobs,
            pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) },
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ──────────────────────────────────────────
// 🔄 TOGGLE JOB STATUS
// ──────────────────────────────────────────
export const toggleJobStatus = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);
        if (!job) return res.status(404).json({ message: 'Job not found' });

        job.isActive = !job.isActive;
        await job.save();

        res.status(200).json({
            success: true,
            message: `Job ${job.isActive ? 'activated' : 'deactivated'}`,
            isActive: job.isActive,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};