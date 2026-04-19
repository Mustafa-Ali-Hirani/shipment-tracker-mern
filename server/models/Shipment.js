const mongoose = require('mongoose');

const shipmentSchema = new mongoose.Schema({
  containerNumber: { type: String, required: true, unique: true },
  supplier: { type: String, required: true },
  vessel: String,
  origin: String,
  destination: String,
  status: { 
    type: String, 
    enum: ['Pending', 'In Transit', 'Customs', 'Delivered'], 
    default: 'Pending' 
  },
  eta: Date,
}, { timestamps: true });

module.exports = mongoose.model('Shipment', shipmentSchema);