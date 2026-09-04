// Quick read-only viewer: node view-db.js [collection]
// Usage: node view-db.js            → summary of all collections
//        node view-db.js fields     → full field documents
//        node view-db.js healthdata → first/last health readings
//        node view-db.js alerts     → alert documents
import mongoose from 'mongoose';

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cropguard';
await mongoose.connect(uri);
const db = mongoose.connection.db;

const collections = ['fields', 'healthdatas', 'alerts'];
const target = process.argv[2]?.toLowerCase();

if (!target) {
  console.log(`\nDatabase: ${db.databaseName}\n`);
  for (const name of collections) {
    const count = await db.collection(name).countDocuments();
    console.log(`  ${name.padEnd(14)} ${count} document(s)`);
  }
  console.log('');
} else if (target === 'fields') {
  const docs = await db.collection('fields').find().toArray();
  console.log(JSON.stringify(docs, null, 2));
} else if (target === 'healthdata' || target === 'healthdatas') {
  const count = await db.collection('healthdatas').countDocuments();
  const first = await db.collection('healthdatas').find().sort({ date: 1 }).limit(3).toArray();
  const last = await db.collection('healthdatas').find().sort({ date: -1 }).limit(3).toArray();
  console.log(`Total readings: ${count}\n\nOldest 3:`);
  console.log(JSON.stringify(first, null, 2));
  console.log('\nNewest 3:');
  console.log(JSON.stringify(last, null, 2));
} else if (target === 'alerts') {
  const docs = await db.collection('alerts').find().toArray();
  console.log(JSON.stringify(docs, null, 2));
} else {
  console.log(`Unknown collection "${target}". Try: fields, healthdata, alerts`);
}

await mongoose.disconnect();
