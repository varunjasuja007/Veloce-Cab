import 'dotenv/config';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import VehicleTier from './models/Vehicle.js';
import Ride from './models/Ride.js';
import Booking from './models/Booking.js';
import {
  DRIVER_ROSTER,
  VEHICLE_TIERS,
  calculateFareQuote,
  calculateRouteMetrics,
  generateCode,
  generateOtp,
  getHubById,
} from './utils/pricing.js';

export async function ensureSeedData({ forceReset = false } = {}) {
  const existingTiers = await VehicleTier.countDocuments();
  if (forceReset || existingTiers === 0) {
    await VehicleTier.deleteMany({});
    await VehicleTier.insertMany(VEHICLE_TIERS);
  }

  let demoUser = await User.findOne({ email: 'aria@veloce.cab' });
  if (!demoUser) {
    demoUser = await User.create({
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

  const openSharedCount = await Ride.countDocuments({
    shareEnabled: true,
    status: { $in: ['open', 'driver_assigned'] },
  });

  if (forceReset || openSharedCount === 0) {
    if (forceReset) {
      await Ride.deleteMany({});
      await Booking.deleteMany({});
    }

    const samplePools = [
      { pickupId: 'igi-airport-t3', dropoffId: 'connaught-place', tierId: 'executive-sedan', driverIdx: 0, offsetMin: 6, quietRide: true },
      { pickupId: 'connaught-place', dropoffId: 'india-gate', tierId: 'veloce-pool-van', driverIdx: 3, offsetMin: 9, quietRide: false },
      { pickupId: 'cyber-hub', dropoffId: 'akshardham', tierId: 'veloce-go', driverIdx: 1, offsetMin: 4, quietRide: true },
      { pickupId: 'new-delhi-station', dropoffId: 'qutub-minar', tierId: 'luxe-suv', driverIdx: 2, offsetMin: 12, quietRide: false },
    ];

    for (const item of samplePools) {
      const pickup = getHubById(item.pickupId);
      const dropoff = getHubById(item.dropoffId);
      const tier = VEHICLE_TIERS.find((t) => t.tierId === item.tierId);
      const driver = DRIVER_ROSTER[item.driverIdx];
      const metrics = calculateRouteMetrics(pickup, dropoff);
      const quote = calculateFareQuote({ tier, distanceKm: metrics.distanceKm });

      const sampleRide = await Ride.create({
        rideCode: generateCode('VLC'),
        mode: 'private',
        shareEnabled: true,
        createdBy: demoUser._id,
        vehicleTier: tier.tierId,
        vehicleName: tier.name,
        plateNumber: driver.plateNumber,
        driver,
        pickup: { hubId: pickup.id, name: pickup.name, zone: pickup.zone, coords: pickup.coords },
        dropoff: { hubId: dropoff.id, name: dropoff.name, zone: dropoff.zone, coords: dropoff.coords },
        distanceKm: metrics.distanceKm,
        durationMin: metrics.durationMin,
        baseSoloFare: quote.soloEquivalentFare,
        currentSharedFare: Number((quote.totalPayable / 2).toFixed(2)),
        departureTime: new Date(Date.now() + item.offsetMin * 60 * 1000),
        status: 'open',
        otpPin: generateOtp(),
        preferences: { quietRide: item.quietRide, luggageFriendly: true, verifiedPool: true },
        coRiders: [{
          userId: demoUser._id,
          name: demoUser.name,
          initials: 'AC',
          pickupName: pickup.name,
          dropoffName: dropoff.name,
          rating: demoUser.rating,
          badge: 'Ride Host',
        }],
      });

      const hostBooking = await Booking.create({
        bookingRef: generateCode('BK'),
        user: demoUser._id,
        ride: sampleRide._id,
        mode: 'private',
        soloEquivalentFare: quote.soloEquivalentFare,
        finalFare: quote.totalPayable,
        savingsAmount: 0,
        pickupName: pickup.name,
        dropoffName: dropoff.name,
        paymentMethod: 'UPI',
        status: 'active',
      });
      sampleRide.hostBooking = hostBooking._id;
      await sampleRide.save();
      demoUser.totalRides += 1;
    }

    await demoUser.save();

    // Create one completed historical shared booking for demoUser so History has rich data immediately
    const pastPickup = getHubById('igi-airport-t3');
    const pastDropoff = getHubById('qutub-minar');
    const pastTier = VEHICLE_TIERS[1];
    const pastMetrics = calculateRouteMetrics(pastPickup, pastDropoff);
    const pastBaseQuote = calculateFareQuote({ tier: pastTier, distanceKm: pastMetrics.distanceKm });
    const pastQuote = {
      ...pastBaseQuote,
      totalPayable: Number((pastBaseQuote.totalPayable / 2).toFixed(2)),
      savingsAmount: Number((pastBaseQuote.totalPayable / 2).toFixed(2)),
    };

    const pastRide = await Ride.create({
      rideCode: generateCode('VLC'),
      mode: 'shared',
      vehicleTier: pastTier.tierId,
      vehicleName: pastTier.name,
      plateNumber: DRIVER_ROSTER[0].plateNumber,
      driver: DRIVER_ROSTER[0],
      pickup: { hubId: pastPickup.id, name: pastPickup.name, zone: pastPickup.zone, coords: pastPickup.coords },
      dropoff: { hubId: pastDropoff.id, name: pastDropoff.name, zone: pastDropoff.zone, coords: pastDropoff.coords },
      distanceKm: pastMetrics.distanceKm,
      durationMin: pastMetrics.durationMin,
      baseSoloFare: pastQuote.soloEquivalentFare,
      currentSharedFare: pastQuote.totalPayable,
      departureTime: new Date(Date.now() - 3 * 60 * 60 * 1000),
      status: 'completed',
      otpPin: '4829',
      preferences: { quietRide: true, luggageFriendly: true, verifiedPool: true },
      coRiders: [
        {
          userId: demoUser._id,
          name: demoUser.name,
          initials: 'AC',
          pickupName: pastPickup.name,
          dropoffName: pastDropoff.name,
          rating: 4.96,
          badge: 'Co-Rider',
        },
        {
          name: 'Claire Moreau',
          initials: 'CM',
          pickupName: pastPickup.name,
          dropoffName: pastDropoff.name,
          rating: 4.93,
          badge: 'Pool Host',
        },
      ],
    });

    await Booking.create({
      bookingRef: generateCode('BK'),
      user: demoUser._id,
      ride: pastRide._id,
      mode: 'shared',
      soloEquivalentFare: pastQuote.soloEquivalentFare,
      finalFare: pastQuote.totalPayable,
      savingsAmount: pastQuote.savingsAmount,
      pickupName: pastPickup.name,
      dropoffName: pastDropoff.name,
      paymentMethod: 'UPI',
      status: 'completed',
      riderRating: 5,
    });
  }
}

// Run standalone when executed via `npm run seed`
if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  connectDB()
    .then(async () => {
      await ensureSeedData({ forceReset: true });
      console.log('[Seed] Veloce database seeded successfully.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('[Seed] Failed:', err);
      process.exit(1);
    });
}
