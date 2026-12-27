import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import multer from 'multer';
import dotenv from 'dotenv';

dotenv.config(); // 👈 make sure env is loaded here too

// ── Configure Cloudinary ──
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ── Debug: confirm values are loaded ──
console.log('Cloudinary config:', {
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY ? '✅ loaded' : '❌ missing',
    api_secret: process.env.CLOUDINARY_API_SECRET ? '✅ loaded' : '❌ missing',
});

// ── Storage for Resumes ──
const resumeStorage = new CloudinaryStorage({
    cloudinary,
    params: {
        folder: 'skillbridge/resumes',
        allowed_formats: ['pdf'],
        resource_type: 'raw',
        format: 'pdf',
    },
});

// ── Storage for Profile Pictures ──
const profilePicStorage = new CloudinaryStorage({
    cloudinary,
    params: {
        folder: 'skillbridge/profiles',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
        resource_type: 'image',
        transformation: [{ width: 400, height: 400, crop: 'fill' }],
    },
});

// ── Multer Upload Instances ──
export const uploadResume = multer({
    storage: resumeStorage,
    limits: { fileSize: 5 * 1024 * 1024 },
});

export const uploadProfilePic = multer({
    storage: profilePicStorage,
    limits: { fileSize: 2 * 1024 * 1024 },
});

export { cloudinary };