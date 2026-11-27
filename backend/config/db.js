const mongoose = require('mongoose');

const cleanupStaleEmailIndex = async () => {
  try {
    const usersCollection = mongoose.connection.collection('users');
    const indexes = await usersCollection.indexes();
    const staleEmailIndexes = indexes.filter(
      (idx) => idx.key && Object.prototype.hasOwnProperty.call(idx.key, 'email')
    );

    for (const idx of staleEmailIndexes) {
      await usersCollection.dropIndex(idx.name);
    }
  } catch (err) {
    if (err.codeName !== 'NamespaceNotFound' && err.code !== 26) {
      console.warn(err.message);
    }
  }
};

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    await cleanupStaleEmailIndex();
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
