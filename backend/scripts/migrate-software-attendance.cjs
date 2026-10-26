const path = require('path');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: path.resolve(__dirname, '../.env') });

function timeToMinutes(timeStr) {
  if (!timeStr) return null;
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

function calcHours(inT, outT) {
  const inMin = timeToMinutes(inT);
  const outMin = timeToMinutes(outT);
  if (!inMin || !outMin || outMin <= inMin) return '0h 0m';
  const diff = outMin - inMin;
  return `${Math.floor(diff / 60)}h ${diff % 60}m`;
}

async function runMigration() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('MONGODB_URI not found in environment');
    process.exit(1);
  }

  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  console.log('Connected to MongoDB. Starting Software Attendance Migration...\n');

  const records = await db.collection('attendances').find({}).toArray();

  const softwareRecords = records.filter(r => {
    // Only Shift 1 or Software Development records
    if (r.shift === 'shift_1') return true;
    const dept = (r.department || '').toLowerCase();
    if (dept.includes('development') || dept === 'software development') {
      return r.shift !== 'shift_2' && r.shift !== 'shift_3';
    }
    return false;
  });

  console.log(`Evaluating ${softwareRecords.length} software attendance records...`);

  let updatedCount = 0;

  for (const r of softwareRecords) {
    if (!r.checkIn) continue;

    const inMin = timeToMinutes(r.checkIn);
    const outMin = timeToMinutes(r.checkOut);
    const isLateLogin = inMin !== null ? inMin > 480 : false; // After 8:00 AM

    let newStatus = r.status;
    let newReason = r.statusReason;

    if (!r.checkOut || r.status === 'pending') {
      // Pending active session
      if (isLateLogin) {
        newStatus = 'pending';
        const diffLate = inMin - 480;
        newReason = `Active check-in [Shift 1: Software Developer] • Late Login after 08:00 (Half Day)`;
      } else {
        newStatus = 'pending';
        newReason = `Active check-in [Shift 1: Software Developer]`;
      }
    } else {
      // Completed record
      const workedMinutes = (outMin && inMin && outMin > inMin) ? outMin - inMin : 0;
      const ratio = workedMinutes / (4 * 60);
      const workedStr = calcHours(r.checkIn, r.checkOut);

      if (isLateLogin) {
        // Logged in AFTER 8:00 AM -> ALWAYS marked as Half Day
        newStatus = 'half-day';
        const diffLate = inMin - 480;
        newReason = `Half Day (Shift 1: Software Developer | Total: ${workedStr} - Late Login after 08:00 (${diffLate}m late))`;
      } else {
        // Logged in UNTIL 8:00 AM -> Full Day if completed required shift duration (>= 3h)
        if (ratio >= 0.75 || workedMinutes >= 180 || r.statusReason?.includes('Marked Full Day by Admin')) {
          newStatus = 'full-day';
          newReason = `Full Day (Shift 1: Software Developer | Total: ${workedStr})`;
        } else if (ratio >= 0.45) {
          newStatus = 'half-day';
          newReason = `Half Day (Shift 1: Software Developer | Total: ${workedStr})`;
        } else {
          newStatus = 'quarter-day';
          newReason = `Quarter Day (Shift 1: Software Developer | Total: ${workedStr} / 4h standard)`;
        }
      }
    }

    if (newStatus !== r.status || newReason !== r.statusReason) {
      await db.collection('attendances').updateOne(
        { _id: r._id },
        {
          $set: {
            status: newStatus,
            statusReason: newReason,
            shift: 'shift_1',
            updatedAt: new Date()
          }
        }
      );
      updatedCount++;
      console.log(`[UPDATED #${updatedCount}] ${r.date} | ${r.employeeName} (${r.employeeEmail})
  CheckIn: ${r.checkIn} | CheckOut: ${r.checkOut || 'pending'}
  Old Status: ${r.status} (${r.statusReason})
  New Status: ${newStatus} (${newReason})
`);
    }
  }

  console.log(`\n======================================================`);
  console.log(`Migration Complete: Successfully updated ${updatedCount} software attendance records!`);
  console.log(`======================================================`);

  await mongoose.disconnect();
}

runMigration().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});
