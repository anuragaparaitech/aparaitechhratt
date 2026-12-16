import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import fs from 'fs'
import path from 'path'
import mongoose from 'mongoose'
import { fileURLToPath } from 'url'
import connectDB from './config/db.js'
import { seedDatabase } from './controllers/employeeController.js'
import authRoutes from './routes/authRoutes.js'
import employeeRoutes from './routes/employeeRoutes.js'
import attendanceRoutes from './routes/attendanceRoutes.js'
import holidayRoutes from './routes/holidayRoutes.js'
import messageRoutes from './routes/messageRoutes.js'
import faceRoutes from './routes/faceRoutes.js'
import reportRoutes from './routes/reportRoutes.js'
import analyticsRoutes from './routes/analyticsRoutes.js'
import leaveRoutes from './routes/leaveRoutes.js'
import taskRoutes from './routes/taskRoutes.js'
import announcementRoutes from './routes/announcementRoutes.js'
import documentRoutes from './routes/documentRoutes.js'
import productConversionRoutes from './routes/productConversionRoutes.js'
import leadRoutes from './routes/leadRoutes.js'
import projectRoutes from './routes/projectRoutes.js'
import repoRoutes from './routes/repoRoutes.js'
import { initScheduler } from './services/schedulerService.js'

// Load environment variables
dotenv.config()

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
app.set('trust proxy', 1)

// Ensure upload directories exist on ephemeral Render / cloud filesystems
for (const dirName of ['uploads', 'face-uploads', 'attendance-photos', 'profile-uploads']) {
  try {
    const dirPath = path.join(__dirname, dirName)
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true })
    }
  } catch (dirErr) {
    console.warn(`Filesystem notice (${dirName}):`, dirErr.message)
  }
}

const envOrigins = [
  ...(process.env.CORS_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean),
  process.env.FRONTEND_URL,
  process.env.PORTAL_URL
].filter(Boolean)

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://localhost:8081',
  'http://localhost:19006',
  'http://localhost',
  'https://localhost',
  'capacitor://localhost',
  'ionic://localhost',
  'https://aparaitechhratt.vercel.app',
  ...envOrigins
]

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin) return callback(null, true)
    const isAllowed = allowedOrigins.includes(origin) ||
                      origin.endsWith('.vercel.app') ||
                      origin.endsWith('.onrender.com') ||
                      origin.startsWith('https://aparaitech-') ||
                      origin.startsWith('https://localhost') ||
                      origin.startsWith('http://localhost') ||
                      origin.startsWith('capacitor://') ||
                      origin.startsWith('ionic://')
    if (isAllowed) {
      callback(null, true)
    } else {
      callback(new Error('Not allowed by CORS'))
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}

app.use(cors(corsOptions))
app.options('*', cors(corsOptions))
app.use(express.json({ limit: '50mb' })) // Increase payload limit to allow base64 file uploads
app.use(express.urlencoded({ extended: true, limit: '50mb' }))

// Serve uploaded attachments statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))
app.use('/face-uploads', express.static(path.join(__dirname, 'face-uploads')))
app.use('/attendance-photos', express.static(path.join(__dirname, 'attendance-photos')))
app.use('/profile-uploads', express.static(path.join(__dirname, 'profile-uploads')))

// Instant Health Check Routes for Render & Uptime Monitoring
const getHealthPayload = () => {
  const dbState = mongoose.connection.readyState
  const stateNames = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' }
  return {
    status: 'success',
    server: 'Render Express Backend',
    database: 'MongoDB Atlas',
    databaseState: stateNames[dbState] || String(dbState),
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString()
  }
}

app.get('/health', (req, res) => res.json(getHealthPayload()))
app.get('/api/health', (req, res) => res.json(getHealthPayload()))

// API Routes
app.use('/api/auth', authRoutes)
app.use('/api/employees', employeeRoutes)
app.use('/api/attendance', attendanceRoutes)
app.use('/api/holidays', holidayRoutes)
app.use('/api/messages', messageRoutes)
app.use('/api/face', faceRoutes)
app.use('/api/reports', reportRoutes)
app.use('/api/analytics', analyticsRoutes)
app.use('/api/leaves', leaveRoutes)
app.use('/api/tasks', taskRoutes)
app.use('/api/announcements', announcementRoutes)
app.use('/api/documents', documentRoutes)
app.use('/api/conversions', productConversionRoutes)
app.use('/api/product-conversions', productConversionRoutes)
app.use('/api/product_conversions', productConversionRoutes)
app.use('/api/leads', leadRoutes)
app.use('/api/projects', projectRoutes)
app.use('/api/repos', repoRoutes)

// Default Health Route
app.get('/', (req, res) => {
  res.json({
    status: 'success',
    message: 'Aparaitech HRMS Backend API is online on Render!',
    health: '/api/health'
  })
})

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ message: 'Internal server error', error: err.message })
})

const PORT = process.env.PORT || 5000
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`)
})

// Connect to MongoDB Atlas, Seed Initial Data, and Initialize Cron Scheduler
if (process.env.SKIP_DB_INIT !== 'true') {
  connectDB().then((connected) => {
    if (connected) {
      seedDatabase()
      initScheduler()
    } else {
      console.warn('⚠️ Server started without active MongoDB connection. Check MONGODB_URI env var.')
    }
  })
}

// Graceful shutdown for Render redeploys / container lifecycle
const gracefulShutdown = async (signal) => {
  console.log(`🛑 Received ${signal}. Shutting down Render backend cleanly...`)
  server.close(async () => {
    try {
      await mongoose.connection.close()
    } catch (e) {}
    process.exit(0)
  })
  setTimeout(() => process.exit(0), 5000).unref()
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'))
process.on('SIGINT', () => gracefulShutdown('SIGINT'))
