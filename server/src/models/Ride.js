import mongoose from 'mongoose';

const stopSchema = new mongoose.Schema(
  {
    hubId: { type: String, required: true },
    name: { type: String, required: true },
    zone: { type: String, default: '' },
    coords: {
      x: { type: Number, required: true },
      y: { type: Number, required: true },
    },
  },
  { _id: false }
);

const shareRequestSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    status: { type: String, enum: ['pending', 'accepted', 'rejected', 'cancelled'], default: 'pending' },
    paymentMethod: { type: String, default: 'UPI' },
    notes: { type: String, default: '' },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', default: null },
    respondedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const rideSchema = new mongoose.Schema(
  {
    rideCode: { type: String, required: true, unique: true },
    mode: { type: String, enum: ['private', 'shared'], required: true },
    shareEnabled: { type: Boolean, default: false },
    shareRequests: [shareRequestSchema],
    hostBooking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', default: null },
    vehicleTier: { type: String, required: true },
    vehicleName: { type: String, required: true },
    plateNumber: { type: String, required: true },
    driver: {
      name: { type: String, required: true },
      rating: { type: Number, default: 4.95 },
      trips: { type: Number, default: 1420 },
      carModel: { type: String, required: true },
      carColor: { type: String, default: 'Obsidian Black' },
      avatarInitials: { type: String, default: 'VR' },
      phone: { type: String, default: '+91 98765 10001' },
    },
    pickup: { type: stopSchema, required: true },
    dropoff: { type: stopSchema, required: true },
    distanceKm: { type: Number, required: true },
    durationMin: { type: Number, required: true },
    baseSoloFare: { type: Number, required: true },
    currentSharedFare: { type: Number, default: 0 },
    departureTime: { type: Date, required: true },
    status: {
      type: String,
      enum: ['open', 'driver_assigned', 'en_route', 'arrived', 'in_progress', 'completed', 'cancelled'],
      default: 'open',
    },
    otpPin: { type: String, required: true },
    preferences: {
      quietRide: { type: Boolean, default: false },
      luggageFriendly: { type: Boolean, default: true },
      verifiedPool: { type: Boolean, default: true },
    },
    coRiders: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        name: { type: String, required: true },
        initials: { type: String, required: true },
        pickupName: { type: String, default: '' },
        dropoffName: { type: String, default: '' },
        rating: { type: Number, default: 4.9 },
        badge: { type: String, default: 'Verified Rider' },
      },
    ],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export default mongoose.model('Ride', rideSchema);
