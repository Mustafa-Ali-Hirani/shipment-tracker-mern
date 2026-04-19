const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// Import the routes we just created
const shipmentRouter = require('./routes/shipmentRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Tell the app to use our shipment routes
// This means all shipment URLs will start with /api/shipments
app.use('/api/shipments', shipmentRouter);

// MongoDB Connection Logic
const uri = process.env.MONGO_URI;
mongoose.connect(uri)
  .then(() => {
    console.log("✅ MongoDB database connection established successfully");
  })
  .catch((err) => {
    console.log("❌ MongoDB connection error:", err);
  });

// Basic Route (Test)
app.get('/', (req, res) => {
  res.send('Shipment Tracker Server is Running and Connected to DB!');
});

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port: ${PORT}`);
});