import express from 'express';
import Ride from '../models/Ride.js';
import Booking from '../models/Booking.js';
import VehicleTier from '../models/Vehicle.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import {
  CITY_HUBS,
  DRIVER_ROSTER,
  VEHICLE_TIERS,
  calculateFareQuote,
  calculateRouteMetrics,
  generateCode,
  generateOtp,
  getHubById,
} from '../utils/pricing.js';

const router = express.Router();

router.get('/meta', async (_req, res) => {
  try {
    let tiers = await VehicleTier.find().sort({ baseFare: 1 });
    if (!tiers.length) tiers = VEHICLE_TIERS;
    return res.json({ hubs: CITY_HUBS, tiers });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// Quotes are for a single cab booking. Sharing is enabled after the booking is created.
router.post('/quote', async (req, res) => {
  try {
    const { pickupId, dropoffId } = req.body;
    const pickup = getHubById(pickupId);
    const dropoff = getHubById(dropoffId);
    if (pickup.id === dropoff.id) {
      return res.status(400).json({ message: 'Pickup and destination must be different hubs.' });
    }
    const metrics = calculateRouteMetrics(pickup, dropoff);
    const dbTiers = await VehicleTier.find().sort({ baseFare: 1 });
    const tiers = dbTiers.length ? dbTiers : VEHICLE_TIERS;
    const quotes = tiers.map((tier) => ({
      tierId: tier.tierId,
      name: tier.name,
      tagline: tier.tagline,
      category: tier.category,
      etaMinutes: tier.etaMinutes,
      features: tier.features,
      accentColor: tier.accentColor,
      privateQuote: calculateFareQuote({ tier, distanceKm: metrics.distanceKm }),
    }));
    return res.json({ pickup, dropoff, ...metrics, quotes });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// Authenticated list of rides whose owner has explicitly enabled sharing.
router.get('/shared', protect, async (req, res) => {
  try {
    const { pickupId, dropoffId } = req.query;
    const query = {
      shareEnabled: true,
      status: { $in: ['open', 'driver_assigned'] },
    };
    if (pickupId) query['pickup.hubId'] = pickupId;
    if (dropoffId) query['dropoff.hubId'] = dropoffId;

    const rides = await Ride.find(query)
      .populate('createdBy', 'name rating')
      .sort({ departureTime: 1 })
      .lean();

    const enriched = rides.map((ride) => {
      const acceptedRequests = ride.shareRequests?.filter((request) => request.status === 'accepted') || [];
      const myRequest = ride.shareRequests?.find((request) => request.user?.toString() === req.user._id.toString());
      const { otpPin, shareRequests, createdBy, driver, coRiders, ...safeRide } = ride;
      return {
        ...safeRide,
        hostName: createdBy?.name || coRiders?.[0]?.name || 'VELOCE rider',
        isOwnRide: createdBy?._id?.toString() === req.user._id.toString(),
        myRequestStatus: myRequest?.status || null,
        acceptedRiders: acceptedRequests.length,
        driver: {
          name: driver?.name,
          rating: driver?.rating,
          trips: driver?.trips,
          carModel: driver?.carModel,
          carColor: driver?.carColor,
          avatarInitials: driver?.avatarInitials,
        },
        coRiders: (coRiders || []).map(({ userId, ...rider }) => rider),
        estimatedSharedFare: Number((ride.baseSoloFare / (2 + acceptedRequests.length)).toFixed(2)),
        routeMatch: pickupId && dropoffId && ride.pickup.hubId === pickupId && ride.dropoff.hubId === dropoffId ? 100 : 85,
      };
    });
    return res.json({ rides: enriched });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// Create a private cab booking. The rider can choose to share it afterwards.
router.post('/book', protect, async (req, res) => {
  try {
    const {
      pickupId,
      dropoffId,
      tierId = 'executive-sedan',
      paymentMethod = 'UPI',
      quietRide = false,
      notes = '',
      departureOffsetMin = 5,
    } = req.body;

    const pickup = getHubById(pickupId);
    const dropoff = getHubById(dropoffId);
    if (pickup.id === dropoff.id) {
      return res.status(400).json({ message: 'Please choose two distinct hubs for your trip.' });
    }

    const dbTiers = await VehicleTier.find();
    const tiers = dbTiers.length ? dbTiers : VEHICLE_TIERS;
    const tier = tiers.find((item) => item.tierId === tierId) || tiers[0];
    const metrics = calculateRouteMetrics(pickup, dropoff);
    const quote = calculateFareQuote({ tier, distanceKm: metrics.distanceKm });

    const registeredDriver = await User.findOne({ role: 'driver', 'driverProfile.isAvailable': true }).sort({ createdAt: 1 });
    const driver = registeredDriver
      ? {
          name: registeredDriver.name,
          rating: registeredDriver.rating || 5,
          trips: registeredDriver.totalRides || 0,
          carModel: registeredDriver.driverProfile.vehicleModel,
          carColor: registeredDriver.driverProfile.vehicleColor,
          avatarInitials: registeredDriver.name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase(),
          plateNumber: registeredDriver.driverProfile.vehicleNumber,
          phone: registeredDriver.phone,
        }
      : DRIVER_ROSTER[Math.floor(Math.random() * DRIVER_ROSTER.length)];

    const initials = req.user.name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();
    const departureTime = new Date(Date.now() + Number(departureOffsetMin) * 60 * 1000);

    const ride = await Ride.create({
      rideCode: generateCode('VLC'),
      mode: 'private',
      shareEnabled: false,
      vehicleTier: tier.tierId,
      vehicleName: tier.name,
      plateNumber: driver.plateNumber,
      driver: {
        name: driver.name,
        rating: driver.rating,
        trips: driver.trips,
        carModel: driver.carModel,
        carColor: driver.carColor,
        avatarInitials: driver.avatarInitials,
        phone: driver.phone,
      },
      pickup: { hubId: pickup.id, name: pickup.name, zone: pickup.zone, coords: pickup.coords },
      dropoff: { hubId: dropoff.id, name: dropoff.name, zone: dropoff.zone, coords: dropoff.coords },
      distanceKm: metrics.distanceKm,
      durationMin: metrics.durationMin,
      baseSoloFare: quote.soloEquivalentFare,
      currentSharedFare: quote.soloEquivalentFare,
      departureTime,
      status: 'driver_assigned',
      otpPin: generateOtp(),
      preferences: { quietRide: Boolean(quietRide), luggageFriendly: true, verifiedPool: true },
      coRiders: [{
        userId: req.user._id,
        name: req.user.name,
        initials,
        pickupName: pickup.name,
        dropoffName: dropoff.name,
        rating: req.user.rating,
        badge: 'Ride Host',
      }],
      createdBy: req.user._id,
    });

    const booking = await Booking.create({
      bookingRef: generateCode('BK'),
      user: req.user._id,
      ride: ride._id,
      mode: 'private',
      soloEquivalentFare: quote.soloEquivalentFare,
      finalFare: quote.totalPayable,
      savingsAmount: 0,
      pickupName: pickup.name,
      dropoffName: dropoff.name,
      paymentMethod,
      status: 'active',
      notes,
    });
    ride.hostBooking = booking._id;
    await ride.save();

    req.user.totalRides += 1;
    await req.user.save();

    const populated = await Booking.findById(booking._id).populate('ride');
    return res.status(201).json({ booking: populated, ride });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// Host turns sharing on/off for an already-booked private cab.
router.patch('/:rideId/share', protect, async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.rideId);
    if (!ride) return res.status(404).json({ message: 'Ride not found.' });
    if (!ride.createdBy || ride.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the person who booked this cab can change its sharing setting.' });
    }
    if (!['open', 'driver_assigned'].includes(ride.status)) {
      return res.status(400).json({ message: 'This ride can only be shared before the trip starts.' });
    }

    const enabled = req.body.enabled !== false;
    ride.shareEnabled = enabled;
    if (!enabled) {
      ride.shareRequests.forEach((request) => {
        if (request.status === 'pending') {
          request.status = 'rejected';
          request.respondedAt = new Date();
        }
      });
    }
    await ride.save();
    return res.json({ ride, message: enabled ? 'Your cab is now visible for ride sharing.' : 'Ride sharing has been turned off.' });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// Passenger asks to share the host's exact cab. No seat selection or seat counter.
router.post('/shared/:rideId/request', protect, async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.rideId);
    if (!ride || !ride.shareEnabled || !['open', 'driver_assigned'].includes(ride.status)) {
      return res.status(404).json({ message: 'This shared cab is no longer available.' });
    }
    if (ride.createdBy?.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot request to join your own cab.' });
    }

    const existing = ride.shareRequests.find((request) =>
      request.user.toString() === req.user._id.toString() && ['pending', 'accepted'].includes(request.status)
    );
    if (existing) {
      return res.status(409).json({ message: existing.status === 'pending' ? 'Your request is already waiting for approval.' : 'You are already part of this shared ride.' });
    }

    ride.shareRequests.push({
      user: req.user._id,
      name: req.user.name,
      status: 'pending',
      paymentMethod: req.body.paymentMethod || 'UPI',
      notes: req.body.notes || '',
    });
    await ride.save();
    return res.status(201).json({ message: 'Request sent. The cab owner will confirm or reject it.', rideId: ride._id });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// Host inbox + requester status updates. Frontend polls this endpoint for in-app notifications.
router.get('/notifications', protect, async (req, res) => {
  try {
    const rides = await Ride.find({
      $or: [{ createdBy: req.user._id }, { 'shareRequests.user': req.user._id }],
    }).populate('createdBy', 'name').lean();

    const incoming = [];
    const outgoing = [];
    rides.forEach((ride) => {
      (ride.shareRequests || []).forEach((request) => {
        const item = {
          requestId: request._id,
          rideId: ride._id,
          rideCode: ride.rideCode,
          pickup: ride.pickup.name,
          dropoff: ride.dropoff.name,
          departureTime: ride.departureTime,
          status: request.status,
          requesterName: request.name,
          hostName: ride.createdBy?.name || 'Ride host',
          createdAt: request.createdAt,
          respondedAt: request.respondedAt,
        };
        if (ride.createdBy?._id?.toString() === req.user._id.toString() && request.status === 'pending') incoming.push(item);
        if (request.user.toString() === req.user._id.toString()) outgoing.push(item);
      });
    });
    incoming.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    outgoing.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return res.json({ incoming, outgoing });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// Host accepts or rejects a pending request.
router.patch('/shared/:rideId/requests/:requestId/respond', protect, async (req, res) => {
  try {
    const { decision } = req.body;
    if (!['accepted', 'rejected'].includes(decision)) {
      return res.status(400).json({ message: 'Choose confirm or reject.' });
    }
    const ride = await Ride.findById(req.params.rideId);
    if (!ride) return res.status(404).json({ message: 'Ride not found.' });
    if (ride.createdBy?.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the cab owner can respond to this request.' });
    }
    const request = ride.shareRequests.id(req.params.requestId);
    if (!request) return res.status(404).json({ message: 'Sharing request not found.' });
    if (request.status !== 'pending') return res.status(409).json({ message: 'This request has already been handled.' });
    if (decision === 'accepted' && (!ride.shareEnabled || !['open', 'driver_assigned'].includes(ride.status))) {
      return res.status(400).json({ message: 'This cab is no longer accepting sharing requests.' });
    }

    request.status = decision;
    request.respondedAt = new Date();

    if (decision === 'accepted') {
      const initials = request.name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();
      ride.coRiders.push({
        userId: request.user,
        name: request.name,
        initials,
        pickupName: ride.pickup.name,
        dropoffName: ride.dropoff.name,
        badge: 'Confirmed Co-Rider',
      });

      const participantCount = Math.max(2, ride.coRiders.length);
      const sharedFare = Number((ride.baseSoloFare / participantCount).toFixed(2));
      const savingsAmount = Number(Math.max(0, ride.baseSoloFare - sharedFare).toFixed(2));

      // Recalculate the host and already-confirmed co-riders so everyone pays an equal share.
      await Booking.updateMany(
        { ride: ride._id, status: { $in: ['active', 'confirmed'] } },
        { $set: { finalFare: sharedFare, savingsAmount } }
      );

      const booking = await Booking.create({
        bookingRef: generateCode('BK'),
        user: request.user,
        ride: ride._id,
        mode: 'shared',
        soloEquivalentFare: ride.baseSoloFare,
        finalFare: sharedFare,
        savingsAmount,
        pickupName: ride.pickup.name,
        dropoffName: ride.dropoff.name,
        paymentMethod: request.paymentMethod || 'UPI',
        status: 'active',
        notes: request.notes || '',
      });
      request.booking = booking._id;
      await User.updateOne({ _id: request.user }, { $inc: { totalRides: 1, totalSaved: savingsAmount } });
      ride.currentSharedFare = sharedFare;
    }

    await ride.save();
    return res.json({ message: decision === 'accepted' ? 'Rider confirmed and added to your cab.' : 'Ride sharing request rejected.', ride });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// Advance live simulation status of a ride (for interactive tracking).
router.patch('/:rideId/advance', protect, async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.rideId);
    if (!ride) return res.status(404).json({ message: 'Ride not found.' });
    const isParticipant = ride.coRiders.some((rider) => rider.userId?.toString() === req.user._id.toString());
    if (!isParticipant) return res.status(403).json({ message: 'You are not part of this ride.' });

    const flow = ['open', 'driver_assigned', 'en_route', 'arrived', 'in_progress', 'completed'];
    const idx = flow.indexOf(ride.status);
    const nextStatus = idx >= 0 && idx < flow.length - 1 ? flow[idx + 1] : 'completed';
    ride.status = nextStatus;
    if (!['open', 'driver_assigned'].includes(nextStatus)) {
      ride.shareEnabled = false;
      ride.shareRequests.forEach((request) => {
        if (request.status === 'pending') {
          request.status = 'rejected';
          request.respondedAt = new Date();
        }
      });
    }
    await ride.save();
    if (nextStatus === 'completed') await Booking.updateMany({ ride: ride._id, status: 'active' }, { status: 'completed' });
    return res.json({ ride });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

export default router;
