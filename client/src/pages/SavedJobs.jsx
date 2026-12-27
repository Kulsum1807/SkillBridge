import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from '../utils/axios.js';
import useAuthStore from '../store/authStore';

const C = {
    navy: '#2F4156',
    teal: '#567C8D',
    sky: '#C8D9E6',
    beige: '#F5EFEB',
    white: '#FFFFFF',
};

// ── Saved Job Card ────────────────────────────────────────────
const SavedJobCard = ({ job, onUnsave }) => {
    const [removing, setRemoving] = useState(false);

    const handleUnsave = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        setRemoving(true);
        try {
            await axios.post(`/jobs/${job._id}/save`, {}, { withCredentials: true });
            onUnsave(job._id);
        } catch (err) {
            console.error('Unsave error:', err);
            setRemoving(false);
        }
    };

    return (
        <Link to={`/jobs/${job._id}`} className="block group">
            <div
                className="bg-white rounded-xl p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                style={{ border: `1px solid ${C.sky}` }}
            >
                <div className="flex justify-between items-start mb-3">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                        {/* Company avatar */}
                        <div
                            className="w-11 h-11 rounded-xl flex items-center justify-center text-base font-bold text-white shrink-0"
                            style={{ background: C.teal }}
                        >
                            {job.company?.name?.charAt(0) || job.title?.charAt(0)}
                        </div>
                        <div className="min-w-0">
                            <h3
                                className="text-base font-semibold truncate"
                                style={{ color: C.navy }}
                            >
                                {job.title}
                            </h3>
                            <p className="text-sm mt-0.5" style={{ color: C.teal }}>
                                {job.company?.name || 'Company'} • {job.location || 'Location N/A'}
                            </p>
                        </div>
                    </div>

                    {/* Remove bookmark button */}
                    <button
                        onClick={handleUnsave}
                        disabled={removing}
                        title="Remove from saved"
                        className="ml-2 shrink-0 p-1.5 rounded-lg transition-all hover:scale-110"
                        style={{
                            background: C.sky,
                            border: `1px solid ${C.teal}`,
                            color: C.navy,
                        }}
                    >
                        {removing ? (
                            <span className="text-xs px-1">...</span>
                        ) : (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2">
                                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                            </svg>
                        )}
                    </button>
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
                        <span
                            className="px-2.5 py-1 rounded-full font-medium"
                            style={{
                                background: job.workMode === 'remote' ? '#dcfce7' : job.workMode === 'hybrid' ? '#fef9c3' : C.sky,
                                color: job.workMode === 'remote' ? '#166534' : job.workMode === 'hybrid' ? '#854d0e' : C.navy,
                            }}
                        >
                            {job.workMode}
                        </span>
                        <span>💼 {job.jobType}</span>
                    </div>
                    <span>
                        💰 {job.salary?.min
                            ? `₹${(job.salary.min / 100000).toFixed(1)}L – ₹${(job.salary.max / 100000).toFixed(1)}L`
                            : 'Not disclosed'}
                    </span>
                </div>

                {/* Apply CTA */}
                <div className="mt-4 pt-4 flex gap-3" style={{ borderTop: `1px solid ${C.sky}` }}>
                    <span
                        className="flex-1 text-center py-2 rounded-xl text-sm font-semibold transition hover:opacity-90"
                        style={{ background: C.navy, color: C.white }}
                    >
                        View Job →
                    </span>
                    <Link
                        to={`/skill-gap/${job._id}`}
                        onClick={e => e.stopPropagation()}
                        className="flex-1 text-center py-2 rounded-xl text-sm font-semibold border transition hover:opacity-80"
                        style={{ borderColor: C.sky, color: C.teal }}
                    >
                        🤖 Skill Gap
                    </Link>
                </div>
            </div>
        </Link>
    );
};

// ── Main Saved Jobs Page ──────────────────────────────────────
const SavedJobs = () => {
    const { isAuthenticated, user } = useAuthStore();
    const navigate = useNavigate();

    const [savedJobs, setSavedJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Redirect if not jobseeker
    useEffect(() => {
        if (!isAuthenticated) { navigate('/login'); return; }
        if (user?.role !== 'jobseeker') { navigate('/'); return; }
    }, [isAuthenticated, user]);

    // Fetch saved jobs
    useEffect(() => {
        if (!isAuthenticated || user?.role !== 'jobseeker') return;

        const fetchSaved = async () => {
            setLoading(true);
            try {
                const res = await axios.get('/api/jobs/my/saved', { withCredentials: true });
                const data = res.data;
                const arr = Array.isArray(data) ? data
                    : Array.isArray(data?.jobs) ? data.jobs
                        : Array.isArray(data?.savedJobs) ? data.savedJobs
                            : [];
                setSavedJobs(arr);
            } catch (err) {
                // Fallback: filter from all jobs if no dedicated route
                try {
                    const res = await axios.get('/api/jobs?limit=100', { withCredentials: true });
                    const all = Array.isArray(res.data) ? res.data
                        : Array.isArray(res.data?.jobs) ? res.data.jobs : [];
                    const saved = all.filter(j =>
                        j.savedBy?.some(id => id?.toString() === user._id?.toString())
                    );
                    setSavedJobs(saved);
                } catch {
                    setError('Failed to load saved jobs.');
                }
            } finally {
                setLoading(false);
            }
        };

        fetchSaved();
    }, [isAuthenticated, user]);

    const handleUnsave = (jobId) => {
        setSavedJobs(prev => prev.filter(j => j._id !== jobId));
    };

    // ── Skeleton ──
    const Skeleton = () => (
        <div className="bg-white rounded-xl p-6 animate-pulse" style={{ border: `1px solid ${C.sky}` }}>
            <div className="flex gap-3 mb-3">
                <div className="w-11 h-11 rounded-xl shrink-0" style={{ background: C.sky }} />
                <div className="flex-1">
                    <div className="h-4 rounded mb-2" style={{ background: C.sky, width: '45%' }} />
                    <div className="h-3 rounded" style={{ background: C.beige, width: '30%' }} />
                </div>
            </div>
            <div className="h-3 rounded mb-2" style={{ background: C.beige, width: '100%' }} />
            <div className="h-3 rounded mb-4" style={{ background: C.beige, width: '65%' }} />
            <div className="flex gap-2">
                {[1, 2, 3].map(i => <div key={i} className="h-6 w-16 rounded-md" style={{ background: C.beige }} />)}
            </div>
        </div>
    );

    return (
        <div className="min-h-screen" style={{ background: C.beige }}>

            {/* Header */}
            <div
                className="py-12 px-4"
                style={{ background: `linear-gradient(135deg, ${C.navy} 0%, ${C.teal} 100%)` }}
            >
                <div className="max-w-4xl mx-auto">
                    <div className="flex items-center gap-3 mb-2">
                        <svg width="28" height="28" viewBox="0 0 24 24" fill={C.sky} stroke={C.sky} strokeWidth="1.5">
                            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                        </svg>
                        <h1 className="text-3xl font-bold" style={{ color: C.white }}>Saved Jobs</h1>
                    </div>
                    <p style={{ color: C.sky }}>
                        {loading ? 'Loading your saved jobs...' : `${savedJobs.length} job${savedJobs.length !== 1 ? 's' : ''} saved`}
                    </p>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-4 py-8">

                {/* Error */}
                {error && (
                    <div className="mb-6 p-4 rounded-xl text-sm" style={{ background: '#fee2e2', color: '#991b1b' }}>
                        {error}
                    </div>
                )}

                {/* Loading */}
                {loading && (
                    <div className="space-y-4">
                        {[1, 2, 3].map(n => <Skeleton key={n} />)}
                    </div>
                )}

                {/* Saved Jobs Grid */}
                {!loading && savedJobs.length > 0 && (
                    <>
                        {/* Quick stats */}
                        <div className="grid grid-cols-3 gap-4 mb-6">
                            {[
                                { label: 'Total Saved', value: savedJobs.length, icon: '🔖' },
                                { label: 'Remote', value: savedJobs.filter(j => j.workMode === 'remote').length, icon: '🏠' },
                                { label: 'Full-time', value: savedJobs.filter(j => j.jobType === 'full-time').length, icon: '💼' },
                            ].map((s, i) => (
                                <div key={i} className="bg-white rounded-xl p-4 text-center" style={{ border: `1px solid ${C.sky}` }}>
                                    <p className="text-xl mb-1">{s.icon}</p>
                                    <p className="text-2xl font-bold" style={{ color: C.navy }}>{s.value}</p>
                                    <p className="text-xs" style={{ color: C.teal }}>{s.label}</p>
                                </div>
                            ))}
                        </div>

                        <div className="space-y-4">
                            {savedJobs.map(job => (
                                <SavedJobCard key={job._id} job={job} onUnsave={handleUnsave} />
                            ))}
                        </div>
                    </>
                )}

                {/* Empty state */}
                {!loading && savedJobs.length === 0 && !error && (
                    <div
                        className="text-center py-20 rounded-2xl bg-white"
                        style={{ border: `1px solid ${C.sky}` }}
                    >
                        <div className="text-6xl mb-4">🔖</div>
                        <h3 className="text-xl font-bold mb-2" style={{ color: C.navy }}>No saved jobs yet</h3>
                        <p className="text-sm mb-8 max-w-sm mx-auto" style={{ color: C.teal }}>
                            Browse jobs and click the bookmark icon to save jobs you're interested in.
                        </p>
                        <Link
                            to="/jobs"
                            className="inline-block px-8 py-3 rounded-xl font-semibold transition hover:-translate-y-0.5 hover:shadow-lg"
                            style={{ background: C.navy, color: C.white }}
                        >
                            Browse Jobs
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SavedJobs;
