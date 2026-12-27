import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from '../utils/axios.js';
import useJobStore from '../store/jobStore';
import useAuthStore from '../store/authStore';

const C = {
    navy: '#2F4156',
    teal: '#567C8D',
    sky: '#C8D9E6',
    beige: '#F5EFEB',
    white: '#FFFFFF',
};

// ── Bookmark Button ───────────────────────────────────────────
const BookmarkBtn = ({ job, savedIds, onToggle }) => {
    const { isAuthenticated, user } = useAuthStore();
    const [loading, setLoading] = useState(false);

    if (!isAuthenticated || user?.role !== 'jobseeker') return null;

    const isSaved = savedIds.has(job._id);

    const handleClick = async (e) => {
        e.preventDefault();   // prevent Link navigation
        e.stopPropagation();
        if (loading) return;
        setLoading(true);
        try {
            await axios.post(`/jobs/${job._id}/save`, {}, { withCredentials: true });
            onToggle(job._id);
        } catch (err) {
            console.error('Bookmark error:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <button
            onClick={handleClick}
            title={isSaved ? 'Remove bookmark' : 'Save job'}
            className="p-1.5 rounded-lg transition-all duration-200 hover:scale-110"
            style={{
                background: isSaved ? C.sky : 'transparent',
                border: `1px solid ${isSaved ? C.teal : C.sky}`,
                color: isSaved ? C.navy : C.teal,
            }}
        >
            {loading ? (
                <span className="text-xs">...</span>
            ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill={isSaved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                </svg>
            )}
        </button>
    );
};

// ── Job Card ──────────────────────────────────────────────────
const JobCard = ({ job, savedIds, onToggle }) => {
    return (
        <Link to={`/jobs/${job._id}`} className="block group">
            <div
                className="bg-white rounded-xl p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                style={{ border: `1px solid ${C.sky}` }}
            >
                {/* Header */}
                <div className="flex justify-between items-start mb-3">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                        {/* Company avatar */}
                        <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-white shrink-0"
                            style={{ background: C.teal }}
                        >
                            {job.company?.name?.charAt(0) || job.title?.charAt(0)}
                        </div>
                        <div className="min-w-0">
                            <h3
                                className="text-base font-semibold truncate group-hover:text-teal-600 transition-colors"
                                style={{ color: C.navy }}
                            >
                                {job.title}
                            </h3>
                            <p className="text-sm mt-0.5" style={{ color: C.teal }}>
                                {job.company?.name || job.postedBy?.name || 'Company'} • {job.location || 'Location N/A'}
                            </p>
                        </div>
                    </div>

                    {/* Right side: workMode badge + bookmark */}
                    <div className="flex items-center gap-2 shrink-0 ml-2">
                        <span
                            className="text-xs font-medium px-2.5 py-1 rounded-full"
                            style={{
                                background: job.workMode === 'remote' ? '#dcfce7' : job.workMode === 'hybrid' ? '#fef9c3' : C.sky,
                                color: job.workMode === 'remote' ? '#166534' : job.workMode === 'hybrid' ? '#854d0e' : C.navy,
                            }}
                        >
                            {job.workMode}
                        </span>
                        <BookmarkBtn job={job} savedIds={savedIds} onToggle={onToggle} />
                    </div>
                </div>

                {/* Description */}
                <p className="text-sm line-clamp-2 mb-4" style={{ color: C.teal }}>
                    {job.description}
                </p>

                {/* Skills */}
                <div className="flex flex-wrap gap-2 mb-4">
                    {job.skillsRequired?.slice(0, 4).map((skill) => (
                        <span
                            key={skill}
                            className="text-xs px-2 py-1 rounded-md"
                            style={{ background: C.beige, color: C.teal }}
                        >
                            {skill}
                        </span>
                    ))}
                    {job.skillsRequired?.length > 4 && (
                        <span className="text-xs" style={{ color: C.teal }}>
                            +{job.skillsRequired.length - 4} more
                        </span>
                    )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between text-xs" style={{ color: C.teal }}>
                    <div className="flex items-center gap-3">
                        <span>📍 {job.location || 'Not specified'}</span>
                        <span>💼 {job.jobType}</span>
                    </div>
                    <span>
                        💰 {job.salary?.min
                            ? `₹${(job.salary.min / 100000).toFixed(1)}L – ₹${(job.salary.max / 100000).toFixed(1)}L`
                            : 'Not disclosed'}
                    </span>
                </div>
            </div>
        </Link>
    );
};

// ── Main Jobs Page ────────────────────────────────────────────
const Jobs = () => {
    const { jobs, isLoading, pagination, getAllJobs, filters, setFilters } = useJobStore();
    const { isAuthenticated, user } = useAuthStore();
    const [searchInput, setSearchInput] = useState('');

    // saved job IDs for this session
    const [savedIds, setSavedIds] = useState(new Set());

    // Load jobs on mount / filter change
    useEffect(() => {
        getAllJobs(filters);
    }, [filters]);

    // Pre-populate savedIds from jobs that current user already saved
    useEffect(() => {
        if (!isAuthenticated || user?.role !== 'jobseeker') return;
        const alreadySaved = new Set(
            jobs
                .filter(j => j.savedBy?.includes(user._id) || j.savedBy?.some(id => id?.toString() === user._id?.toString()))
                .map(j => j._id)
        );
        setSavedIds(alreadySaved);
    }, [jobs, isAuthenticated, user]);

    const handleToggle = (jobId) => {
        setSavedIds(prev => {
            const next = new Set(prev);
            next.has(jobId) ? next.delete(jobId) : next.add(jobId);
            return next;
        });
    };

    const handleSearch = (e) => {
        e.preventDefault();
        setFilters({ search: searchInput, page: 1 });
    };

    const handleFilterChange = (key, value) => {
        setFilters({ [key]: value, page: 1 });
    };

    return (
        <div className="min-h-screen" style={{ background: C.beige }}>

            {/* Header */}
            <div
                className="py-12 px-4"
                style={{ background: `linear-gradient(135deg, ${C.navy} 0%, ${C.teal} 100%)` }}
            >
                <div className="max-w-5xl mx-auto text-center">
                    <h1 className="text-3xl font-bold mb-2" style={{ color: C.white }}>
                        Find Your Dream Job
                    </h1>
                    <p className="mb-8" style={{ color: C.sky }}>
                        Discover opportunities that match your skills
                    </p>

                    {/* Search Bar */}
                    <form onSubmit={handleSearch} className="flex gap-2 max-w-2xl mx-auto">
                        <input
                            type="text"
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            placeholder="Search jobs, skills, companies..."
                            className="flex-1 px-4 py-3 rounded-xl text-sm focus:outline-none"
                            style={{ color: C.navy, background: C.white }}
                        />
                        <button
                            type="submit"
                            className="font-semibold px-6 py-3 rounded-xl transition hover:opacity-90"
                            style={{ background: C.sky, color: C.navy }}
                        >
                            Search
                        </button>
                    </form>
                </div>
            </div>

            <div className="max-w-5xl mx-auto px-4 py-8">
                <div className="flex gap-6">

                    {/* Filters Sidebar */}
                    <div className="w-56 shrink-0">
                        <div
                            className="rounded-xl p-5 sticky top-4"
                            style={{ background: C.white, border: `1px solid ${C.sky}` }}
                        >
                            <h2 className="font-semibold mb-4" style={{ color: C.navy }}>Filters</h2>

                            {/* Job Type */}
                            <div className="mb-4">
                                <label className="text-xs font-medium uppercase mb-2 block" style={{ color: C.teal }}>
                                    Job Type
                                </label>
                                <select
                                    value={filters.jobType || ''}
                                    onChange={(e) => handleFilterChange('jobType', e.target.value)}
                                    className="w-full rounded-lg px-3 py-2 text-sm focus:outline-none"
                                    style={{ border: `1px solid ${C.sky}`, color: C.navy }}
                                >
                                    <option value="">All Types</option>
                                    <option value="full-time">Full Time</option>
                                    <option value="part-time">Part Time</option>
                                    <option value="internship">Internship</option>
                                    <option value="contract">Contract</option>
                                    <option value="freelance">Freelance</option>
                                </select>
                            </div>

                            {/* Work Mode */}
                            <div className="mb-4">
                                <label className="text-xs font-medium uppercase mb-2 block" style={{ color: C.teal }}>
                                    Work Mode
                                </label>
                                <select
                                    value={filters.workMode || ''}
                                    onChange={(e) => handleFilterChange('workMode', e.target.value)}
                                    className="w-full rounded-lg px-3 py-2 text-sm focus:outline-none"
                                    style={{ border: `1px solid ${C.sky}`, color: C.navy }}
                                >
                                    <option value="">All Modes</option>
                                    <option value="remote">Remote</option>
                                    <option value="onsite">Onsite</option>
                                    <option value="hybrid">Hybrid</option>
                                </select>
                            </div>

                            {/* Location */}
                            <div className="mb-4">
                                <label className="text-xs font-medium uppercase mb-2 block" style={{ color: C.teal }}>
                                    Location
                                </label>
                                <input
                                    type="text"
                                    value={filters.location || ''}
                                    onChange={(e) => handleFilterChange('location', e.target.value)}
                                    placeholder="e.g. Bangalore"
                                    className="w-full rounded-lg px-3 py-2 text-sm focus:outline-none"
                                    style={{ border: `1px solid ${C.sky}`, color: C.navy }}
                                />
                            </div>

                            {/* Saved Jobs link — jobseeker only */}
                            {isAuthenticated && user?.role === 'jobseeker' && (
                                <Link
                                    to="/saved-jobs"
                                    className="flex items-center gap-2 text-sm font-medium mt-4 mb-2 hover:opacity-80 transition"
                                    style={{ color: C.teal }}
                                >
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                                        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                                    </svg>
                                    Saved Jobs
                                </Link>
                            )}

                            {/* Clear Filters */}
                            <button
                                onClick={() => {
                                    setFilters({ search: '', jobType: '', workMode: '', location: '', skills: '', page: 1 });
                                    setSearchInput('');
                                }}
                                className="w-full text-sm hover:underline mt-2"
                                style={{ color: C.teal }}
                            >
                                Clear all filters
                            </button>
                        </div>
                    </div>

                    {/* Job Listings */}
                    <div className="flex-1">

                        {/* Results count */}
                        <div className="flex justify-between items-center mb-4">
                            <p className="text-sm" style={{ color: C.teal }}>
                                {isLoading ? 'Loading...' : `${pagination?.total || 0} jobs found`}
                            </p>
                        </div>

                        {/* Loading skeletons */}
                        {isLoading && (
                            <div className="space-y-4">
                                {[1, 2, 3].map((n) => (
                                    <div key={n} className="bg-white rounded-xl p-6 animate-pulse" style={{ border: `1px solid ${C.sky}` }}>
                                        <div className="flex gap-3 mb-3">
                                            <div className="w-10 h-10 rounded-xl" style={{ background: C.sky }} />
                                            <div className="flex-1">
                                                <div className="h-4 rounded mb-2" style={{ background: C.sky, width: '40%' }} />
                                                <div className="h-3 rounded" style={{ background: C.beige, width: '30%' }} />
                                            </div>
                                        </div>
                                        <div className="h-3 rounded mb-2" style={{ background: C.beige, width: '100%' }} />
                                        <div className="h-3 rounded" style={{ background: C.beige, width: '70%' }} />
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Jobs List */}
                        {!isLoading && jobs.length > 0 && (
                            <div className="space-y-4">
                                {jobs.map((job) => (
                                    <JobCard
                                        key={job._id}
                                        job={job}
                                        savedIds={savedIds}
                                        onToggle={handleToggle}
                                    />
                                ))}
                            </div>
                        )}

                        {/* Empty State */}
                        {!isLoading && jobs.length === 0 && (
                            <div className="text-center py-16 bg-white rounded-xl" style={{ border: `1px solid ${C.sky}` }}>
                                <p className="text-4xl mb-4">🔍</p>
                                <p className="font-medium" style={{ color: C.navy }}>No jobs found</p>
                                <p className="text-sm mt-1" style={{ color: C.teal }}>Try adjusting your filters</p>
                            </div>
                        )}

                        {/* Pagination */}
                        {!isLoading && pagination?.pages > 1 && (
                            <div className="flex justify-center gap-2 mt-8">
                                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((page) => (
                                    <button
                                        key={page}
                                        onClick={() => setFilters({ page })}
                                        className="w-9 h-9 rounded-lg text-sm font-medium transition"
                                        style={{
                                            background: filters.page === page ? C.navy : C.white,
                                            color: filters.page === page ? C.white : C.navy,
                                            border: `1px solid ${C.sky}`,
                                        }}
                                    >
                                        {page}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Jobs;
