import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    bookingRef: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    ride: { type: mongoose.Schema.Types.ObjectId, ref: 'Ride', required: true },
    mode: { type: String, enum: ['private', 'shared'], required: true },
    soloEquivalentFare: { type: Number, required: true },
    finalFare: { type: Number, required: true },
    savingsAmount: { type: Number, default: 0 },
    pickupName: { type: String, required: true },
    dropoffName: { type: String, required: true },
    paymentMethod: {
      type: String,
      enum: ['Veloce Wallet', 'UPI', 'Cash', 'Debit / Credit Card'],
      default: 'Veloce Wallet',
    },
    status: {
      type: String,
      enum: ['confirmed', 'active', 'completed', 'cancelled'],
      default: 'confirmed',
    },
    riderRating: { type: Number, min: 1, max: 5 },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Booking', bookingSchema);
