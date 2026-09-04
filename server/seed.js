import Field from './models/Field.js';
import HealthData from './models/HealthData.js';
import Alert from './models/Alert.js';
import User from './models/User.js';
import { hashPassword } from './services/authService.js';
import { buildDashboard } from './services/dashboardService.js';

// Judges can log in with this demo account from the login screen
export const DEMO_CREDENTIALS = {
  cnic: '3520212345671',
  password: 'demo1234',
};

/**
 * Seed the demo account (Muhammad Ali) with two fields — a Wheat field near
 * Lahore and a Cotton field near Multan — so the multi-field dashboard is
 * visible immediately. Skips seeding if accounts already exist, unless
 * force = true.
 */
export async function seedDemoData(force = false) {
  const count = await User.countDocuments();
  if (count > 0 && !force) return null;

  if (force) {
    await Promise.all([
      User.deleteMany({}),
      Field.deleteMany({}),
      HealthData.deleteMany({}),
      Alert.deleteMany({}),
    ]);
  }

  const demoUser = await User.create({
    farmerName: 'Muhammad Ali',
    cnic: DEMO_CREDENTIALS.cnic,
    phoneNumber: '+923001234567',
    passwordHash: hashPassword(DEMO_CREDENTIALS.password),
  });

  const plantingDate = new Date();
  plantingDate.setDate(plantingDate.getDate() - 80);

  const fields = await Field.create([
    {
      owner: demoUser._id,
      farmerName: demoUser.farmerName,
      cnic: demoUser.cnic,
      phoneNumber: demoUser.phoneNumber,
      cropType: 'Wheat',
      plantingDate,
      location: {
        type: 'Point',
        coordinates: [74.3587, 31.5204], // [lng, lat]
        name: 'Near Lahore, Punjab',
      },
      areaHectares: 4.2,
    },
    {
      owner: demoUser._id,
      farmerName: demoUser.farmerName,
      cnic: demoUser.cnic,
      phoneNumber: demoUser.phoneNumber,
      cropType: 'Cotton',
      plantingDate,
      location: {
        type: 'Point',
        coordinates: [71.4715, 30.1968],
        name: 'Near Multan, Punjab',
      },
      areaHectares: 6.8,
    },
  ]);

  // Build both dashboards so health data + stories exist right away
  const [lahore, multan] = await Promise.all(fields.map((f) => buildDashboard(f)));

  return {
    demoUser: { farmerName: demoUser.farmerName, cnic: DEMO_CREDENTIALS.cnic },
    fields: [lahore.field, multan.field],
  };
}

// Standalone run: `npm run seed` (forces a fresh demo account)
const isDirectRun = process.argv[1]?.endsWith('seed.js');
if (isDirectRun) {
  const { default: mongoose } = await import('mongoose');
  const { default: connectDB } = await import('./config/db.js');
  await connectDB();
  const payload = await seedDemoData(true);
  console.log(`Seeded demo account → ${payload.demoUser.farmerName} (CNIC ${payload.demoUser.cnic})`);
  console.log(`Fields: ${payload.fields.map((f) => `${f.cropType} @ ${f.location.name}`).join(' | ')}`);
  console.log(`Login with CNIC ${DEMO_CREDENTIALS.cnic} / password "${DEMO_CREDENTIALS.password}"`);
  await mongoose.disconnect();
}
