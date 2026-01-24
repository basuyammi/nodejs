const authService = require('./auth.service');

// Helper to set Cookie and send standardized response
const handleAuthResponse = (res, authData, statusCode = 200) => {
    const { user, accessToken, refreshToken } = authData;

    const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax'
    };

    const accessCookieOptions = {
        ...cookieOptions,
        expires: new Date(Date.now() + 15 * 60 * 1000) // 15 mins
    };

    const refreshCookieOptions = {
        ...cookieOptions,
        expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
    };

    res
        .status(statusCode)
        .cookie('accessToken', accessToken, accessCookieOptions)
        .cookie('refreshToken', refreshToken, refreshCookieOptions)
        .json({
            success: true,
            data: user // Tokens are now in cookies
        });
};

// @desc    Register User
const register = async (req, res) => {
    try {
        const authData = await authService.registerUser(req.body);
        handleAuthResponse(res, authData, 201);
    } catch (error) {
        res.status(error.message.includes('exists') ? 400 : 500).json({ success: false, message: error.message });
    }
};

// @desc    Login User
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const authData = await authService.loginUser(email, password);
        handleAuthResponse(res, authData, 200);
    } catch (error) {
        res.status(error.message === 'Invalid credentials' ? 401 : 500).json({ success: false, message: error.message });
    }
};

// @desc    Send OTP
const sendOtp = async (req, res) => {
    try {
        await authService.sendOtp(req.body.email);
        res.status(200).json({ success: true, message: 'OTP sent successfully' });
    } catch (error) {
        res.status(error.message === 'User not found' ? 404 : 500).json({ success: false, message: error.message });
    }
};

// @desc    Login with OTP
const loginWithOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;
        const authData = await authService.verifyOtp(email, otp);
        handleAuthResponse(res, authData, 200);
    } catch (error) {
        res.status(error.message.includes('Invalid') || error.message.includes('Expired') ? 400 : 500).json({ success: false, message: error.message });
    }
};

// @desc    Get Current User Profile
const getMe = async (req, res) => {
    try {
        const authData = await authService.prepareAuthResponse(req.user);
        handleAuthResponse(res, authData, 200);
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Refresh Token
const refreshToken = async (req, res) => {
    try {
        const token = req.cookies.refreshToken;
        if (!token) return res.status(401).json({ success: false, message: 'No Refresh Token' });

        const authData = await authService.refreshAuthToken(token);
        handleAuthResponse(res, authData, 200);
    } catch (error) {
        res.status(401).json({ success: false, message: 'Invalid Refresh Token' });
    }
};

// @desc    Forgot Password
const forgotPassword = async (req, res) => {
    try {
        await authService.forgotPassword(req.body.email);
        res.status(200).json({ success: true, message: 'Password reset OTP sent to your email' });
    } catch (error) {
        res.status(error.message === 'User not found' ? 404 : 500).json({ success: false, message: error.message });
    }
};

// @desc    Login/Register using Firebase Token (Not Configured)
const loginWithFirebase = async (req, res) => {
    res.status(501).json({ success: false, message: 'Firebase login not configured' });
};

// @desc    Logout User
const logout = async (req, res) => {
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');
    res.status(200).json({ success: true, message: 'Logged out successfully' });
};

module.exports = { register, login, sendOtp, loginWithOtp, loginWithFirebase, getMe, refreshToken, forgotPassword, logout };
