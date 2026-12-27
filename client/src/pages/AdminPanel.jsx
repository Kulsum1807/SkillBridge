import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import useAdminStore from '../store/adminStore';

const roleColor = {
    jobseeker: 'bg-blue-100 text-blue-700',
    recruiter: 'bg-purple-100 text-purple-700',
    company: 'bg-orange-100 text-orange-700',
    admin: 'bg-red-100 text-red-700',
};

const AdminPanel = () => {
    const navigate = useNavigate();
    const { user, isAuthenticated } = useAuthStore();
    const { stats, users, jobs, isLoading, getStats, getUsers, getJobs, updateUser, deleteUser, toggleJobStatus } = useAdminStore();
    const [activeTab, setActiveTab] = useState('dashboard');
    const [message, setMessage] = useState(null);
    const [searchUser, setSearchUser] = useState('');
    const [searchJob, setSearchJob] = useState('');

    useEffect(() => {
        if (!isAuthenticated || user?.role !== 'admin') navigate('/');
    }, [isAuthenticated, user]);

    useEffect(() => {
        getStats();
        getUsers();
        getJobs();
    }, []);

    const showMessage = (text, success = true) => {
        setMessage({ text, success });
        setTimeout(() => setMessage(null), 3000);
    };

    const handleToggleUser = async (id, isActive) => {
        const result = await updateUser(id, { isActive: !isActive });
        if (result.success) {
            showMessage('User status updated!');
            getUsers();
        }
    };

    const handleDeleteUser = async (id) => {
        if (!window.confirm('Are you sure you want to delete this user?')) return;
        const result = await deleteUser(id);
        if (result.success) {
            showMessage('User deleted!');
            getUsers();
        }
    };

    const handleToggleJob = async (id) => {
        const result = await toggleJobStatus(id);
        if (result.success) {
            showMessage('Job status updated!');
            getJobs();
        }
    };

    if (isLoading && !stats) {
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
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-800">Admin Panel 🛡️</h1>
                    <p className="text-gray-500 text-sm mt-1">Manage the entire SkillBridge platform</p>
                </div>

                {message && (
                    <div className={`mb-4 px-4 py-3 rounded-lg text-sm font-medium ${message.success ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-600 border border-red-200'
                        }`}>
                        {message.text}
                    </div>
                )}

                {/* Tabs */}
                <div className="flex gap-2 mb-6 border-b border-gray-200">
                    {['dashboard', 'users', 'jobs'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-4 py-2 text-sm font-medium capitalize transition border-b-2 ${activeTab === tab
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            {tab === 'dashboard' ? '📊 Dashboard' : tab === 'users' ? '👥 Users' : '💼 Jobs'}
                        </button>
                    ))}
                </div>

                {/* Dashboard Tab */}
                {activeTab === 'dashboard' && (
                    <div className="space-y-6">
                        <div className="grid grid-cols-3 gap-4">
                            {[
                                { label: 'Total Users', value: stats?.stats?.totalUsers, icon: '👥', color: 'bg-blue-50 text-blue-700' },
                                { label: 'Total Jobs', value: stats?.stats?.totalJobs, icon: '💼', color: 'bg-green-50 text-green-700' },
                                { label: 'Active Jobs', value: stats?.stats?.activeJobs, icon: '✅', color: 'bg-indigo-50 text-indigo-700' },
                                { label: 'Job Seekers', value: stats?.stats?.jobSeekers, icon: '🧑‍💼', color: 'bg-purple-50 text-purple-700' },
                                { label: 'Recruiters', value: stats?.stats?.recruiters, icon: '🏢', color: 'bg-orange-50 text-orange-700' },
                                { label: 'Companies', value: stats?.stats?.totalCompanies, icon: '🏭', color: 'bg-yellow-50 text-yellow-700' },
                            ].map((stat) => (
                                <div key={stat.label} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                                    <div className="flex items-center gap-3">
                                        <span className={`text-2xl p-2 rounded-lg ${stat.color}`}>{stat.icon}</span>
                                        <div>
                                            <p className="text-2xl font-bold text-gray-800">{stat.value || 0}</p>
                                            <p className="text-xs text-gray-500">{stat.label}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            {/* Recent Users */}
                            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                                <h2 className="font-semibold text-gray-800 mb-4">Recent Users</h2>
                                <div className="space-y-3">
                                    {stats?.recentUsers?.map((u) => (
                                        <div key={u._id} className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-sm font-bold text-indigo-600">
                                                    {u.name?.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium text-gray-800">{u.name}</p>
                                                    <p className="text-xs text-gray-400">{u.email}</p>
                                                </div>
                                            </div>
                                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${roleColor[u.role]}`}>
                                                {u.role}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Recent Jobs */}
                            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                                <h2 className="font-semibold text-gray-800 mb-4">Recent Jobs</h2>
                                <div className="space-y-3">
                                    {stats?.recentJobs?.map((job) => (
                                        <div key={job._id} className="flex items-center justify-between">
                                            <div>
                                                <p className="text-sm font-medium text-gray-800">{job.title}</p>
                                                <p className="text-xs text-gray-400">by {job.postedBy?.name}</p>
                                            </div>
                                            <span className={`text-xs px-2 py-0.5 rounded-full ${job.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                                                {job.isActive ? 'Active' : 'Closed'}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Users Tab */}
                {activeTab === 'users' && (
                    <div className="space-y-4">
                        <div className="flex gap-3">
                            <input
                                type="text"
                                value={searchUser}
                                onChange={(e) => setSearchUser(e.target.value)}
                                placeholder="Search users..."
                                className="flex-1 border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                            />
                            <button
                                onClick={() => getUsers({ search: searchUser })}
                                className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition"
                            >
                                Search
                            </button>
                            <select
                                onChange={(e) => getUsers({ role: e.target.value })}
                                className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white"
                            >
                                <option value="">All Roles</option>
                                <option value="jobseeker">Job Seeker</option>
                                <option value="recruiter">Recruiter</option>
                                <option value="admin">Admin</option>
                            </select>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                            <table className="w-full">
                                <thead className="bg-gray-50 border-b border-gray-100">
                                    <tr>
                                        <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">User</th>
                                        <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Role</th>
                                        <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Status</th>
                                        <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Joined</th>
                                        <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {users?.map((u) => (
                                        <tr key={u._id} className="hover:bg-gray-50">
                                            <td className="px-4 py-3">
                                                <div>
                                                    <p className="text-sm font-medium text-gray-800">{u.name}</p>
                                                    <p className="text-xs text-gray-400">{u.email}</p>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${roleColor[u.role]}`}>
                                                    {u.role}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={`text-xs px-2 py-0.5 rounded-full ${u.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                    {u.isActive ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-xs text-gray-400">
                                                {new Date(u.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleToggleUser(u._id, u.isActive)}
                                                        className={`text-xs px-2 py-1 rounded-lg transition ${u.isActive
                                                                ? 'bg-red-50 text-red-600 hover:bg-red-100'
                                                                : 'bg-green-50 text-green-600 hover:bg-green-100'
                                                            }`}
                                                    >
                                                        {u.isActive ? 'Deactivate' : 'Activate'}
                                                    </button>
                                                    {u._id !== user?._id && (
                                                        <button
                                                            onClick={() => handleDeleteUser(u._id)}
                                                            className="text-xs px-2 py-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition"
                                                        >
                                                            Delete
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Jobs Tab */}
                {activeTab === 'jobs' && (
                    <div className="space-y-4">
                        <div className="flex gap-3">
                            <input
                                type="text"
                                value={searchJob}
                                onChange={(e) => setSearchJob(e.target.value)}
                                placeholder="Search jobs..."
                                className="flex-1 border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                            />
                            <button
                                onClick={() => getJobs({ search: searchJob })}
                                className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition"
                            >
                                Search
                            </button>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                            <table className="w-full">
                                <thead className="bg-gray-50 border-b border-gray-100">
                                    <tr>
                                        <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Job</th>
                                        <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Posted By</th>
                                        <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Type</th>
                                        <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Applications</th>
                                        <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Status</th>
                                        <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {jobs?.map((job) => (
                                        <tr key={job._id} className="hover:bg-gray-50">
                                            <td className="px-4 py-3">
                                                <div>
                                                    <p className="text-sm font-medium text-gray-800">{job.title}</p>
                                                    <p className="text-xs text-gray-400">{job.location}</p>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-600">
                                                {job.postedBy?.name}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">
                                                    {job.jobType}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-600">
                                                {job.applications?.length || 0}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={`text-xs px-2 py-0.5 rounded-full ${job.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                    {job.isActive ? 'Active' : 'Closed'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <button
                                                    onClick={() => handleToggleJob(job._id)}
                                                    className={`text-xs px-2 py-1 rounded-lg transition ${job.isActive
                                                            ? 'bg-red-50 text-red-600 hover:bg-red-100'
                                                            : 'bg-green-50 text-green-600 hover:bg-green-100'
                                                        }`}
                                                >
                                                    {job.isActive ? 'Deactivate' : 'Activate'}
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};

export default AdminPanel;