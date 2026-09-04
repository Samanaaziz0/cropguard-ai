import mongoose from 'mongoose';

const alertSchema = new mongoose.Schema(
  {
    field: { type: mongoose.Schema.Types.ObjectId, ref: 'Field', required: true },
    type: {
      type: String,
      enum: ['damage_detected', 'drought_warning'],
      default: 'damage_detected',
    },
    messageUr: { type: String, required: true },
    messageEn: { type: String, required: true },
    reliefAmount: { type: String, default: null },
    reliefTriggered: { type: Boolean, default: false },
    detectedAt: { type: Date, default: null },
    isRead: { type: Boolean, default: false },
    // ── SMS dispatch record ──
    smsStatus: {
      type: String,
      enum: ['pending', 'sent', 'simulated', 'failed'],
      default: 'pending',
    },
    smsTo: { type: String, default: null },
    smsSentAt: { type: Date, default: null },
  },
  { timestamps: true }
);

alertSchema.index({ field: 1, createdAt: -1 });

const Alert = mongoose.model('Alert', alertSchema);
export default Alert;
