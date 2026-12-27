import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import useAuthStore from '../store/authStore';
import axios from '../utils/axios.js';
import { useState } from 'react';

const PostJob = () => {
    const navigate = useNavigate();
    const { user } = useAuthStore();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const { register, handleSubmit, formState: { errors } } = useForm();

    const onSubmit = async (data) => {
        setIsLoading(true);
        setError(null);
        try {
            const jobData = {
                ...data,
                skillsRequired: data.skillsRequired.split(',').map(s => s.trim()).filter(Boolean),
                salary: { min: Number(data.salaryMin), max: Number(data.salaryMax), currency: 'INR' },
                experience: { min: Number(data.expMin), max: Number(data.expMax) },
            };
            await axios.post('/jobs', jobData);
            navigate('/recruiter-dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to post job');
        }
        setIsLoading(false);
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4">
            <div className="max-w-3xl mx-auto">

                <div className="mb-6">
                    <Link to="/recruiter-dashboard" className="text-sm text-indigo-600 hover:underline">
                        ← Back to Dashboard
                    </Link>
                    <h1 className="text-2xl font-bold text-gray-800 mt-2">Post a New Job</h1>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-6 text-sm">
                        {error}
                    </div>
                )}

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

                        {/* Title */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Job Title *</label>
                            <input
                                {...register('title', { required: 'Title is required' })}
                                placeholder="e.g. Frontend Developer"
                                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                            />
                            {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
                        </div>

                        {/* Description */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Job Description *</label>
                            <textarea
                                {...register('description', { required: 'Description is required' })}
                                rows={4}
                                placeholder="Describe the role, responsibilities..."
                                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
                            />
                            {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
                        </div>

                        {/* Requirements */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Requirements *</label>
                            <textarea
                                {...register('requirements', { required: 'Requirements are required' })}
                                rows={3}
                                placeholder="List the requirements..."
                                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
                            />
                            {errors.requirements && <p className="text-red-500 text-xs mt-1">{errors.requirements.message}</p>}
                        </div>

                        {/* Skills */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Required Skills <span className="text-gray-400 font-normal">(comma separated)</span>
                            </label>
                            <input
                                {...register('skillsRequired')}
                                placeholder="React, Node.js, MongoDB..."
                                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                            />
                        </div>

                        {/* Job Type + Work Mode */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Job Type</label>
                                <select
                                    {...register('jobType')}
                                    className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white"
                                >
                                    <option value="full-time">Full Time</option>
                                    <option value="part-time">Part Time</option>
                                    <option value="internship">Internship</option>
                                    <option value="contract">Contract</option>
                                    <option value="freelance">Freelance</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Work Mode</label>
                                <select
                                    {...register('workMode')}
                                    className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white"
                                >
                                    <option value="onsite">Onsite</option>
                                    <option value="remote">Remote</option>
                                    <option value="hybrid">Hybrid</option>
                                </select>
                            </div>
                        </div>

                        {/* Location */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                            <input
                                {...register('location')}
                                placeholder="e.g. Bangalore, India"
                                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                            />
                        </div>

                        {/* Salary */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Min Salary (INR)</label>
                                <input
                                    {...register('salaryMin')}
                                    type="number"
                                    placeholder="e.g. 500000"
                                    className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Max Salary (INR)</label>
                                <input
                                    {...register('salaryMax')}
                                    type="number"
                                    placeholder="e.g. 1000000"
                                    className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                                />
                            </div>
                        </div>

                        {/* Experience */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Min Experience (years)</label>
                                <input
                                    {...register('expMin')}
                                    type="number"
                                    min="0"
                                    placeholder="0"
                                    className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Max Experience (years)</label>
                                <input
                                    {...register('expMax')}
                                    type="number"
                                    min="0"
                                    placeholder="5"
                                    className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                                />
                            </div>
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold py-3 rounded-xl transition"
                        >
                            {isLoading ? 'Posting...' : 'Post Job 🚀'}
                        </button>

                    </form>
                </div>
            </div>
        </div>
    );
};

export default PostJob;