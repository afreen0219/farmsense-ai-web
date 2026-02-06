import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, Menu } from "lucide-react";

import Sidebar from "../../components/Sidebar";
import BatchService from "../../services/BatchService";
import SaleService from "../../services/SalesService";

export default function AddSale() {
  const { id } = useParams(); // batchId
  const navigate = useNavigate();

  const batchService = new BatchService();
  const saleService = new SaleService();

  const [batchCode, setBatchCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [formData, setFormData] = useState({
    saleDate: new Date().toISOString().slice(0, 10), // yyyy-mm-dd
    birdsSold: "",
    weightKg: "", // total weight (kg)
    ratePerKg: "",
    buyerName: "",
    notes: "",
  });

  useEffect(() => {
    const fetchBatchInfo = async () => {
      try {
        const result = await batchService.fetchBatchDetails(id);
        setBatchCode(result?.batchInfo?.batchCode || "");
      } catch (err) {
        console.error("Failed to load batch info:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchBatchInfo();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const calculated = useMemo(() => {
    const birdsSold = Number(formData.birdsSold || 0);
    const weightKg = Number(formData.weightKg || 0);
    const ratePerKg = Number(formData.ratePerKg || 0);
    const avgWeightKg = birdsSold > 0 ? weightKg / birdsSold : 0;
    const totalAmount = weightKg > 0 ? weightKg * ratePerKg : 0;
    return { avgWeightKg, totalAmount };
  }, [formData.birdsSold, formData.weightKg, formData.ratePerKg]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const birdsSold = Number(formData.birdsSold || 0);
      const weightKg = Number(formData.weightKg || 0);
      const ratePerKg = Number(formData.ratePerKg || 0);

      if (!formData.saleDate) throw new Error("Sale date is required");
      if (!birdsSold || birdsSold <= 0) throw new Error("Birds Sold must be greater than 0");
      if (!weightKg || weightKg <= 0) throw new Error("Total Weight (kg) must be greater than 0");
      if (!ratePerKg || ratePerKg <= 0) throw new Error("Rate Per Kg must be greater than 0");

      const avgWeightKg = weightKg / birdsSold;

      const payload = {
        saleDate: formData.saleDate,
        birdsSold,
        avgWeightKg: Number(avgWeightKg.toFixed(3)),
        weightKg: Number(weightKg.toFixed(3)),
        ratePerKg: Number(ratePerKg.toFixed(2)),
        buyerName: formData.buyerName || "",
        notes: formData.notes || "",
      };

      await saleService.addSale(id, payload);
      navigate(`/batches/${id}/sales`);
    } catch (err) {
      console.error("Sale save error:", err);
      setError(err?.message || "Failed to save sale entry");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f6f7f6] via-[#f1f3f2] to-[#ecefed] flex">
      {/* MOBILE SIDEBAR */}
      <div
        className={`fixed inset-0 z-40 md:hidden transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Sidebar onClose={() => setSidebarOpen(false)} />
        <div className="absolute inset-0 bg-black/30" onClick={() => setSidebarOpen(false)}></div>
      </div>

      {/* PC SIDEBAR */}
      <div className="hidden md:block md:w-64">
        <Sidebar />
      </div>

      <main className="flex-1 p-4 md:p-8">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div className="flex items-center gap-3 w-full md:w-auto">
            {/* MOBILE MENU */}
            <button
              className="md:hidden p-2 rounded-lg hover:bg-gray-200"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={20} />
            </button>

            <button
              onClick={() => navigate(-1)}
              className="p-2 rounded-lg hover:bg-gray-200 md:hidden"
            >
              <ArrowLeft size={18} />
            </button>

            <div className="flex-1">
              <p className="text-sm text-gray-500">
                Batch &gt;{" "}
                <span className="font-semibold text-gray-700">
                  {loading ? "Loading..." : batchCode || "N/A"}
                </span>{" "}
                &gt; <span className="text-gray-700">Add Sale</span>
              </p>
              <h1 className="text-2xl font-bold text-slate-700">Sales Entry</h1>
              <p className="text-xs text-gray-500 mt-1">
                Enter total birds + total weight. Avg weight auto calculate hoga.
              </p>
            </div>
          </div>

          {/* CANCEL BUTTON */}
          <button
            onClick={() => navigate(`/batches/${id}`)}
            className="px-4 py-2 rounded-xl bg-white border shadow hover:bg-gray-50 text-sm"
          >
            Cancel
          </button>
        </div>

        {/* FORM CARD */}
        <form
          onSubmit={handleSubmit}
          className="bg-white/80 backdrop-blur-md p-4 md:p-6 rounded-2xl shadow max-w-2xl mx-auto border border-white/60 space-y-4"
        >
          {error && <p className="text-red-600 text-sm mb-2 font-medium">{error}</p>}

          <div className="grid gap-3">
            {/* SALE DATE */}
            <Field label="Sale Date" type="date" name="saleDate" value={formData.saleDate} onChange={handleChange} required />

            {/* BIRDS SOLD */}
            <Field label="Birds Sold" type="number" name="birdsSold" value={formData.birdsSold} onChange={handleChange} placeholder="Example: 120" min={1} required />

            {/* TOTAL WEIGHT */}
            <Field label="Total Weight (kg)" type="number" name="weightKg" value={formData.weightKg} onChange={handleChange} placeholder="Example: 210" min={0} step="0.01" required />

            {/* RATE */}
            <Field label="Rate Per Kg (₹)" type="number" name="ratePerKg" value={formData.ratePerKg} onChange={handleChange} placeholder="Example: 120" min={1} step="0.01" required />

            {/* BUYER */}
            <Field label="Buyer Name (optional)" type="text" name="buyerName" value={formData.buyerName} onChange={handleChange} placeholder="Example: ABC Trader" />

            {/* NOTES */}
            <Field label="Notes (optional)" type="textarea" name="notes" value={formData.notes} onChange={handleChange} placeholder="Any details like payment pending, vehicle no etc." />

            {/* PREVIEW */}
            <div className="text-xs text-gray-600 bg-gray-50 border rounded-xl p-3">
              Avg Weight: <b className="text-slate-900">{calculated.avgWeightKg.toFixed(3)} kg/bird</b>{" "}
              • Total Amount: <b className="text-green-700">₹{Number(calculated.totalAmount || 0).toLocaleString()}</b>
            </div>

            {/* SAVE BUTTON */}
            <button
              type="submit"
              disabled={saving}
              className={`w-full flex items-center justify-center gap-2 text-white px-5 py-3 rounded-xl font-medium shadow
                ${saving ? "bg-green-400 cursor-not-allowed" : "bg-green-600 hover:bg-green-700"}`}
            >
              <Save size={18} /> {saving ? "Saving..." : "Save Sale Entry"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

/* ----------------- FIELD COMPONENT ----------------- */
const Field = ({ label, type, name, value, onChange, placeholder, required, min, step }) => {
  if (type === "textarea") {
    return (
      <div>
        <label className="text-sm text-gray-600 font-medium">{label}</label>
        <textarea
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          rows={3}
          className="w-full mt-1 border rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-green-300"
        />
      </div>
    );
  }

  return (
    <div>
      <label className="text-sm text-gray-600 font-medium">{label}</label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        min={min}
        step={step}
        className="w-full mt-1 border rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-green-300"
      />
    </div>
  );
};
