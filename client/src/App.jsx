import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Ship, Package, MapPin, CheckCircle, Clock, Search, Upload } from 'lucide-react';

function App() {
  const [shipments, setShipments] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [uploadingId, setUploadingId] = useState(null);

  // 1. Fetch data from our Backend API
  useEffect(() => {
    axios.get('https://shipment-tracker-mern.onrender.com/api/shipments')
      .then(res => setShipments(res.data))
      .catch(err => console.error("Error fetching data:", err));
  }, []);

  // 2. Filter logic for search bar
  const filteredShipments = shipments.filter(s => 
    s.containerNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.supplier.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // 3. Handle File Upload to Backend
  const handleFileUpload = async (e, id) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingId(id);
    const formData = new FormData();
    formData.append('file', file);

    try {
      await axios.post(`https://shipment-tracker-mern.onrender.com/api/shipments/upload/${id}`, formData);
      alert("✅ File sent to AI processing! n8n will update the database soon.");
    } catch (err) {
      alert("❌ Upload failed");
      console.error(err);
    } finally {
      setUploadingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      {/* Header Section */}
      <div className="max-w-6xl mx-auto mb-8">
        <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
          <Ship className="text-blue-600" size={32} /> 
          Logistics Tracking Dashboard
        </h1>
        <p className="text-gray-500 mt-2">Real-time shipment status with AI capabilities</p>
      </div>

      {/* Stats Cards Section */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="text-blue-600 mb-2"><Package size={24}/></div>
          <div className="text-2xl font-bold">{shipments.length}</div>
          <div className="text-gray-500 text-sm">Total Shipments</div>
        </div>

        {/* REVISED STATS CARD: Now correctly labels 'In Progress' for In Transit & Customs */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="text-orange-500 mb-2"><Clock size={24}/></div>
          <div className="text-2xl font-bold">
            {shipments.filter(s => s.status !== 'Delivered').length}
          </div>
          <div className="text-gray-500 text-sm">Active (Transit / Customs)</div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="text-green-500 mb-2"><CheckCircle size={24}/></div>
          <div className="text-2xl font-bold">
            {shipments.filter(s => s.status === 'Delivered').length}
          </div>
          <div className="text-gray-500 text-sm">Successfully Delivered</div>
        </div>
      </div>

      {/* Search Bar Section */}
      <div className="max-w-6xl mx-auto mb-6 relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="text-gray-400" size={20} />
        </div>
        <input 
          type="text" 
          placeholder="Search by Container Number or Supplier..." 
          className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 shadow-sm focus:ring-2 focus:ring-blue-500 outline-none"
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Shipment Table Section */}
      <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-md overflow-hidden border border-gray-200">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600 uppercase">Container No.</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600 uppercase">Supplier & Vessel</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600 uppercase">Origin → Dest</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600 uppercase">Status</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600 uppercase text-center">Action (AI)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredShipments.map((shipment) => (
                <tr key={shipment._id} className="hover:bg-blue-50/50 transition-colors">
                  <td className="px-6 py-4 font-bold text-blue-600">{shipment.containerNumber}</td>
                  <td className="px-6 py-4">
                    <div className="text-gray-700 font-medium">{shipment.supplier}</div>
                    <div className="text-xs text-gray-400 italic flex items-center gap-1">
                      <Ship size={10} /> {shipment.vessel || "No vessel info"}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center text-sm text-gray-600">
                      <MapPin size={14} className="mr-1 text-red-400" /> {shipment.origin} → {shipment.destination}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      shipment.status === 'Delivered' ? 'bg-green-100 text-green-700' :
                      shipment.status === 'In Transit' ? 'bg-blue-100 text-blue-700' :
                      'bg-orange-100 text-orange-700'
                    }`}>
                      {shipment.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <label className="cursor-pointer inline-flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-lg text-sm font-medium transition">
                      <Upload size={16} className="text-gray-600" />
                      {uploadingId === shipment._id ? "Processing..." : "Upload Invoice"}
                      <input 
                        type="file" 
                        className="hidden" 
                        onChange={(e) => handleFileUpload(e, shipment._id)}
                      />
                    </label>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default App;