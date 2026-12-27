import User from '../models/User.js';
import { cloudinary } from '../config/cloudinary.js';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');
import fetch from 'node-fetch';

// ──────────────────────────────────────────
// 👤 GET USER PROFILE
// ──────────────────────────────────────────
export const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.status(200).json({ success: true, user });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ──────────────────────────────────────────
// ✏️ UPDATE PROFILE
// ──────────────────────────────────────────
export const updateProfile = async (req, res) => {
    try {
        const { name, bio, location, skills, experience, education } = req.body;

        // Parse skills if sent as string
        let parsedSkills = skills;
        if (typeof skills === 'string') {
            parsedSkills = skills.split(',').map((s) => s.trim()).filter(Boolean);
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.user.id,
            { name, bio, location, skills: parsedSkills, experience, education },
            { new: true }
        ).select('-password');

        res.status(200).json({ success: true, user: updatedUser });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ──────────────────────────────────────────
// 📄 UPLOAD RESUME
// ──────────────────────────────────────────
export const uploadResume = async (req, res) => {
    try {
        // req.file is set by multer after upload
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

    
        const resumeUrl = req.file.path;
        let extractedText = '';
        let extractedSkills = [];

        try {
            const response = await fetch(resumeUrl);
            const buffer = await response.arrayBuffer();
            const pdfData = await pdfParse(Buffer.from(buffer));
            extractedText = pdfData.text;

            // ── Auto extract common skills from resume text ──
            const commonSkills = [
                'JavaScript', 'TypeScript', 'React', 'Node.js', 'Express',
                'MongoDB', 'SQL', 'Python', 'Java', 'C++', 'HTML', 'CSS',
                'Tailwind', 'Next.js', 'Vue', 'Angular', 'Git', 'Docker',
                'AWS', 'Firebase', 'GraphQL', 'REST', 'Redux', 'Flutter',
                'React Native', 'Figma', 'Postman', 'Linux', 'MySQL',
                'PostgreSQL', 'Redis', 'Kubernetes', 'CI/CD', 'Agile',
            ];

            extractedSkills = commonSkills.filter((skill) =>
                extractedText.toLowerCase().includes(skill.toLowerCase())
            );

        } catch (parseError) {
            console.log('PDF parsing error (non-critical):', parseError.message);
            // Don't fail the whole request if parsing fails
        }

        // ── Update user in DB ──
        const updateData = { resumeUrl };
        if (extractedSkills.length > 0) {
            updateData.skills = extractedSkills;
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            updateData,
            { new: true }
        ).select('-password');

        res.status(200).json({
            success: true,
            message: 'Resume uploaded successfully',
            resumeUrl,
            extractedSkills,
            user,
        });

    } catch (error) {
        console.error('Upload resume error:', error);
        res.status(500).json({ message: error.message });
    }
};

// ──────────────────────────────────────────
// 🖼️ UPLOAD PROFILE PICTURE
// ──────────────────────────────────────────
export const uploadProfilePicture = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const profilePic = req.file.path;

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { profilePic },
            { new: true }
        ).select('-password');

        res.status(200).json({
            success: true,
            message: 'Profile picture updated',
            profilePic,
            user,
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};