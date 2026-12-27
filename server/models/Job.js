import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            required: true,
        },
        requirements: {
            type: String,
            required: true,
        },

        // ── Category (for Browse by Category on homepage) ──
        category: {
            type: String,
            enum: [
                'Technology',
                'Finance',
                'Design',
                'Marketing',
                'Healthcare',
                'Legal',
                'Engineering',
                'Education',
                'Other',
            ],
            default: 'Technology',
        },

        // ── Skills required for this job ──
        skillsRequired: [String],

        // ── Job details ──
        jobType: {
            type: String,
            enum: ['full-time', 'part-time', 'internship', 'contract', 'freelance'],
            default: 'full-time',
        },
        workMode: {
            type: String,
            enum: ['remote', 'onsite', 'hybrid'],
            default: 'onsite',
        },
        location: {
            type: String,
            default: '',
        },
        salary: {
            min: { type: Number, default: 0 },
            max: { type: Number, default: 0 },
            currency: { type: String, default: 'INR' },
        },
        experience: {
            min: { type: Number, default: 0 },
            max: { type: Number, default: 5 },
        },

        // ── Relations ──
        postedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        company: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Company',
            default: null,
        },

        // ── Applications ──
        applications: [
            {
                applicant: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'User',
                },
                status: {
                    type: String,
                    enum: ['applied', 'shortlisted', 'rejected', 'hired'],
                    default: 'applied',
                },
                appliedAt: {
                    type: Date,
                    default: Date.now,
                },
                matchScore: {
                    type: Number,
                    default: null,
                },
            },
        ],

        // ── Bookmarks ──
        savedBy: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
            },
        ],

        // ── Status ──
        isActive: {
            type: Boolean,
            default: true,
        },
        deadline: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

const Job = mongoose.model('Job', jobSchema);

export default Job;
