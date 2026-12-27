import Job from '../models/Job.js';

// ──────────────────────────────────────────
// 📋 GET ALL JOBS (with search + filter)
// ──────────────────────────────────────────
export const getAllJobs = async (req, res) => {
    try {
        const {
            search,
            jobType,
            workMode,
            location,
            minSalary,
            maxSalary,
            skills,
            category,
            sort,
            page = 1,
            limit = 10,
        } = req.query;

        const filter = { isActive: true };

        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { skillsRequired: { $regex: search, $options: 'i' } },
            ];
        }

        if (jobType) filter.jobType = jobType;
        if (workMode) filter.workMode = workMode;

        if (location) {
            filter.location = { $regex: location, $options: 'i' };
        }

        // ── category filter ──────────────────────────────────
        if (category) {
            filter.category = { $regex: category, $options: 'i' };
        }

        if (minSalary) filter['salary.min'] = { $gte: Number(minSalary) };
        if (maxSalary) filter['salary.max'] = { $lte: Number(maxSalary) };

        if (skills) {
            const skillsArray = skills.split(',').map((s) => s.trim());
            filter.skillsRequired = { $in: skillsArray };
        }

        // ── sort ─────────────────────────────────────────────
        let sortOption = { createdAt: -1 }; // default: newest
        if (sort === 'oldest') sortOption = { createdAt: 1 };
        if (sort === 'salary') sortOption = { 'salary.max': -1 };

        const skip = (Number(page) - 1) * Number(limit);

        const jobs = await Job.find(filter)
            .populate('postedBy', 'name email')
            .populate('company', 'name logo')
            .sort(sortOption)
            .skip(skip)
            .limit(Number(limit));

        const total = await Job.countDocuments(filter);

        res.status(200).json({
            success: true,
            jobs,
            pagination: {
                total,
                page: Number(page),
                pages: Math.ceil(total / Number(limit)),
            },
        });

    } catch (error) {
        console.error('Get all jobs error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// ──────────────────────────────────────────
// 🔍 GET SINGLE JOB
// ──────────────────────────────────────────
export const getJobById = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id)
            .populate('postedBy', 'name email')
            .populate('company', 'name logo location')
            .populate('applications.applicant', 'name email skills');

        if (!job) {
            return res.status(404).json({ message: 'Job not found' });
        }

        res.status(200).json({ success: true, job });

    } catch (error) {
        console.error('Get job error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// ──────────────────────────────────────────
// ➕ CREATE JOB (recruiter only)
// ──────────────────────────────────────────
export const createJob = async (req, res) => {
    try {
        const {
            title,
            description,
            requirements,
            skillsRequired,
            jobType,
            workMode,
            location,
            salary,
            experience,
            deadline,
            category,
        } = req.body;

        if (!title || !description || !requirements) {
            return res.status(400).json({ message: 'Title, description and requirements are required' });
        }

        const job = await Job.create({
            title,
            description,
            requirements,
            skillsRequired: skillsRequired || [],
            jobType,
            workMode,
            location,
            salary,
            experience,
            deadline,
            category: category || 'Technology',
            postedBy: req.user.id,
        });

        res.status(201).json({ success: true, message: 'Job created successfully', job });

    } catch (error) {
        console.error('Create job error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// ──────────────────────────────────────────
// ✏️ UPDATE JOB (recruiter only)
// ──────────────────────────────────────────
export const updateJob = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);

        if (!job) return res.status(404).json({ message: 'Job not found' });

        if (job.postedBy.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized to update this job' });
        }

        const updatedJob = await Job.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        res.status(200).json({ success: true, job: updatedJob });

    } catch (error) {
        console.error('Update job error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// ──────────────────────────────────────────
// 🗑️ DELETE JOB (recruiter or admin)
// ──────────────────────────────────────────
export const deleteJob = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);

        if (!job) return res.status(404).json({ message: 'Job not found' });

        if (job.postedBy.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to delete this job' });
        }

        await job.deleteOne();

        res.status(200).json({ success: true, message: 'Job deleted successfully' });

    } catch (error) {
        console.error('Delete job error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// ──────────────────────────────────────────
// 📨 APPLY FOR JOB (jobseeker only)
// ──────────────────────────────────────────
export const applyForJob = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);

        if (!job) return res.status(404).json({ message: 'Job not found' });
        if (!job.isActive) return res.status(400).json({ message: 'This job is no longer active' });

        const alreadyApplied = job.applications.find(
            (app) => app.applicant.toString() === req.user.id
        );

        if (alreadyApplied) {
            return res.status(400).json({ message: 'You have already applied for this job' });
        }

        job.applications.push({ applicant: req.user.id });
        await job.save();

        res.status(200).json({ success: true, message: 'Application submitted successfully' });

    } catch (error) {
        console.error('Apply job error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// ──────────────────────────────────────────
// 🔖 SAVE / UNSAVE JOB (toggle bookmark)
// ──────────────────────────────────────────
export const toggleSaveJob = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);

        if (!job) return res.status(404).json({ message: 'Job not found' });

        const isSaved = job.savedBy.includes(req.user.id);

        if (isSaved) {
            job.savedBy = job.savedBy.filter((id) => id.toString() !== req.user.id);
        } else {
            job.savedBy.push(req.user.id);
        }

        await job.save();

        res.status(200).json({
            success: true,
            message: isSaved ? 'Job removed from saved' : 'Job saved successfully',
            isSaved: !isSaved,
        });

    } catch (error) {
        console.error('Toggle save job error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// ──────────────────────────────────────────
// 📊 GET MY POSTED JOBS (recruiter)
// ──────────────────────────────────────────
export const getMyPostedJobs = async (req, res) => {
    try {
        const jobs = await Job.find({ postedBy: req.user.id })
            .populate('company', 'name logo')
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, jobs });

    } catch (error) {
        console.error('Get my jobs error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// ──────────────────────────────────────────
// 📁 GET MY APPLIED JOBS (jobseeker)
// ──────────────────────────────────────────
export const getMyAppliedJobs = async (req, res) => {
    try {
        const jobs = await Job.find({
            'applications.applicant': req.user.id,
        })
            .populate('company', 'name logo')
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, jobs });

    } catch (error) {
        console.error('Get applied jobs error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// ──────────────────────────────────────────
// 🔖 GET MY SAVED JOBS (jobseeker)
// ──────────────────────────────────────────
export const getMySavedJobs = async (req, res) => {
    try {
        const jobs = await Job.find({
            savedBy: req.user.id,
            isActive: true,
        })
            .populate('company', 'name logo location')
            .populate('postedBy', 'name email')
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, jobs });

    } catch (error) {
        console.error('Get saved jobs error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
