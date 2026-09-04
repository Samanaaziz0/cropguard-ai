import mongoose from 'mongoose';

const fieldSchema = new mongoose.Schema(
  {
    // Account that owns this field — determines who can see it
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    // ── Farmer record (denormalized from the owner account so every
    //     alert/SMS/relief record stays a complete audit trail) ──
    farmerName: { type: String, required: true, trim: true },
    cnic: {
      type: String,
      required: true,
      match: [/^[0-9]{13}$/, 'CNIC must be 13 digits'],
    },
    phoneNumber: {
      type: String,
      required: true,
      match: [/^\+92[0-9]{10}$/, 'Phone must be a Pakistani mobile in E.164 format (+923XXXXXXXXX)'],
    },
    // ── Field details ──
    cropType: {
      type: String,
      enum: ['Wheat', 'Rice', 'Cotton', 'Sugarcane'],
      required: true,
    },
    plantingDate: { type: Date, required: true },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true }, // [lng, lat] GeoJSON order
      name: { type: String, default: null },
    },
    areaHectares: { type: Number, default: 4.2 },
    status: { type: String, enum: ['healthy', 'damaged'], default: 'healthy' },
    // Which 30-day story the generator produces for this field:
    //  'healthy' — stable field, "not damaged yet" (default for new fields)
    //  'drought' — drought event → damage detection → alert + relief + SMS
    scenario: { type: String, enum: ['healthy', 'drought'], default: 'healthy' },
    // ── Registration confirmation SMS record ──
    registrationSmsStatus: {
      type: String,
      enum: ['pending', 'sent', 'simulated', 'failed'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

// Geospatial index — enables $near / geo queries later
fieldSchema.index({ location: '2dsphere' });

const Field = mongoose.model('Field', fieldSchema);
export default Field;
