
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const authRoutes = require('./routes/authRoutes');

const incidentRoutes = require("./routes/incidentRoutes");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const app = express();

// Security and request middleware
app.use(helmet());

app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}));

app.use(express.json({ limit: "10kb" }));
app.use(morgan("dev"));

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "PulseOps API is running"
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use("/api/incidents", incidentRoutes);


// Error handling
app.use(notFound);
app.use(errorHandler);

module.exports = app;
