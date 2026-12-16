import mongoose from 'mongoose'

const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI
  if (!mongoUri) {
    console.error('❌ Database Connection Error: MONGODB_URI environment variable is not set')
    return false
  }

  try {
    const conn = await mongoose.connect(mongoUri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10000
    })
    console.log(`📡 MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`)
    return true
  } catch (error) {
    console.error(`❌ Database Connection Error: ${error.message}`)
    return false
  }
}

export default connectDB
