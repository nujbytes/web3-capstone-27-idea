require('dotenv').config();
const connectDB = require('./config/db');
const User = require('./models/User');
const Habit = require('./models/Habit');
const CheckIn = require('./models/CheckIn');

const seed = async () => {
  try {
    await connectDB();
    await Promise.all([
      User.deleteMany({}),
      Habit.deleteMany({}),
      CheckIn.deleteMany({})
    ]);

    const adminProfile = await User.create({
      name: 'Admin Overview',
      avatar: '🛡️',
      bio: 'Platform activity monitor',
      role: 'admin'
    });

    const studentProfile = await User.create({
      name: 'Anurag Ojha',
      avatar: '🚀',
      bio: 'Daily DSA & fitness tracker',
      role: 'user'
    });

    const habits = await Habit.insertMany([
      {
        user: studentProfile._id,
        title: 'Morning DSA Practice',
        description: 'Solve at least 2 LeetCode problems every morning',
        category: 'Learning',
        frequency: 'daily',
        target: 2,
        unit: 'problems'
      },
      {
        user: studentProfile._id,
        title: 'Drink 3L Water',
        description: 'Stay hydrated throughout the day',
        category: 'Health',
        frequency: 'daily',
        target: 3,
        unit: 'liters'
      },
      {
        user: studentProfile._id,
        title: '30-Minute Workout',
        description: 'Cardio or strength training session',
        category: 'Fitness',
        frequency: 'daily',
        target: 30,
        unit: 'minutes'
      }
    ]);

    const ONE_DAY = 24 * 60 * 60 * 1000;
    const checkInDocs = [];
    for (let i = 0; i < 6; i++) {
      const dateStr = new Date(Date.now() - i * ONE_DAY).toISOString().slice(0, 10);
      checkInDocs.push({
        user: studentProfile._id,
        habit: habits[0]._id,
        checkInDate: dateStr,
        completedCount: 2,
        note: 'Completed on schedule'
      });
      if (i % 2 === 0) {
        checkInDocs.push({
          user: studentProfile._id,
          habit: habits[1]._id,
          checkInDate: dateStr,
          completedCount: 3
        });
      }
    }

    await CheckIn.insertMany(checkInDocs);
    console.log('Seed completed! Profiles created: Anurag Ojha (user) & Admin Overview (admin).');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seed();
