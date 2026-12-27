import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import useJobStore from '../store/jobStore';
import useAuthStore from '../store/authStore';

const JobDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { currentJob, isLoading, getJobById, applyForJob, toggleSaveJob } = useJobStore();
    const { user, isAuthenticated } = useAuthStore();
    const [message, setMessage] = useState(null);
    const [applying, setApplying] = useState(false);

    useEffect(() => {
        getJobById(id);
    }, [id]);

    const handleApply = async () => {
        if (!isAuthenticated) return navigate('/login');
        setApplying(true);
        const result = await applyForJob(id);
        setMessage({ text: result.message, success: result.success });
        setApplying(false);
    };

    const handleSave = async () => {
        if (!isAuthenticated) return navigate('/login');
        const result = await toggleSaveJob(id);
        setMessage({ text: result.message, success: result.success });
    };

    const hasApplied = currentJob?.applications?.some(
        (app) => app.applicant?._id === user?._id || app.applicant === user?._id
    );

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    if (!currentJob) return null;

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4">
            <div className="max-w-4xl mx-auto">

                {/* Back Button */}
                <Link to="/jobs" className="text-sm text-indigo-600 hover:underline mb-6 block">
                    ← Back to Jobs
                </Link>

                {/* Message */}
                {message && (
                    <div className={`mb-6 px-4 py-3 rounded-lg text-sm ${message.success ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'
                        }`}>
                        {message.text}
                    </div>
                )}

                <div className="grid grid-cols-3 gap-6">

                    {/* Main Content */}
                    <div className="col-span-2 space-y-6">

                        {/* Job Header */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h1 className="text-2xl font-bold text-gray-800">{currentJob.title}</h1>
                                    <p className="text-gray-500 mt-1">{currentJob.postedBy?.name}</p>
                                    <div className="flex gap-2 mt-3">
                                        <span className="text-xs bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full">
                                            {currentJob.jobType}
                                        </span>
                                        <span className="text-xs bg-green-50 text-green-600 px-3 py-1 rounded-full">
                                            {currentJob.workMode}
                                        </span>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                {user?.role === 'jobseeker' && (
                                    <div className="flex gap-2">
                                        <button
                                            onClick={handleSave}
                                            className="border border-indigo-600 text-indigo-600 hover:bg-indigo-50 px-4 py-2 rounded-lg text-sm font-medium transition"
                                        >
                                            🔖 Save
                                        </button>
                                        <Link
                                            to={`/skill-gap/${id}`}
                                            className="border border-purple-600 text-purple-600 hover:bg-purple-50 px-4 py-2 rounded-lg text-sm font-medium transition"
                                        >
                                            🤖 Analyze Fit
                                        </Link>
                                        <button
                                            onClick={handleApply}
                                            disabled={hasApplied || applying}
                                            className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white px-6 py-2 rounded-lg text-sm font-medium transition"
                                        >
                                            {hasApplied ? 'Applied ✓' : applying ? 'Applying...' : 'Apply Now'}
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Description */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <h2 className="text-lg font-semibold text-gray-800 mb-3">Job Description</h2>
                            <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">
                                {currentJob.description}
                            </p>
                        </div>

                        {/* Requirements */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <h2 className="text-lg font-semibold text-gray-800 mb-3">Requirements</h2>
                            <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">
                                {currentJob.requirements}
                            </p>
                        </div>

                        {/* Skills */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <h2 className="text-lg font-semibold text-gray-800 mb-3">Skills Required</h2>
                            <div className="flex flex-wrap gap-2">
                                {currentJob.skillsRequired?.map((skill) => (
                                    <span key={skill} className="bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full text-sm">
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </div>

                    </div>

                    {/* Sidebar */}
                    <div className="space-y-4">

                        {/* Job Info */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                            <h2 className="font-semibold text-gray-800 mb-4">Job Overview</h2>
                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-gray-500">📍 Location</span>
                                    <span className="text-gray-700 font-medium">{currentJob.location || 'N/A'}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-500">💰 Salary</span>
                                    <span className="text-gray-700 font-medium">
                                        {currentJob.salary?.min
                                            ? `₹${(currentJob.salary.min / 100000).toFixed(1)}L - ₹${(currentJob.salary.max / 100000).toFixed(1)}L`
                                            : 'Not disclosed'}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-500">🧑‍💼 Experience</span>
                                    <span className="text-gray-700 font-medium">
                                        {currentJob.experience?.min}-{currentJob.experience?.max} years
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-500">📅 Posted</span>
                                    <span className="text-gray-700 font-medium">
                                        {new Date(currentJob.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-500">👥 Applicants</span>
                                    <span className="text-gray-700 font-medium">
                                        {currentJob.applications?.length || 0}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Not logged in prompt */}
                        {!isAuthenticated && (
                            <div className="bg-indigo-50 rounded-xl p-5 text-center">
                                <p className="text-sm text-indigo-700 font-medium mb-3">
                                    Login to apply for this job
                                </p>
                                <Link
                                    to="/login"
                                    className="bg-indigo-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
                                >
                                    Sign In
                                </Link>
                            </div>
                        )}

                    </div>
                </div>
            </div>
        </div>
    );
};

export default JobDetail;