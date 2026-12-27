import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// ──────────────────────────────────────────
// 🔧 Helper — Generate JWT Token
// ──────────────────────────────────────────
const generateToken = (userId, role) => {
    return jwt.sign(
        { id: userId, role },           // payload — data we store inside token
        process.env.JWT_SECRET,         // secret key to sign the token
        { expiresIn: '7d' }             // token expires in 7 days
    );
};

// ──────────────────────────────────────────
// 📝 REGISTER
// ──────────────────────────────────────────
export const register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        const allowedRoles = ['jobseeker', 'recruiter', 'company'];
        const selectedRole = role || 'jobseeker';

        if (!allowedRoles.includes(selectedRole)) {
            return res.status(400).json({
                message: 'Invalid registration role',
            });
        }

        // 1. Check all fields are provided
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        // 2. Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'Email already registered' });
        }

        // 3. Encrypt the password
        // bcrypt adds a "salt" (random data) before hashing
        // 10 = salt rounds — higher means more secure but slower
        const hashedPassword = await bcrypt.hash(password, 10);

        // 4. Create new user in database
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: selectedRole,
        });

        // 5. Generate JWT token
        const token = generateToken(user._id, user.role);

        // 6. Send token as HTTP-only cookie (more secure than localStorage)
        res.cookie('token', token, {
            httpOnly: true,               // JS cannot access this cookie
            secure: process.env.NODE_ENV === 'production', // HTTPS only in production
            sameSite: 'strict',           // prevents CSRF attacks
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
        });

        // 7. Send response (never send password back!)
        res.status(201).json({
            success: true,
            message: 'Registration successful',
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        });

    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ message: 'Server error during registration' });
    }
};

// ──────────────────────────────────────────
// 🔐 LOGIN
// ──────────────────────────────────────────
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Check fields provided
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        // 2. Find user by email
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // 3. Compare password with hashed password in DB
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }
        if (user.isActive === false) {
            return res.status(403).json({
                message: 'Your account has been deactivated',
            });
        }

        // 4. Generate token
        const token = generateToken(user._id, user.role);

        // 5. Set cookie
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        // 6. Send response
        res.status(200).json({
            success: true,
            message: 'Login successful',
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error during login' });
    }
};

// ──────────────────────────────────────────
// 🚪 LOGOUT
// ──────────────────────────────────────────
export const logout = (req, res) => {
    // Simply clear the cookie
    res.clearCookie('token');
    res.status(200).json({ success: true, message: 'Logged out successfully' });
};

// ──────────────────────────────────────────
// 👤 GET CURRENT USER
// ──────────────────────────────────────────
export const getMe = async (req, res) => {
    try {
        // req.user is set by our auth middleware (we'll build that next)
        const user = await User.findById(req.user.id).select('-password');
        // .select('-password') means — give me everything EXCEPT the password

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.status(200).json({ success: true, user });

    } catch (error) {
        console.error('GetMe error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
