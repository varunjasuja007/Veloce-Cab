import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    phone: { type: String, default: '+91 98765 00000' },
    role: { type: String, enum: ['rider', 'driver', 'admin'], default: 'rider' },
    driverProfile: {
      licenseNumber: { type: String, default: '' },
      vehicleType: { type: String, default: '' },
      vehicleModel: { type: String, default: '' },
      vehicleNumber: { type: String, default: '' },
      vehicleColor: { type: String, default: '' },
      city: { type: String, default: 'Delhi NCR' },
      isAvailable: { type: Boolean, default: true },
      isVerified: { type: Boolean, default: false },
    },
    avatar: { type: String, default: '' },
    rating: { type: Number, default: 4.92, min: 1, max: 5 },
    totalRides: { type: Number, default: 0 },
    totalSaved: { type: Number, default: 0 },
    preferences: {
      quietRide: { type: Boolean, default: false },
      acPreferred: { type: Boolean, default: true },
      musicVibe: { type: String, enum: ['ambient', 'lofi', 'silent', 'jazz'], default: 'ambient' },
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

export default mongoose.model('User', userSchema);
