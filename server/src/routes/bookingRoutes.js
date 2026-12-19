import express from 'express';
import Booking from '../models/Booking.js';
import Ride from '../models/Ride.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Fetch authenticated user's bookings (newest first)
router.get('/my', protect, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('ride')
      .sort({ createdAt: -1 });
    return res.json({ bookings });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// Cancel a booking. If the host cancels, the whole cab is cancelled; if a co-rider cancels, remaining fares are recalculated.
router.patch('/:bookingId/cancel', protect, async (req, res) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.bookingId, user: req.user._id });
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });
    if (booking.status === 'completed' || booking.status === 'cancelled') {
      return res.status(400).json({ message: `Cannot cancel a ${booking.status} booking.` });
    }

    const ride = await Ride.findById(booking.ride);
    booking.status = 'cancelled';
    await booking.save();

    if (ride) {
      const isHost = ride.createdBy?.toString() === req.user._id.toString();
      if (isHost) {
        ride.status = 'cancelled';
        ride.shareEnabled = false;
        ride.shareRequests.forEach((request) => {
          if (request.status === 'pending') request.status = 'rejected';
          else if (request.status === 'accepted') request.status = 'cancelled';
          request.respondedAt = new Date();
        });
        await Booking.updateMany(
          { ride: ride._id, _id: { $ne: booking._id }, status: { $in: ['active', 'confirmed'] } },
          { status: 'cancelled' }
        );
      } else {
        ride.coRiders = ride.coRiders.filter((rider) => rider.userId?.toString() !== req.user._id.toString());
        const matchingRequest = ride.shareRequests.find((request) => request.user.toString() === req.user._id.toString() && request.status === 'accepted');
        if (matchingRequest) {
          matchingRequest.status = 'cancelled';
          matchingRequest.respondedAt = new Date();
        }
        const remainingCount = Math.max(1, ride.coRiders.length);
        const splitFare = Number((ride.baseSoloFare / remainingCount).toFixed(2));
        const savingsAmount = Number(Math.max(0, ride.baseSoloFare - splitFare).toFixed(2));
        await Booking.updateMany(
          { ride: ride._id, status: { $in: ['active', 'confirmed'] } },
          { $set: { finalFare: splitFare, savingsAmount } }
        );
        if (remainingCount === 1) {
          ride.shareEnabled = false;
          ride.currentSharedFare = ride.baseSoloFare;
        } else {
          ride.currentSharedFare = splitFare;
        }
      }
      await ride.save();
    }

    const populated = await Booking.findById(booking._id).populate('ride');
    return res.json({ booking: populated });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// Submit post-trip rating
router.patch('/:bookingId/rate', protect, async (req, res) => {
  try {
    const { rating } = req.body;
    const booking = await Booking.findOne({ _id: req.params.bookingId, user: req.user._id });
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });

    booking.riderRating = Math.min(5, Math.max(1, Number(rating) || 5));
    await booking.save();
    const populated = await Booking.findById(booking._id).populate('ride');
    return res.json({ booking: populated });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

export default router;
