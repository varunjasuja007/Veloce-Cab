import express from 'express';
import User from '../models/User.js';
import { protect, signToken } from '../middleware/auth.js';

const router = express.Router();

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    rating: user.rating,
    totalRides: user.totalRides,
    totalSaved: user.totalSaved,
    preferences: user.preferences,
    driverProfile: user.driverProfile,
  };
}

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone, role = 'rider', driverProfile } = req.body;
    if (!['rider', 'driver'].includes(role)) return res.status(400).json({ message: 'Invalid account type.' });
    if (role === 'driver' && (!driverProfile?.licenseNumber || !driverProfile?.vehicleModel || !driverProfile?.vehicleNumber || !driverProfile?.vehicleColor)) {
      return res.status(400).json({ message: 'Driver license and complete vehicle details are required.' });
    }
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }
    const user = await User.create({ name, email, password, phone, role, ...(role === 'driver' ? { driverProfile: { ...driverProfile, isAvailable: true, isVerified: false } } : {}) });
    const token = signToken(user._id);
    return res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    const token = signToken(user._id);
    return res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// One-click demo rider sign-in for instant exploration
router.post('/demo', async (_req, res) => {
  try {
    let user = await User.findOne({ email: 'aria@veloce.cab' });
    if (!user) {
      user = await User.create({
        name: 'Aria Chen',
        email: 'aria@veloce.cab',
        password: 'veloce123',
        phone: '+91 98765 43210',
        rating: 4.96,
        totalRides: 14,
        totalSaved: 142.8,
        preferences: { quietRide: true, acPreferred: true, musicVibe: 'ambient' },
      });
    }
    const token = signToken(user._id);
    return res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// Public directory of driver-registered vehicles. Unverified drivers are marked clearly.
router.get('/drivers', async (_req, res) => {
  try {
    const drivers = await User.find({ role: 'driver', 'driverProfile.isAvailable': true })
      .select('name phone rating totalRides driverProfile createdAt').lean();
    return res.json({ drivers });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.get('/me', protect, (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

router.patch('/preferences', protect, async (req, res) => {
  try {
    const { quietRide, acPreferred, musicVibe } = req.body;
    req.user.preferences = {
      quietRide: quietRide ?? req.user.preferences.quietRide,
      acPreferred: acPreferred ?? req.user.preferences.acPreferred,
      musicVibe: musicVibe ?? req.user.preferences.musicVibe,
    };
    await req.user.save();
    return res.json({ user: sanitizeUser(req.user) });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

export default router;
