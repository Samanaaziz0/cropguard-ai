import mongoose from 'mongoose';

/**
 * Farmer account — one person, many fields.
 * CNIC is the unique national identifier and doubles as the login name;
 * every field registered by this account references it (owner), so each
 * farmer only ever sees their own fields.
 */
const userSchema = new mongoose.Schema(
  {
    farmerName: { type: String, required: true, trim: true },
    cnic: {
      type: String,
      required: true,
      unique: true,
      index: true,
      match: [/^[0-9]{13}$/, 'CNIC must be 13 digits'],
    },
    phoneNumber: {
      type: String,
      required: true,
      match: [/^\+92[0-9]{10}$/, 'Phone must be a Pakistani mobile in E.164 format (+923XXXXXXXXX)'],
    },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

const User = mongoose.model('User', userSchema);
export default User;
