import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import axios from '../utils/axios.js';

/* ─── colour tokens ──────────────────────────────────────────────── */
const C = {
    navy: '#2F4156',
    teal: '#567C8D',
    sky: '#C8D9E6',
    beige: '#F5EFEB',
    white: '#FFFFFF',
};

/* ─── static data ────────────────────────────────────────────────── */
const CATEGORIES = [
    { icon: '💻', label: 'Technology', count: '2,340 jobs' },
    { icon: '📊', label: 'Finance', count: '1,180 jobs' },
    { icon: '🎨', label: 'Design', count: '890 jobs' },
    { icon: '📣', label: 'Marketing', count: '760 jobs' },
    { icon: '🏥', label: 'Healthcare', count: '1,450 jobs' },
    { icon: '⚖️', label: 'Legal', count: '430 jobs' },
    { icon: '🏗️', label: 'Engineering', count: '1,670 jobs' },
    { icon: '📚', label: 'Education', count: '620 jobs' },
];

const HOW_IT_WORKS = [
    { step: '01', title: 'Create Your Profile', desc: 'Sign up and upload your resume. Our AI parses it instantly.' },
    { step: '02', title: 'Discover Jobs', desc: 'Browse thousands of jobs or let AI recommend the best matches.' },
    { step: '03', title: 'Analyse Skill Gaps', desc: 'See exactly which skills you need and get a learning roadmap.' },
    { step: '04', title: 'Apply & Get Hired', desc: 'Apply with one click and track every application in real time.' },
];

const TESTIMONIALS = [
    { name: 'Priya Sharma', role: 'Software Engineer @ Google', avatar: 'PS', text: 'SkillBridge\'s AI told me exactly what I was missing for my dream role. Got hired in 6 weeks!' },
    { name: 'Rahul Mehta', role: 'Product Manager @ Flipkart', avatar: 'RM', text: 'The mock interview feature is insane. It felt like a real interview and prepped me perfectly.' },
    { name: 'Sneha Patel', role: 'UX Designer @ Swiggy', avatar: 'SP', text: 'I applied to 5 jobs, got 4 interview calls. The skill gap analysis was a game changer.' },
];

const STATS = [
    { number: '10K+', label: 'Jobs Posted', icon: '💼' },
    { number: '50K+', label: 'Job Seekers', icon: '👥' },
    { number: '2K+', label: 'Companies', icon: '🏢' },
    { number: '95%', label: 'Success Rate', icon: '🎯' },
];

/* ─── tiny hooks ─────────────────────────────────────────────────── */
function useInView(ref) {
    const [visible, setVisible] = useState(false);
    useEffect(() => {
        const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.15 });
        if (ref.current) obs.observe(ref.current);
        return () => obs.disconnect();
    }, [ref]);
    return visible;
}

/* ─── sub-components ─────────────────────────────────────────────── */

function AnimatedSection({ children, className = '', delay = 0 }) {
    const ref = useRef(null);
    const visible = useInView(ref);
    return (
        <div
            ref={ref}
            className={className}
            style={{
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(32px)',
                transition: `opacity 0.65s ease ${delay}ms, transform 0.65s ease ${delay}ms`,
            }}
        >
            {children}
        </div>
    );
}

function JobCard({ job }) {
    return (
        <Link
            to={`/jobs/${job._id}`}
            className="group block bg-white rounded-2xl p-5 border border-sky hover:border-teal hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
            style={{ borderColor: C.sky }}
        >
            <div className="flex items-start justify-between mb-3">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl font-bold text-white" style={{ background: C.teal }}>
                    {job.company?.name?.charAt(0) || job.title?.charAt(0) || '?'}
                </div>
                <span className="text-xs font-medium px-3 py-1 rounded-full" style={{ background: C.sky, color: C.navy }}>
                    {job.type || 'Full-time'}
                </span>
            </div>
            <h4 className="font-semibold text-base mb-1 group-hover:text-teal transition-colors" style={{ color: C.navy }}>
                {job.title}
            </h4>
            <p className="text-sm mb-3" style={{ color: C.teal }}>
                {job.company?.name || 'Company'} • {job.location || 'Remote'}
            </p>
            <div className="flex flex-wrap gap-2">
                {(job.skills || []).slice(0, 3).map((s, i) => (
                    <span key={i} className="text-xs px-2 py-0.5 rounded-md" style={{ background: C.beige, color: C.teal }}>
                        {s}
                    </span>
                ))}
            </div>
        </Link>
    );
}

function CompanyCard({ company }) {
    return (
        <Link
            to={`/company/${company._id}`}
            className="group flex flex-col items-center bg-white rounded-2xl p-6 border hover:shadow-lg transition-all duration-300 hover:-translate-y-1 text-center"
            style={{ borderColor: C.sky }}
        >
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-bold text-white mb-3" style={{ background: C.navy }}>
                {company.name?.charAt(0) || '?'}
            </div>
            <p className="font-semibold text-sm" style={{ color: C.navy }}>{company.name}</p>
            <p className="text-xs mt-1" style={{ color: C.teal }}>{company.industry || 'Technology'}</p>
            <p className="text-xs mt-2 font-medium" style={{ color: C.teal }}>
                {company.jobCount || 0} open roles
            </p>
        </Link>
    );
}

/* ─── main component ─────────────────────────────────────────────── */
export default function Home() {
    const { user, isAuthenticated, isNewUser } = useAuthStore();
    const navigate = useNavigate();

    const [searchQuery, setSearchQuery] = useState('');
    const [searchLocation, setSearchLocation] = useState('');
    const [latestJobs, setLatestJobs] = useState([]);
    const [companies, setCompanies] = useState([]);
    const [loadingJobs, setLoadingJobs] = useState(true);
    const [loadingCompanies, setLoadingCompanies] = useState(true);
    const [activeCategory, setActiveCategory] = useState(null);

    /* fetch latest jobs */
    useEffect(() => {
        axios.get('/jobs?limit=6&sort=latest')
            .then(r => {
                const d = r.data;
                const arr = Array.isArray(d) ? d
                    : Array.isArray(d?.jobs) ? d.jobs
                        : Array.isArray(d?.data) ? d.data
                            : [];
                setLatestJobs(arr);
            })
            .catch(() => setLatestJobs([]))
            .finally(() => setLoadingJobs(false));
    }, []);

    /* fetch featured companies */
    useEffect(() => {
        axios.get('/api/companies?limit=8')
            .then(r => {
                const d = r.data;
                const arr = Array.isArray(d) ? d
                    : Array.isArray(d?.companies) ? d.companies
                        : Array.isArray(d?.data) ? d.data
                            : [];
                setCompanies(arr);
            })
            .catch(() => setCompanies([]))
            .finally(() => setLoadingCompanies(false));
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        const params = new URLSearchParams();
        if (searchQuery) params.set('search', searchQuery);
        if (searchLocation) params.set('location', searchLocation);
        if (activeCategory) params.set('category', activeCategory);
        navigate(`/jobs?${params.toString()}`);
    };

    /* ── skeleton ── */
    const JobSkeleton = () => (
        <div className="bg-white rounded-2xl p-5 border animate-pulse" style={{ borderColor: C.sky }}>
            <div className="flex items-start justify-between mb-3">
                <div className="w-11 h-11 rounded-xl" style={{ background: C.sky }} />
                <div className="w-20 h-6 rounded-full" style={{ background: C.sky }} />
            </div>
            <div className="h-4 rounded mb-2" style={{ background: C.sky, width: '70%' }} />
            <div className="h-3 rounded mb-4" style={{ background: C.beige, width: '50%' }} />
            <div className="flex gap-2">
                {[1, 2, 3].map(i => <div key={i} className="h-5 w-16 rounded-md" style={{ background: C.beige }} />)}
            </div>
        </div>
    );

    const CompanySkeleton = () => (
        <div className="bg-white rounded-2xl p-6 border animate-pulse flex flex-col items-center" style={{ borderColor: C.sky }}>
            <div className="w-14 h-14 rounded-2xl mb-3" style={{ background: C.sky }} />
            <div className="h-3 w-24 rounded mb-2" style={{ background: C.sky }} />
            <div className="h-3 w-16 rounded" style={{ background: C.beige }} />
        </div>
    );

    return (
        <div className="min-h-screen" style={{ background: C.beige, fontFamily: "'Sora', 'DM Sans', sans-serif" }}>

            {/* ══════════════════════════════════════════
          HERO
      ══════════════════════════════════════════ */}
            <section
                className="relative overflow-hidden"
                style={{ background: `linear-gradient(135deg, ${C.navy} 0%, ${C.teal} 100%)`, minHeight: '92vh', display: 'flex', alignItems: 'center' }}
            >
                {/* background blobs */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full opacity-20" style={{ background: C.sky, filter: 'blur(80px)' }} />
                    <div className="absolute -bottom-32 -left-24 w-80 h-80 rounded-full opacity-15" style={{ background: C.teal, filter: 'blur(60px)' }} />
                    {/* dot grid */}
                    <svg className="absolute inset-0 w-full h-full opacity-5" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <pattern id="dots" x="0" y="0" width="32" height="32" patternUnits="userSpaceOnUse">
                                <circle cx="2" cy="2" r="1.5" fill="white" />
                            </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill="url(#dots)" />
                    </svg>
                </div>

                <div className="relative z-10 max-w-6xl mx-auto px-4 py-20 w-full">
                    <div className="max-w-3xl mx-auto text-center">

                        {/* badge */}
                        <div
                            style={{
                                background: 'rgba(200,217,230,0.15)',
                                borderColor: 'rgba(200,217,230,0.3)',
                                color: C.sky,
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '8px',
                                fontSize: '0.875rem',
                                fontWeight: '500',
                                padding: '8px 20px',
                                borderRadius: '9999px',
                                marginBottom: '2rem',
                                border: '1px solid rgba(200,217,230,0.3)',
                            }}
                        >
                            <span>✨</span> AI-Powered Career Platform
                        </div>

                        {/* headline */}
                        <h1
                            className="font-bold leading-tight mb-6"
                            style={{ fontSize: 'clamp(2.2rem, 5vw, 3.8rem)', color: C.white, lineHeight: 1.15 }}
                        >
                            Find Your Dream Job
                            <br />
                            <span style={{ color: C.sky }}>Bridge the Skill Gap</span>
                            <br />
                            with AI
                        </h1>

                        <p className="mb-10 text-lg" style={{ color: 'rgba(200,217,230,0.85)', maxWidth: '560px', margin: '0 auto 2.5rem' }}>
                            SkillBridge analyses your resume against any job, shows you exactly what's missing, and gives you a personalized roadmap to get hired faster.
                        </p>

                        {/* ── search bar ── */}
                        <form onSubmit={handleSearch}>
                            <div
                                className="flex flex-col sm:flex-row gap-2 p-2 rounded-2xl shadow-2xl"
                                style={{ background: C.white, maxWidth: '680px', margin: '0 auto' }}
                            >
                                <div className="flex items-center gap-2 flex-1 px-4">
                                    <span className="text-lg">🔍</span>
                                    <input
                                        type="text"
                                        placeholder="Job title, skills, or keyword..."
                                        value={searchQuery}
                                        onChange={e => setSearchQuery(e.target.value)}
                                        className="flex-1 outline-none text-sm bg-transparent"
                                        style={{ color: C.navy }}
                                    />
                                </div>
                                <div className="w-px hidden sm:block" style={{ background: C.sky }} />
                                <div className="flex items-center gap-2 flex-1 px-4">
                                    <span className="text-lg">📍</span>
                                    <input
                                        type="text"
                                        placeholder="City or Remote..."
                                        value={searchLocation}
                                        onChange={e => setSearchLocation(e.target.value)}
                                        className="flex-1 outline-none text-sm bg-transparent"
                                        style={{ color: C.navy }}
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="px-7 py-3 rounded-xl font-semibold text-sm transition-all duration-200 hover:opacity-90 hover:shadow-lg active:scale-95"
                                    style={{ background: C.navy, color: C.white, whiteSpace: 'nowrap' }}
                                >
                                    Search Jobs
                                </button>
                            </div>
                        </form>

                        {/* popular searches */}
                        <div className="mt-5 flex flex-wrap gap-2 justify-center">
                            <span className="text-sm" style={{ color: 'rgba(200,217,230,0.6)' }}>Popular:</span>
                            {['React Developer', 'Data Analyst', 'UI/UX Designer', 'Python', 'Remote'].map(t => (
                                <button
                                    key={t}
                                    onClick={() => { setSearchQuery(t); }}
                                    className="text-sm px-3 py-1 rounded-full border transition-all hover:opacity-80"
                                    style={{ borderColor: 'rgba(200,217,230,0.3)', color: C.sky, background: 'rgba(200,217,230,0.08)' }}
                                >
                                    {t}
                                </button>
                            ))}
                        </div>

                        {/* CTA buttons — only when not logged in */}
                        {!isAuthenticated && (
                            <div className="mt-10 flex gap-4 justify-center flex-wrap">
                                <Link to="/register"
                                    className="px-8 py-3.5 rounded-xl font-semibold transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
                                    style={{ background: C.sky, color: C.navy }}
                                >
                                    Get Started Free
                                </Link>
                                <Link to="/jobs"
                                    className="px-8 py-3.5 rounded-xl font-semibold border transition-all duration-200 hover:-translate-y-1"
                                    style={{ borderColor: 'rgba(200,217,230,0.4)', color: C.sky }}
                                >
                                    Browse Jobs →
                                </Link>
                            </div>
                        )}

                        {/* welcome card — when logged in */}
                        {isAuthenticated && (
                            <div
                                className="mt-10 rounded-2xl p-6 max-w-sm mx-auto border text-left"
                                style={{ background: 'rgba(200,217,230,0.12)', borderColor: 'rgba(200,217,230,0.25)' }}
                            >
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold" style={{ background: C.teal, color: C.white }}>
                                        {user?.name?.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="text-sm" style={{ color: 'rgba(200,217,230,0.7)' }}>
                                            {isNewUser ? 'Welcome to SkillBridge 🎉' : 'Welcome back 👋'}
                                        </p>
                                        <p className="font-bold text-lg" style={{ color: C.white }}>{user?.name}</p>
                                        <p className="text-sm capitalize" style={{ color: C.sky }}>{user?.role}</p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Link to="/jobs" className="flex-1 text-center py-2.5 rounded-xl text-sm font-medium transition-all hover:opacity-90" style={{ background: C.teal, color: C.white }}>
                                        Browse Jobs
                                    </Link>
                                    {user?.role === 'jobseeker' && (
                                        <Link to="/profile" className="flex-1 text-center py-2.5 rounded-xl text-sm font-medium border transition-all hover:opacity-80" style={{ borderColor: 'rgba(200,217,230,0.3)', color: C.sky }}>
                                            My Profile
                                        </Link>
                                    )}
                                    {(user?.role === 'recruiter' || user?.role === 'admin') && (
                                        <Link to="/recruiter-dashboard" className="flex-1 text-center py-2.5 rounded-xl text-sm font-medium border transition-all hover:opacity-80" style={{ borderColor: 'rgba(200,217,230,0.3)', color: C.sky }}>
                                            Dashboard
                                        </Link>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* wave divider */}
                <div className="absolute bottom-0 left-0 right-0">
                    <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" style={{ width: '100%', height: '60px' }}>
                        <path d="M0 60L60 50C120 40 240 20 360 15C480 10 600 20 720 28C840 36 960 40 1080 38C1200 36 1320 28 1380 24L1440 20V60H0Z" fill={C.beige} />
                    </svg>
                </div>
            </section>

            {/* ══════════════════════════════════════════
          STATS
      ══════════════════════════════════════════ */}
            <section className="py-14 px-4" style={{ background: C.beige }}>
                <div className="max-w-5xl mx-auto">
                    <AnimatedSection>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                            {STATS.map((s, i) => (
                                <AnimatedSection key={i} delay={i * 80}>
                                    <div className="text-center bg-white rounded-2xl py-7 px-4 shadow-sm border" style={{ borderColor: C.sky }}>
                                        <div className="text-3xl mb-2">{s.icon}</div>
                                        <p className="text-3xl font-bold mb-1" style={{ color: C.navy }}>{s.number}</p>
                                        <p className="text-sm" style={{ color: C.teal }}>{s.label}</p>
                                    </div>
                                </AnimatedSection>
                            ))}
                        </div>
                    </AnimatedSection>
                </div>
            </section>

            {/* ══════════════════════════════════════════
          JOB CATEGORIES
      ══════════════════════════════════════════ */}
            <section className="py-16 px-4" style={{ background: C.white }}>
                <div className="max-w-5xl mx-auto">
                    <AnimatedSection>
                        <div className="text-center mb-10">
                            <p className="text-sm font-semibold uppercase tracking-widest mb-2" style={{ color: C.teal }}>Explore</p>
                            <h2 className="text-3xl font-bold" style={{ color: C.navy }}>Browse by Category</h2>
                        </div>
                    </AnimatedSection>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {CATEGORIES.map((cat, i) => (
                            <AnimatedSection key={i} delay={i * 60}>
                                <button
                                    onClick={() => { setActiveCategory(cat.label); navigate(`/jobs?category=${cat.label}`); }}
                                    className="w-full group rounded-2xl p-5 text-left border transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                                    style={{
                                        borderColor: activeCategory === cat.label ? C.teal : C.sky,
                                        background: activeCategory === cat.label ? C.sky : C.beige,
                                    }}
                                >
                                    <span className="text-3xl block mb-3">{cat.icon}</span>
                                    <p className="font-semibold text-sm" style={{ color: C.navy }}>{cat.label}</p>
                                    <p className="text-xs mt-1" style={{ color: C.teal }}>{cat.count}</p>
                                </button>
                            </AnimatedSection>
                        ))}
                    </div>
                </div>
            </section>

            {/* ══════════════════════════════════════════
          LATEST JOBS
      ══════════════════════════════════════════ */}
            <section className="py-16 px-4" style={{ background: C.beige }}>
                <div className="max-w-5xl mx-auto">
                    <AnimatedSection>
                        <div className="flex items-end justify-between mb-10">
                            <div>
                                <p className="text-sm font-semibold uppercase tracking-widest mb-2" style={{ color: C.teal }}>Fresh Opportunities</p>
                                <h2 className="text-3xl font-bold" style={{ color: C.navy }}>Latest Jobs</h2>
                            </div>
                            <Link to="/jobs" className="text-sm font-semibold hover:opacity-70 transition-opacity" style={{ color: C.teal }}>
                                View all →
                            </Link>
                        </div>
                    </AnimatedSection>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {loadingJobs
                            ? Array(6).fill(0).map((_, i) => <JobSkeleton key={i} />)
                            : latestJobs.length > 0
                                ? latestJobs.map((job, i) => (
                                    <AnimatedSection key={job._id} delay={i * 70}>
                                        <JobCard job={job} />
                                    </AnimatedSection>
                                ))
                                : (
                                    <div className="col-span-3 text-center py-16">
                                        <p className="text-5xl mb-4">💼</p>
                                        <p className="font-semibold" style={{ color: C.navy }}>No jobs posted yet</p>
                                        <p className="text-sm mt-1" style={{ color: C.teal }}>Check back soon!</p>
                                    </div>
                                )
                        }
                    </div>

                    <AnimatedSection delay={200}>
                        <div className="text-center mt-10">
                            <Link
                                to="/jobs"
                                className="inline-block px-8 py-3.5 rounded-xl font-semibold transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
                                style={{ background: C.navy, color: C.white }}
                            >
                                Browse All Jobs
                            </Link>
                        </div>
                    </AnimatedSection>
                </div>
            </section>

            {/* ══════════════════════════════════════════
          AI FEATURE HIGHLIGHT
      ══════════════════════════════════════════ */}
            <section className="py-16 px-4" style={{ background: C.white }}>
                <div className="max-w-5xl mx-auto">
                    <AnimatedSection>
                        <div
                            className="rounded-3xl overflow-hidden"
                            style={{ background: `linear-gradient(135deg, ${C.navy} 0%, ${C.teal} 100%)` }}
                        >
                            <div className="grid md:grid-cols-2 gap-0">
                                {/* left */}
                                <div className="p-10 md:p-14">
                                    <div className="inline-block text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-6" style={{ background: 'rgba(200,217,230,0.2)', color: C.sky }}>
                                        ✨ AI-Powered
                                    </div>
                                    <h2 className="text-3xl font-bold mb-4" style={{ color: C.white, lineHeight: 1.3 }}>
                                        Know Exactly What's Missing Before You Apply
                                    </h2>
                                    <p className="mb-8 text-base" style={{ color: 'rgba(200,217,230,0.8)' }}>
                                        Our Gemini AI compares your resume against any job description and gives you a detailed skill gap report with a personalized learning roadmap.
                                    </p>
                                    <div className="space-y-3 mb-8">
                                        {[
                                            '📋 Instant resume vs JD analysis',
                                            '🧠 AI mock interview with real feedback',
                                            '🗺️ Personalized learning roadmap',
                                            '📈 ATS compatibility score',
                                        ].map((item, i) => (
                                            <div key={i} className="flex items-center gap-3">
                                                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: C.sky }} />
                                                <span className="text-sm" style={{ color: 'rgba(200,217,230,0.9)' }}>{item}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <Link
                                        to="/jobs"
                                        className="inline-block px-7 py-3 rounded-xl font-semibold text-sm transition-all hover:-translate-y-0.5 hover:shadow-lg"
                                        style={{ background: C.sky, color: C.navy }}
                                    >
                                        Try AI Analysis →
                                    </Link>
                                </div>

                                {/* right — decorative card */}
                                <div className="hidden md:flex items-center justify-center p-10" style={{ background: 'rgba(0,0,0,0.1)' }}>
                                    <div className="w-full max-w-xs space-y-3">
                                        {/* mock skill gap card */}
                                        <div className="rounded-2xl p-5" style={{ background: 'rgba(200,217,230,0.15)', border: '1px solid rgba(200,217,230,0.2)' }}>
                                            <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: C.sky }}>Skill Match Score</p>
                                            <div className="flex items-end gap-2 mb-4">
                                                <p className="text-4xl font-bold" style={{ color: C.white }}>73%</p>
                                                <p className="text-sm mb-1" style={{ color: 'rgba(200,217,230,0.6)' }}>match</p>
                                            </div>
                                            <div className="space-y-2">
                                                {[
                                                    { skill: 'React.js', pct: 90 },
                                                    { skill: 'Node.js', pct: 70 },
                                                    { skill: 'AWS', pct: 30 },
                                                    { skill: 'Docker', pct: 20 },
                                                ].map((s, i) => (
                                                    <div key={i}>
                                                        <div className="flex justify-between mb-1">
                                                            <span className="text-xs" style={{ color: 'rgba(200,217,230,0.8)' }}>{s.skill}</span>
                                                            <span className="text-xs" style={{ color: C.sky }}>{s.pct}%</span>
                                                        </div>
                                                        <div className="h-1.5 rounded-full" style={{ background: 'rgba(200,217,230,0.15)' }}>
                                                            <div className="h-1.5 rounded-full transition-all" style={{ width: `${s.pct}%`, background: s.pct >= 70 ? '#56C596' : s.pct >= 40 ? C.sky : '#E07B6A' }} />
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="rounded-xl p-4 text-sm" style={{ background: 'rgba(200,217,230,0.1)', border: '1px solid rgba(200,217,230,0.15)', color: 'rgba(200,217,230,0.7)' }}>
                                            🗺️ Roadmap: Learn AWS Basics → Docker Fundamentals → Deploy on EC2
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </AnimatedSection>
                </div>
            </section>

            {/* ══════════════════════════════════════════
          FEATURED COMPANIES
      ══════════════════════════════════════════ */}
            <section className="py-16 px-4" style={{ background: C.beige }}>
                <div className="max-w-5xl mx-auto">
                    <AnimatedSection>
                        <div className="flex items-end justify-between mb-10">
                            <div>
                                <p className="text-sm font-semibold uppercase tracking-widest mb-2" style={{ color: C.teal }}>Top Employers</p>
                                <h2 className="text-3xl font-bold" style={{ color: C.navy }}>Featured Companies</h2>
                            </div>
                            <Link to="/companies" className="text-sm font-semibold hover:opacity-70 transition-opacity" style={{ color: C.teal }}>
                                View all →
                            </Link>
                        </div>
                    </AnimatedSection>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {loadingCompanies
                            ? Array(8).fill(0).map((_, i) => <CompanySkeleton key={i} />)
                            : companies.length > 0
                                ? companies.map((c, i) => (
                                    <AnimatedSection key={c._id} delay={i * 60}>
                                        <CompanyCard company={c} />
                                    </AnimatedSection>
                                ))
                                : Array(4).fill(0).map((_, i) => (
                                    <AnimatedSection key={i} delay={i * 60}>
                                        <div className="bg-white rounded-2xl p-6 border flex flex-col items-center text-center" style={{ borderColor: C.sky }}>
                                            <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-bold text-white mb-3" style={{ background: C.teal }}>
                                                {['G', 'M', 'A', 'F'][i]}
                                            </div>
                                            <p className="font-semibold text-sm" style={{ color: C.navy }}>{['Google', 'Microsoft', 'Amazon', 'Flipkart'][i]}</p>
                                            <p className="text-xs mt-1" style={{ color: C.teal }}>Technology</p>
                                            <p className="text-xs mt-2 font-medium" style={{ color: C.teal }}>Coming soon</p>
                                        </div>
                                    </AnimatedSection>
                                ))
                        }
                    </div>
                </div>
            </section>

            {/* ══════════════════════════════════════════
          HOW IT WORKS
      ══════════════════════════════════════════ */}
            <section className="py-16 px-4" style={{ background: C.white }}>
                <div className="max-w-5xl mx-auto">
                    <AnimatedSection>
                        <div className="text-center mb-12">
                            <p className="text-sm font-semibold uppercase tracking-widest mb-2" style={{ color: C.teal }}>Simple Process</p>
                            <h2 className="text-3xl font-bold" style={{ color: C.navy }}>How SkillBridge Works</h2>
                        </div>
                    </AnimatedSection>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {HOW_IT_WORKS.map((step, i) => (
                            <AnimatedSection key={i} delay={i * 100}>
                                <div className="relative">
                                    {/* connector line */}
                                    {i < HOW_IT_WORKS.length - 1 && (
                                        <div className="hidden lg:block absolute top-8 left-full w-full h-px z-0" style={{ background: `linear-gradient(to right, ${C.sky}, transparent)` }} />
                                    )}
                                    <div className="relative z-10 text-center">
                                        <div
                                            className="w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-bold mx-auto mb-4"
                                            style={{ background: C.beige, color: C.navy, border: `2px solid ${C.sky}` }}
                                        >
                                            {step.step}
                                        </div>
                                        <h4 className="font-semibold mb-2" style={{ color: C.navy }}>{step.title}</h4>
                                        <p className="text-sm leading-relaxed" style={{ color: C.teal }}>{step.desc}</p>
                                    </div>
                                </div>
                            </AnimatedSection>
                        ))}
                    </div>
                </div>
            </section>

            {/* ══════════════════════════════════════════
          TESTIMONIALS
      ══════════════════════════════════════════ */}
            <section className="py-16 px-4" style={{ background: C.beige }}>
                <div className="max-w-5xl mx-auto">
                    <AnimatedSection>
                        <div className="text-center mb-12">
                            <p className="text-sm font-semibold uppercase tracking-widest mb-2" style={{ color: C.teal }}>Success Stories</p>
                            <h2 className="text-3xl font-bold" style={{ color: C.navy }}>People Who Got Hired</h2>
                        </div>
                    </AnimatedSection>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {TESTIMONIALS.map((t, i) => (
                            <AnimatedSection key={i} delay={i * 100}>
                                <div className="bg-white rounded-2xl p-6 border hover:shadow-md transition-all duration-300" style={{ borderColor: C.sky }}>
                                    {/* stars */}
                                    <div className="flex gap-1 mb-4">
                                        {Array(5).fill(0).map((_, s) => (
                                            <span key={s} style={{ color: '#F5A623' }}>★</span>
                                        ))}
                                    </div>
                                    <p className="text-sm leading-relaxed mb-5" style={{ color: C.teal }}>"{t.text}"</p>
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white" style={{ background: C.navy }}>
                                            {t.avatar}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-sm" style={{ color: C.navy }}>{t.name}</p>
                                            <p className="text-xs" style={{ color: C.teal }}>{t.role}</p>
                                        </div>
                                    </div>
                                </div>
                            </AnimatedSection>
                        ))}
                    </div>
                </div>
            </section>

            {/* ══════════════════════════════════════════
          BOTTOM CTA
      ══════════════════════════════════════════ */}
            {!isAuthenticated && (
                <section className="py-20 px-4" style={{ background: `linear-gradient(135deg, ${C.navy} 0%, ${C.teal} 100%)` }}>
                    <AnimatedSection>
                        <div className="max-w-2xl mx-auto text-center">
                            <h2 className="text-4xl font-bold mb-4" style={{ color: C.white }}>Ready to Get Hired?</h2>
                            <p className="text-lg mb-10" style={{ color: 'rgba(200,217,230,0.8)' }}>
                                Join 50,000+ job seekers who are using AI to land their dream jobs faster.
                            </p>
                            <div className="flex gap-4 justify-center flex-wrap">
                                <Link
                                    to="/register"
                                    className="px-9 py-4 rounded-xl font-bold text-base transition-all hover:-translate-y-1 hover:shadow-xl"
                                    style={{ background: C.sky, color: C.navy }}
                                >
                                    Create Free Account
                                </Link>
                                <Link
                                    to="/jobs"
                                    className="px-9 py-4 rounded-xl font-bold text-base border transition-all hover:-translate-y-1"
                                    style={{ borderColor: 'rgba(200,217,230,0.4)', color: C.sky }}
                                >
                                    Browse Jobs
                                </Link>
                            </div>
                        </div>
                    </AnimatedSection>
                </section>
            )}

            {/* ══════════════════════════════════════════
          FOOTER
      ══════════════════════════════════════════ */}
            <footer className="py-12 px-4" style={{ background: C.navy }}>
                <div className="max-w-5xl mx-auto">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
                        {/* brand */}
                        <div className="col-span-2 md:col-span-1">
                            <p className="text-xl font-bold mb-3" style={{ color: C.white }}>
                                Skill<span style={{ color: C.sky }}>Bridge</span>
                            </p>
                            <p className="text-sm leading-relaxed" style={{ color: 'rgba(200,217,230,0.6)' }}>
                                AI-powered job portal helping you bridge the gap between where you are and where you want to be.
                            </p>
                        </div>
                        {/* links */}
                        {[
                            { title: 'For Job Seekers', links: [['Browse Jobs', '/jobs'], ['Upload Resume', '/profile'], ['Skill Analysis', '/jobs'], ['Mock Interview', '/jobs']] },
                            { title: 'For Recruiters', links: [['Post a Job', '/post-job'], ['Dashboard', '/recruiter-dashboard'], ['View Applicants', '/recruiter-dashboard']] },
                            { title: 'Company', links: [['About Us', '/'], ['Contact', '/'], ['Privacy Policy', '/'], ['Terms', '/']] },
                        ].map((col, i) => (
                            <div key={i}>
                                <p className="font-semibold text-sm mb-4" style={{ color: C.sky }}>{col.title}</p>
                                <ul className="space-y-2">
                                    {col.links.map(([label, href], j) => (
                                        <li key={j}>
                                            <Link to={href} className="text-sm transition-opacity hover:opacity-100 opacity-60" style={{ color: C.sky }}>
                                                {label}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                    <div className="pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-3" style={{ borderColor: 'rgba(200,217,230,0.15)' }}>
                        <p className="text-sm" style={{ color: 'rgba(200,217,230,0.4)' }}>© 2026 SkillBridge. All rights reserved.</p>
                        <p className="text-sm" style={{ color: 'rgba(200,217,230,0.4)' }}>Built with ❤️ using MERN + Gemini AI</p>
                    </div>
                </div>
            </footer>

            {/* google font */}
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');
        * { font-family: 'Sora', sans-serif; }
      `}</style>
        </div>
    );
}
