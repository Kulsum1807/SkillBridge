import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import useAuthStore from '../store/authStore';

const Navbar = () => {
    const { user, isAuthenticated, logout } = useAuthStore();
    const navigate = useNavigate();
    const location = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;

    const navLink = (to, label) => (
        <Link
            to={to}
            className={`text-sm font-medium px-4 py-2 rounded-xl transition-all duration-200 ${isActive(to)
                    ? 'bg-chocolate text-coconut shadow-sm'
                    : 'text-chocolate/70 hover:text-chocolate hover:bg-honey'
                }`}
        >
            {label}
        </Link>
    );

    return (
        <nav className="bg-honey/95 backdrop-blur-md border-b border-chocolate/10 sticky top-0 z-50 shadow-sm animate-slide-down">
            <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">

                {/* Logo */}
                <Link to="/" className="flex items-center gap-2 group">
                    <span className="text-xl font-bold text-chocolate group-hover:text-placid transition-colors duration-200">
                        SkillBridge
                    </span>
                    <span className="text-lg group-hover:scale-110 transition-transform duration-200 inline-block">🌉</span>
                </Link>

                {/* Desktop Nav */}
                <div className="hidden md:flex items-center gap-1">
                    {navLink('/jobs', 'Browse Jobs')}
                    {isAuthenticated && user?.role === 'jobseeker' && navLink('/profile', 'My Profile')}
                    {isAuthenticated && (user?.role === 'recruiter' || user?.role === 'admin') && (
                        <>
                            {navLink('/recruiter-dashboard', 'Dashboard')}
                            {navLink('/post-job', 'Post Job')}
                        </>
                    )}
                    {isAuthenticated && user?.role === 'admin' && navLink('/admin', 'Admin')}
                </div>

                {/* Right side */}
                <div className="hidden md:flex items-center gap-3">
                    {!isAuthenticated ? (
                        <>
                            <Link
                                to="/login"
                                className="text-sm font-medium text-chocolate/70 hover:text-chocolate px-4 py-2 rounded-xl hover:bg-honey transition-all duration-200"
                            >
                                Sign In
                            </Link>
                            <Link
                                to="/register"
                                className="text-sm font-medium bg-chocolate hover:bg-chocolate/80 text-coconut px-5 py-2 rounded-xl transition-all duration-200 hover:shadow-md hover:-translate-y-0.5"
                            >
                                Get Started
                            </Link>
                        </>
                    ) : (
                        <div className="flex items-center gap-3">
                            <Link
                                to="/profile"
                                className="flex items-center gap-2 hover:bg-peach px-3 py-1.5 rounded-xl transition-all duration-200"
                            >
                                <div className="w-8 h-8 rounded-full bg-placid/30 flex items-center justify-center text-sm font-bold text-chocolate overflow-hidden border-2 border-placid/40">
                                    {user?.profilePic ? (
                                        <img src={user.profilePic} alt="" className="w-8 h-8 object-cover rounded-full" />
                                    ) : (
                                        user?.name?.charAt(0)
                                    )}
                                </div>
                                <span className="text-sm font-medium text-chocolate">{user?.name?.split(' ')[0]}</span>
                            </Link>
                            <button
                                onClick={handleLogout}
                                className="text-sm font-medium text-chocolate/60 hover:text-chocolate hover:bg-peach px-3 py-2 rounded-xl transition-all duration-200"
                            >
                                Logout
                            </button>
                        </div>
                    )}
                </div>

                {/* Mobile menu button */}
                <button
                    className="md:hidden p-2 rounded-xl hover:bg-peach text-chocolate transition-all duration-200"
                    onClick={() => setMenuOpen(!menuOpen)}
                >
                    {menuOpen ? '✕' : '☰'}
                </button>
            </div>

            {/* Mobile Menu */}
            {menuOpen && (
                <div className="md:hidden border-t border-chocolate/10 px-4 py-3 space-y-1 bg-honey animate-slide-down">
                    <Link to="/jobs" className="block text-sm text-chocolate/70 py-2 px-3 rounded-xl hover:bg-peach hover:text-chocolate transition-all" onClick={() => setMenuOpen(false)}>Browse Jobs</Link>
                    {isAuthenticated && user?.role === 'jobseeker' && (
                        <Link to="/profile" className="block text-sm text-chocolate/70 py-2 px-3 rounded-xl hover:bg-peach hover:text-chocolate transition-all" onClick={() => setMenuOpen(false)}>My Profile</Link>
                    )}
                    {isAuthenticated && (user?.role === 'recruiter' || user?.role === 'admin') && (
                        <>
                            <Link to="/recruiter-dashboard" className="block text-sm text-chocolate/70 py-2 px-3 rounded-xl hover:bg-peach hover:text-chocolate transition-all" onClick={() => setMenuOpen(false)}>Dashboard</Link>
                            <Link to="/post-job" className="block text-sm text-chocolate/70 py-2 px-3 rounded-xl hover:bg-peach hover:text-chocolate transition-all" onClick={() => setMenuOpen(false)}>Post Job</Link>
                        </>
                    )}
                    {isAuthenticated && user?.role === 'admin' && (
                        <Link to="/admin" className="block text-sm text-chocolate/70 py-2 px-3 rounded-xl hover:bg-peach hover:text-chocolate transition-all" onClick={() => setMenuOpen(false)}>Admin</Link>
                    )}
                    <div className="pt-2 border-t border-chocolate/10">
                        {!isAuthenticated ? (
                            <div className="flex gap-2">
                                <Link to="/login" className="flex-1 text-center text-sm border border-chocolate/30 text-chocolate py-2 rounded-xl hover:bg-peach transition-all" onClick={() => setMenuOpen(false)}>Sign In</Link>
                                <Link to="/register" className="flex-1 text-center text-sm bg-chocolate text-coconut py-2 rounded-xl hover:bg-chocolate/80 transition-all" onClick={() => setMenuOpen(false)}>Register</Link>
                            </div>
                        ) : (
                            <button onClick={() => { handleLogout(); setMenuOpen(false); }} className="w-full text-sm text-chocolate/60 py-2 hover:bg-peach rounded-xl transition-all">
                                Logout
                            </button>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Navbar;