import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,        // removes extra spaces automatically
        },
        email: {
            type: String,
            required: true,
            unique: true,      // no two users can have same email
            lowercase: true,   // always stores email in lowercase
            trim: true,
        },
        password: {
            type: String,
            required: true,
            minlength: 6,
        },
        role: {
            type: String,
            enum: ['jobseeker', 'recruiter', 'company', 'admin'],
            default: 'jobseeker',  // if no role given, assume jobseeker
        },

        // ── Job Seeker specific fields ──
        skills: [String],          // array of skills e.g. ['React', 'Node.js']
        resumeUrl: {
            type: String,
            default: '',
        },
        experience: {
            type: Number,
            default: 0,            // years of experience
        },
        education: {
            type: String,
            default: '',
        },

        // ── Recruiter specific fields ──
        companyId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Company',        // links to Company model
            default: null,
        },

        // ── Profile fields (all roles) ──
        profilePic: {
            type: String,
            default: '',
        },
        bio: {
            type: String,
            default: '',
        },
        location: {
            type: String,
            default: '',
        },
        isVerified: {
            type: Boolean,
            default: false,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,  // automatically adds createdAt and updatedAt fields
    }
);

const User = mongoose.model('User', userSchema);

export default User;