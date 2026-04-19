const router = require('express').Router();
let Shipment = require('../models/Shipment');
const multer = require('multer');
const axios = require('axios');

// Setup Multer (Corrected function name: memoryStorage)
const upload = multer({ storage: multer.memoryStorage() });

// 1. GET ALL SHIPMENTS
router.route('/').get((req, res) => {
  Shipment.find()
    .then(shipments => res.json(shipments))
    .catch(err => res.status(400).json('Error: ' + err));
});

// 2. UPLOAD & SEND TO n8n (This is the AI Trigger)
router.post('/upload/:id', upload.single('file'), async (req, res) => {
  try {
    const shipmentId = req.params.id;
    const file = req.file;

    if (!file) return res.status(400).json("No file uploaded");

    console.log(`🚀 File received for shipment ${shipmentId}. Sending to n8n...`);

    // n8n Local Webhook URL
    const N8N_WEBHOOK_URL = "http://localhost:5678/webhook-test/shipment-upload";

    // Prepare the data to send to n8n
    const formData = new FormData();
    const blob = new Blob([file.buffer], { type: file.mimetype });
    formData.append('file', blob, file.originalname);
    formData.append('shipmentId', shipmentId);

    // Send to n8n (Don't wait for result, let n8n work in background)
    axios.post(N8N_WEBHOOK_URL, formData)
      .then(() => console.log("✅ Successfully sent to n8n"))
      .catch(e => console.log("⚠️ n8n error: Is n8n running locally?"));

    res.json({ message: "Upload successful! AI is processing the document..." });
  } catch (error) {
    console.error(error);
    res.status(500).json("Server error during upload");
  }
});

// 3. SEED DUMMY DATA
router.route('/seed').get((req, res) => {
  const dummyShipments = [
    { containerNumber: "CNTR-1001", supplier: "Global Tech Inc", vessel: "Ocean Voyager", origin: "Shanghai, CN", destination: "New York, US", status: "In Transit", eta: new Date("2024-12-25") },
    { containerNumber: "CNTR-2002", supplier: "Samsung Electronics", vessel: "Sea Star", origin: "Busan, KR", destination: "London, UK", status: "Customs", eta: new Date("2024-12-20") },
    { containerNumber: "CNTR-3003", supplier: "Apple Corp", vessel: "Pacific Express", origin: "Shenzhen, CN", destination: "Dubai, UAE", status: "Delivered", eta: new Date("2024-12-10") }
  ];
  Shipment.deleteMany({}).then(() => Shipment.insertMany(dummyShipments)).then(() => res.json("Database seeded!")).catch(err => res.status(400).json("Error: " + err));
});

module.exports = router;