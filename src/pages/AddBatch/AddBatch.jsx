import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Save, Menu } from "lucide-react";
import Sidebar from "../../components/Sidebar";
import BatchService from "../../services/BatchService";

export default function AddBatch() {
  const [formData, setFormData] = useState({
    batchCode: "",
    birdType: "SONALI",
    purpose: "MEAT", // ✅ NEW
    startDate: "",
    initialBirds: "",
    farmName: "",
  });

  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const batchService = new BatchService();
  const randomRef = useRef(Math.floor(1000 + Math.random() * 9000));

  // ✅ Generate Batch Code: TYPE-YYYYMMDD-QTY-RANDOM
  const generateBatchCode = (birdType, startDate, initialBirds) => {
    if (!birdType || !startDate || !initialBirds) return "";
    const qty = Number(initialBirds);
    if (!qty || qty <= 0) return "";

    const dateObj = new Date(startDate);
    const yyyy = dateObj.getFullYear();
    const mm = String(dateObj.getMonth() + 1).padStart(2, "0");
    const dd = String(dateObj.getDate()).padStart(2, "0");

    return `${birdType}-${yyyy}${mm}${dd}-${qty}-${randomRef.current}`;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      const updated = { ...prev, [name]: value };

      // ✅ Auto batchCode update
      if (["birdType", "startDate", "initialBirds"].includes(name)) {
        updated.batchCode = generateBatchCode(
          updated.birdType,
          updated.startDate,
          updated.initialBirds
        );
      }

      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.startDate) {
      setError("Start date is required");
      return;
    }
    const startDate = new Date(formData.startDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (startDate > today) {
      setError("Start date cannot be in the future");
      return;
    }

    if (!formData.initialBirds || Number(formData.initialBirds) <= 0) {
      setError("Initial birds must be greater than 0");
      return;
    }

    if (!formData.batchCode) {
      setError("Batch code not generated. Please fill Bird Type, Date & Quantity.");
      return;
    }

    try {
      const result = await batchService.createBatch({
        ...formData,
        initialBirds: Number(formData.initialBirds),
      });

      if (result?.batchId) {
        navigate("/batches");
      } else {
        setError(result?.message || "Failed to create batch");
      }
    } catch (err) {
      setError("Failed to create batch");
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f6f7f6] via-[#f1f3f2] to-[#ecefed] flex">
      {/* Mobile sidebar overlay */}
      <div
        className={`fixed inset-0 z-40 md:hidden transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Sidebar onClose={() => setSidebarOpen(false)} />
        <div
          className="absolute inset-0 bg-black/30"
          onClick={() => setSidebarOpen(false)}
        ></div>
      </div>

      {/* PC sidebar */}
      <div className="hidden md:block md:w-64">
        <Sidebar />
      </div>

      <main className="flex-1 p-4 md:p-8">
        {/* Mobile Menu Button */}
        <div className="md:hidden mb-4 flex items-center justify-between">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg hover:bg-gray-200"
          >
            <Menu size={20} />
          </button>
          <h2 className="text-lg font-semibold text-slate-700">Add New Batch</h2>
        </div>

        {/* HEADER */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="p-2 rounded-lg hover:bg-gray-200"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <h1 className="text-2xl font-semibold">Add New Batch</h1>
              <p className="text-sm text-gray-500">
                Create a new poultry batch for tracking
              </p>
            </div>
          </div>
        </div>

        {/* FORM CARD */}
        <form
          onSubmit={handleSubmit}
          className="
            w-full
            max-w-3xl
            bg-white/80 backdrop-blur-md
            rounded-2xl p-6
            border border-white/60
            shadow-[0_20px_40px_rgba(0,0,0,0.08)]
          "
        >
          {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Field label="Batch Code (Auto Generated)">
              <input
                name="batchCode"
                value={formData.batchCode}
                placeholder="Auto Generated"
                className="input bg-gray-100 cursor-not-allowed"
                readOnly
              />
            </Field>

            <Field label="Bird Type">
              <select
                name="birdType"
                value={formData.birdType}
                onChange={handleChange}
                className="input"
                required
              >
                <option value="SONALI">SONALI</option>
                <option value="BROILER">BROILER</option>
                <option value="KADAKNATH">KADAKNATH</option>
              </select>
            </Field>

            <Field label="Purpose">
              <select
                name="purpose"
                value={formData.purpose}
                onChange={handleChange}
                className="input"
                required
              >
                <option value="MEAT">MEAT</option>
                <option value="EGG">EGG</option>
              </select>
            </Field>

            <Field label="Start Date">
              <input
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                className="input"
                required
              />
            </Field>

            <Field label="Initial Birds Count">
              <input
                type="number"
                name="initialBirds"
                value={formData.initialBirds}
                onChange={handleChange}
                placeholder="3000"
                className="input"
                required
                min="1"
              />
            </Field>

            <Field label="Farm / Shed Name">
              <input
                name="farmName"
                value={formData.farmName}
                onChange={handleChange}
                placeholder="Main Farm - Shed A"
                className="input"
              />
            </Field>
          </div>

          {/* ACTIONS */}
          <div className="flex flex-col sm:flex-row justify-end gap-4 mt-8">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-5 py-2 rounded-xl border text-gray-600 hover:bg-gray-100"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="flex items-center justify-center gap-2
                bg-green-700 hover:bg-green-800
                text-white px-6 py-2 rounded-xl shadow"
            >
              <Save size={16} />
              Create Batch
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

/* ---------- SMALL UI HELPERS ---------- */
const Field = ({ label, children }) => (
  <div>
    <label className="block text-sm font-medium text-gray-600 mb-1">{label}</label>
    {children}
  </div>
);
