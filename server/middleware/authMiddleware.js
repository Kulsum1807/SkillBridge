import jwt from 'jsonwebtoken';

// ──────────────────────────────────────────
// 🔐 Protect Route — must be logged in
// ──────────────────────────────────────────
export const protect = (req, res, next) => {
    try {
        // 1. Get token from cookie
        const token = req.cookies.token;

        // 2. If no token, block the request
        if (!token) {
            return res.status(401).json({ message: 'Not authorized, please login' });
        }

        // 3. Verify the token is valid and not expired
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        // decoded will look like: { id: 'user123', role: 'jobseeker', iat: ..., exp: ... }

        // 4. Attach user info to request object
        // Now any controller after this middleware can access req.user
        req.user = decoded;

        // 5. Move to next middleware or controller
        next();

    } catch (error) {
        console.error('Auth middleware error:', error);
        res.status(401).json({ message: 'Token invalid or expired, please login again' });
    }
};

// ──────────────────────────────────────────
// 🔒 Authorize — role based access
// ──────────────────────────────────────────
export const authorize = (...roles) => {
    // This returns a middleware function
    // ...roles means we can pass multiple roles like authorize('admin', 'recruiter')
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                message: `Access denied. Only ${roles.join(', ')} can do this.`
            });
        }
        next();
    };
};