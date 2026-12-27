import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import useCompanyStore from '../store/companyStore';

const statusColor = {
    applied: 'bg-blue-100 text-blue-700',
    shortlisted: 'bg-yellow-100 text-yellow-700',
    rejected: 'bg-red-100 text-red-700',
    hired: 'bg-green-100 text-green-700',
};

const RecruiterDashboard = () => {
    const navigate = useNavigate();
    const { user, isAuthenticated } = useAuthStore();
    const { dashboard, isLoading, getDashboard, updateStatus } = useCompanyStore();

    useEffect(() => {
        if (!isAuthenticated) navigate('/login');
        if (user?.role !== 'recruiter' && user?.role !== 'admin') navigate('/');
    }, [isAuthenticated, user]);

    useEffect(() => {
        getDashboard();
    }, []);

    const handleStatusChange = async (jobId, applicantId, status) => {
        await updateStatus(jobId, applicantId, status);
        getDashboard(); // refresh
    };

    if (isLoading && !dashboard) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4">
            <div className="max-w-6xl mx-auto">

                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Recruiter Dashboard 🏢</h1>
                        <p className="text-gray-500 mt-1">Welcome back, {user?.name}</p>
                    </div>
                    <Link
                        to="/post-job"
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition"
                    >
                        + Post New Job
                    </Link>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 mb-8">
                    {[
                        { label: 'Total Jobs Posted', value: dashboard?.stats?.totalJobs || 0, icon: '💼', color: 'bg-blue-50 text-blue-700' },
                        { label: 'Active Jobs', value: dashboard?.stats?.activeJobs || 0, icon: '✅', color: 'bg-green-50 text-green-700' },
                        { label: 'Total Applications', value: dashboard?.stats?.totalApplications || 0, icon: '👥', color: 'bg-purple-50 text-purple-700' },
                    ].map((stat) => (
                        <div key={stat.label} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                            <div className="flex items-center gap-3">
                                <span className={`text-2xl p-2 rounded-lg ${stat.color}`}>{stat.icon}</span>
                                <div>
                                    <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
                                    <p className="text-xs text-gray-500">{stat.label}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-3 gap-6">

                    {/* My Jobs */}
                    <div className="col-span-2">
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                            <h2 className="font-semibold text-gray-800 mb-4">My Job Postings</h2>

                            {dashboard?.jobs?.length === 0 && (
                                <div className="text-center py-8">
                                    <p className="text-gray-400 text-sm">No jobs posted yet</p>
                                    <Link to="/post-job" className="text-indigo-600 text-sm hover:underline mt-2 block">
                                        Post your first job →
                                    </Link>
                                </div>
                            )}

                            <div className="space-y-3">
                                {dashboard?.jobs?.map((job) => (
                                    <div key={job._id} className="border border-gray-100 rounded-xl p-4 hover:border-indigo-200 transition">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h3 className="font-medium text-gray-800">{job.title}</h3>
                                                <div className="flex gap-2 mt-1">
                                                    <span className="text-xs text-gray-400">{job.location}</span>
                                                    <span className="text-xs text-gray-400">•</span>
                                                    <span className="text-xs text-gray-400">{job.workMode}</span>
                                                    <span className="text-xs text-gray-400">•</span>
                                                    <span className="text-xs text-gray-400">{job.applications?.length} applicants</span>
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <span className={`text-xs px-2 py-1 rounded-full ${job.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                                                    {job.isActive ? 'Active' : 'Closed'}
                                                </span>
                                                <Link
                                                    to={`/applicants/${job._id}`}
                                                    className="text-xs bg-indigo-50 text-indigo-600 px-2 py-1 rounded-full hover:bg-indigo-100 transition"
                                                >
                                                    View Applicants
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Recent Applications */}
                    <div>
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                            <h2 className="font-semibold text-gray-800 mb-4">Recent Applications</h2>

                            {dashboard?.recentApplications?.length === 0 && (
                                <p className="text-gray-400 text-sm text-center py-4">No applications yet</p>
                            )}

                            <div className="space-y-3">
                                {dashboard?.recentApplications?.map((app, i) => (
                                    <div key={i} className="border border-gray-100 rounded-lg p-3">
                                        <p className="text-sm font-medium text-gray-800">{app.applicant?.name}</p>
                                        <p className="text-xs text-gray-400 mt-0.5">{app.jobTitle}</p>
                                        <div className="flex justify-between items-center mt-2">
                                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor[app.status]}`}>
                                                {app.status}
                                            </span>
                                            <span className="text-xs text-gray-400">
                                                {new Date(app.appliedAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default RecruiterDashboard;