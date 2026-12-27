import { useEffect, useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import useAuthStore from '../store/authStore';
import useUserStore from '../store/userStore';

const Profile = () => {
    const navigate = useNavigate();
    const { isAuthenticated } = useAuthStore();
    const { profile, isLoading, getProfile, updateProfile, uploadResume, uploadProfilePic } = useUserStore();

    const [message, setMessage] = useState(null);
    const [resumeUploading, setResumeUploading] = useState(false);
    const [picUploading, setPicUploading] = useState(false);
    const [extractedSkills, setExtractedSkills] = useState([]);
    const [dragOver, setDragOver] = useState(false);

    const resumeInputRef = useRef(null);
    const picInputRef = useRef(null);

    const { register, handleSubmit, reset, formState: { errors } } = useForm();

    useEffect(() => {
        if (!isAuthenticated) navigate('/login');
    }, [isAuthenticated]);

    useEffect(() => {
        getProfile();
    }, []);

    useEffect(() => {
        if (profile) {
            reset({
                name: profile.name || '',
                bio: profile.bio || '',
                location: profile.location || '',
                skills: profile.skills?.join(', ') || '',
                experience: profile.experience || 0,
                education: profile.education || '',
            });
        }
    }, [profile]);

    const onSubmit = async (data) => {
        const result = await updateProfile(data);
        if (result.success) {
            setMessage({ text: 'Profile updated successfully!', success: true });
        } else {
            setMessage({ text: 'Failed to update profile', success: false });
        }
        setTimeout(() => setMessage(null), 3000);
    };

    const handleResumeUpload = async (file) => {
        if (!file) return;
        if (file.type !== 'application/pdf') {
            setMessage({ text: 'Only PDF files are allowed!', success: false });
            return;
        }
        setResumeUploading(true);
        const result = await uploadResume(file);
        setResumeUploading(false);
        if (result.success) {
            setExtractedSkills(result.extractedSkills || []);
            setMessage({
                text: result.extractedSkills?.length > 0
                    ? 'Resume uploaded! Found ' + result.extractedSkills.length + ' skills automatically'
                    : 'Resume uploaded successfully!',
                success: true,
            });
        } else {
            setMessage({ text: 'Failed to upload resume', success: false });
        }
        setTimeout(() => setMessage(null), 5000);
    };

    const handlePicUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setPicUploading(true);
        const result = await uploadProfilePic(file);
        setPicUploading(false);
        if (result.success) {
            setMessage({ text: 'Profile picture updated!', success: true });
            setTimeout(() => setMessage(null), 3000);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files[0];
        handleResumeUpload(file);
    };

    if (isLoading && !profile) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4">
            <div className="max-w-4xl mx-auto">

                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-800">My Profile</h1>
                    <p className="text-gray-500 text-sm mt-1">Manage your profile and resume</p>
                </div>

                {message && (
                    <div className={`mb-6 px-4 py-3 rounded-lg text-sm font-medium ${message.success
                        ? 'bg-green-50 text-green-700 border border-green-200'
                        : 'bg-red-50 text-red-600 border border-red-200'
                        }`}>
                        {message.text}
                    </div>
                )}

                <div className="grid grid-cols-3 gap-6">

                    {/* Left Column */}
                    <div className="space-y-4">

                        {/* Profile Picture */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 text-center">
                            <div className="relative inline-block mb-3">
                                {profile?.profilePic ? (
                                    <img
                                        src={profile.profilePic}
                                        alt="Profile"
                                        className="w-24 h-24 rounded-full object-cover border-4 border-indigo-100"
                                    />
                                ) : (
                                    <div className="w-24 h-24 rounded-full bg-indigo-100 flex items-center justify-center text-3xl border-4 border-indigo-200">
                                        {profile?.name?.charAt(0) || '?'}
                                    </div>
                                )}
                            </div>
                            <p className="font-semibold text-gray-800">{profile?.name}</p>
                            <p className="text-xs text-indigo-600 capitalize mt-0.5">{profile?.role}</p>
                            <p className="text-xs text-gray-400 mt-1">{profile?.email}</p>
                            <input
                                type="file"
                                ref={picInputRef}
                                onChange={handlePicUpload}
                                accept="image/*"
                                className="hidden"
                            />
                            <button
                                onClick={() => picInputRef.current.click()}
                                disabled={picUploading}
                                className="mt-3 w-full text-sm border border-indigo-300 text-indigo-600 hover:bg-indigo-50 py-1.5 rounded-lg transition"
                            >
                                {picUploading ? 'Uploading...' : 'Change Photo'}
                            </button>
                        </div>

                        {/* Skills */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                            <h2 className="font-semibold text-gray-700 mb-3">Your Skills</h2>
                            {profile?.skills?.length > 0 ? (
                                <div className="flex flex-wrap gap-2">
                                    {profile.skills.map((skill) => (
                                        <span key={skill} className="text-xs bg-indigo-50 text-indigo-600 px-2 py-1 rounded-full">
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-xs text-gray-400">
                                    No skills yet. Upload resume or add manually.
                                </p>
                            )}
                        </div>

                        {/* Resume Upload */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                            <h2 className="font-semibold text-gray-700 mb-3">Resume</h2>

                            {profile?.resumeUrl && (
                                <div className="mb-3 p-3 bg-green-50 rounded-lg border border-green-200">
                                    <p className="text-xs text-green-700 font-medium mb-1">Resume uploaded</p>

                                    <a href={`https://docs.google.com/viewer?url=${encodeURIComponent(profile.resumeUrl)}&embedded=true`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-xs text-indigo-600 hover:underline"
                                    >
                                        View Resume
                                    </a>
                                </div>
                            )}

                            <div
                                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                                onDragLeave={() => setDragOver(false)}
                                onDrop={handleDrop}
                                onClick={() => resumeInputRef.current.click()}
                                className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition ${dragOver
                                    ? 'border-indigo-500 bg-indigo-50'
                                    : 'border-gray-200 hover:border-indigo-400 hover:bg-indigo-50'
                                    }`}
                            >
                                {resumeUploading ? (
                                    <div className="flex flex-col items-center gap-2">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                                        <p className="text-sm text-indigo-600">Uploading resume...</p>
                                    </div>
                                ) : (
                                    <div>
                                        <p className="text-3xl mb-2">📄</p>
                                        <p className="text-sm font-medium text-gray-600">Drag and drop your resume</p>
                                        <p className="text-xs text-gray-400 mt-1">or click to browse</p>
                                        <p className="text-xs text-gray-400 mt-1">PDF only, max 5MB</p>
                                    </div>
                                )}
                            </div>

                            <input
                                type="file"
                                ref={resumeInputRef}
                                onChange={(e) => handleResumeUpload(e.target.files[0])}
                                accept=".pdf"
                                className="hidden"
                            />

                            {extractedSkills.length > 0 && (
                                <div className="mt-3 p-3 bg-indigo-50 rounded-lg">
                                    <p className="text-xs font-medium text-indigo-700 mb-2">
                                        Skills detected from resume:
                                    </p>
                                    <div className="flex flex-wrap gap-1">
                                        {extractedSkills.map((skill) => (
                                            <span key={skill} className="text-xs bg-white text-indigo-600 border border-indigo-200 px-2 py-0.5 rounded-full">
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                    </div>

                    {/* Right Column */}
                    <div className="col-span-2">
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <h2 className="font-semibold text-gray-800 mb-5">Edit Profile</h2>
                            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                    <input
                                        {...register('name', { required: 'Name is required' })}
                                        className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                                    />
                                    {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                                    <textarea
                                        {...register('bio')}
                                        rows={3}
                                        placeholder="Tell recruiters about yourself..."
                                        className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                                    <input
                                        {...register('location')}
                                        placeholder="e.g. Raipur, India"
                                        className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Skills <span className="text-gray-400 font-normal">(comma separated)</span>
                                    </label>
                                    <input
                                        {...register('skills')}
                                        placeholder="React, Node.js, MongoDB..."
                                        className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Experience (years)</label>
                                    <input
                                        {...register('experience')}
                                        type="number"
                                        min="0"
                                        max="50"
                                        className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Education</label>
                                    <input
                                        {...register('education')}
                                        placeholder="e.g. B.Tech Computer Science"
                                        className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold py-2.5 rounded-lg transition text-sm"
                                >
                                    {isLoading ? 'Saving...' : 'Save Profile'}
                                </button>

                            </form>
                        </div>
                    </div>

                </div>
            </div>
        </div >
    );
};

export default Profile;