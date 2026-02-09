/**
 * CTI Assessment Application - Express Server
 * Containerized version with built-in security controls
 */

require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');
const AWS = require('aws-sdk');

// Import routes
const assessmentRoutes = require('./routes/assessments');
const healthRoutes = require('./routes/health');

// Environment variable validation
function validateEnvironment() {
  const required = [
    'TABLE_NAME',
    'AWS_REGION',
    'NODE_ENV'
  ];

  const missing = required.filter(key => !process.env[key]);

  if (missing.length > 0) {
    console.error(`❌ Missing required environment variables: ${missing.join(', ')}`);
    process.exit(1);
  }

  console.log('✅ Environment variables validated');
}

validateEnvironment();

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Configure AWS SDK
AWS.config.update({
  region: process.env.AWS_REGION || 'us-east-1'
});

// ==========================================
// SECURITY MIDDLEWARE
// ==========================================

// Helmet - Security headers
// Note: HSTS, COOP, Origin-Agent-Cluster, and upgrade-insecure-requests disabled
// since ALB is HTTP-only. Re-enable these when HTTPS is configured.
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
      upgradeInsecureRequests: null  // Disable - ALB is HTTP only
    }
  },
  hsts: false,  // Disable HSTS - ALB is HTTP only
  crossOriginOpenerPolicy: false,  // Disable COOP - requires HTTPS
  originAgentCluster: false  // Disable Origin-Agent-Cluster - requires HTTPS
}));

// CORS - SECURITY FIX: Restrict to specific origin
const allowedOrigin = process.env.ALLOWED_ORIGIN;
if (!allowedOrigin || allowedOrigin === '*') {
  console.warn('⚠️  WARNING: ALLOWED_ORIGIN not set or set to wildcard. CORS will be restrictive.');
}

app.use(cors({
  origin: function(origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);

    if (allowedOrigin && allowedOrigin !== '*') {
      if (origin === allowedOrigin) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    } else {
      // In development or if not configured, allow localhost
      if (process.env.NODE_ENV === 'development' && origin.includes('localhost')) {
        callback(null, true);
      } else {
        callback(new Error('CORS origin not configured'));
      }
    }
  },
  credentials: true,
  optionsSuccessStatus: 200
}));

// Rate limiting - SECURITY FIX: Prevent abuse
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', limiter);

// Body parsing with size limits - SECURITY FIX
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Compression
app.use(compression());

// Logging - SECURITY FIX: Structured logging without PII
app.use(morgan(':method :url :status :response-time ms', {
  skip: function (req, res) {
    // Don't log health checks to reduce noise
    return req.url === '/health';
  }
}));

// Request logging middleware - structured and PII-safe
app.use((req, res, next) => {
  const requestLog = {
    timestamp: new Date().toISOString(),
    method: req.method,
    path: req.path,
    // DO NOT log: body, query params, headers (may contain PII)
  };

  if (process.env.NODE_ENV === 'development') {
    console.log('Request:', JSON.stringify(requestLog));
  }

  next();
});

// ==========================================
// ROUTES
// ==========================================

// Health check endpoint
app.use('/health', healthRoutes);

// API routes
app.use('/api/assessments', assessmentRoutes);

// Serve React static files in production
if (process.env.NODE_ENV === 'production' || process.env.NODE_ENV === 'prod') {
  // In container, dist is at ./dist (same level as server files)
  const buildPath = path.join(__dirname, 'dist');
  console.log(`📁 Serving static files from: ${buildPath}`);
  app.use(express.static(buildPath));

  // Handle React routing - send all non-API requests to index.html
  app.get('*', (req, res) => {
    res.sendFile(path.join(buildPath, 'index.html'));
  });
}

// ==========================================
// ERROR HANDLING
// ==========================================

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: 'The requested resource was not found',
    path: req.path,
    timestamp: new Date().toISOString()
  });
});

// Global error handler
app.use((err, req, res, next) => {
  // Log error without exposing details
  console.error('Error:', {
    timestamp: new Date().toISOString(),
    path: req.path,
    method: req.method,
    error: err.message,
    // DO NOT log stack trace in production
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });

  // SECURITY: Don't expose internal error details
  const statusCode = err.statusCode || 500;
  const message = statusCode === 500 ? 'Internal server error' : err.message;

  res.status(statusCode).json({
    error: message,
    timestamp: new Date().toISOString(),
    // Only include details in development
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// ==========================================
// START SERVER
// ==========================================

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`
╔════════════════════════════════════════════════════════╗
║   CTI Assessment Application Server                   ║
║   Environment: ${process.env.NODE_ENV?.padEnd(39) || 'development'.padEnd(39)}║
║   Port: ${PORT.toString().padEnd(46)}║
║   Region: ${(process.env.AWS_REGION || 'us-east-1').padEnd(44)}║
╚════════════════════════════════════════════════════════╝
  `);

  console.log('✅ Server started successfully');
  console.log(`   - Health check: http://localhost:${PORT}/health`);
  console.log(`   - API endpoint: http://localhost:${PORT}/api/assessments`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

module.exports = app;
