import mongoose from 'mongoose';

const vehicleTierSchema = new mongoose.Schema(
  {
    tierId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    tagline: { type: String, required: true },
    category: { type: String, enum: ['compact', 'sedan', 'suv', 'ev-van'], required: true },
    shareEligible: { type: Boolean, default: true },
    baseFare: { type: Number, required: true },
    perKmRate: { type: Number, required: true },
    etaMinutes: { type: Number, default: 4 },
    features: [{ type: String }],
    accentColor: { type: String, default: '#D4AF37' },
  },
  { timestamps: true }
);

export default mongoose.model('VehicleTier', vehicleTierSchema);
