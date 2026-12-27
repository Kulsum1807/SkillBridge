import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Protect authenticated routes
export const protect = async (req, res, next) => {
    try {
        const token = req.cookies.token;

        if (!token) {
            return res.status(401).json({
                message: 'Not authorized, please login',
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const user = await User.findById(decoded.id)
            .select('_id role isActive');

        if (!user) {
            return res.status(401).json({
                message: 'User no longer exists',
            });
        }

        if (user.isActive === false) {
            return res.status(403).json({
                message: 'Your account has been deactivated',
            });
        }

        req.user = {
            id: user._id.toString(),
            role: user.role,
        };

        next();

    } catch (error) {
        return res.status(401).json({
            message: 'Invalid or expired token, please login again',
        });
    }
};

// Role-based authorization
export const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({
                message: 'Access denied',
            });
        }

        next();
    };
};