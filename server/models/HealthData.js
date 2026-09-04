import mongoose from 'mongoose';

const healthDataSchema = new mongoose.Schema(
  {
    field: { type: mongoose.Schema.Types.ObjectId, ref: 'Field', required: true },
    date: { type: Date, required: true },
    ndvi: { type: Number, required: true, min: 0, max: 1 },
    rainfall: { type: Number, default: 0 }, // mm
    temperature: { type: Number, default: 0 }, // °C
  },
  { timestamps: true }
);

healthDataSchema.index({ field: 1, date: 1 });

const HealthData = mongoose.model('HealthData', healthDataSchema);
export default HealthData;
