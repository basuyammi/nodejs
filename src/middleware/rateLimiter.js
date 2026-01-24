const rateLimitMap = new Map();

const otpRateLimiter = (req, res, next) => {
    const ip = req.ip;
    const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
    const MAX_REQUESTS = 3;

    if (!rateLimitMap.has(ip)) {
        rateLimitMap.set(ip, { count: 1, startTime: Date.now() });
        return next();
    }

    const data = rateLimitMap.get(ip);

    // Reset window if expired
    if (Date.now() - data.startTime > WINDOW_MS) {
        data.count = 1;
        data.startTime = Date.now();
        rateLimitMap.set(ip, data);
        return next();
    }

    // Check limit
    if (data.count >= MAX_REQUESTS) {
        return res.status(429).json({
            success: false,
            message: 'Too many OTP requests. Please try again later.'
        });
    }

    // Increment
    data.count++;
    rateLimitMap.set(ip, data);
    next();
};

module.exports = otpRateLimiter;
