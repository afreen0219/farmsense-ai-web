
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, Menu } from "lucide-react";

import Sidebar from "../../components/Sidebar";
import BatchService from "../../services/BatchService";
import ExpenseService from "../../services/ExpenseService";

export default function AddExpense() {
  const { id } = useParams();
  const navigate = useNavigate();

  const batchService = new BatchService();
  const expenseService = new ExpenseService();

  const [batchCode, setBatchCode] = useState("");
  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    expenseDate: new Date().toISOString().slice(0, 10),
    category: "MEDICINE",
    amount: "",
    vendorName: "",
    notes: "",
  });

  // Sidebar toggle mobile
  const [sidebarOpen, setSidebarOpen] = useState(false);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      if (!formData.amount || Number(formData.amount) <= 0) {
        setError("Amount must be greater than 0");
        setSaving(false);
        return;
      }

      const payload = {
        costType: formData.category,
        amount: Number(formData.amount),
        entryDate: formData.expenseDate,
        shopName: formData.vendorName || "",
        notes: formData.notes || "",
      };

      await expenseService.addExpense(id, payload);
      navigate(`/batches/${id}`);
    } catch (err) {
      console.error("Expense save error:", err);
      setError(err?.response?.data?.message || "Failed to save expense");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f6f7f6] via-[#f1f3f2] to-[#ecefed] flex">
      {/* Mobile sidebar overlay */}
      <div className={`fixed inset-0 z-40 md:hidden transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <Sidebar onClose={() => setSidebarOpen(false)} />
        <div className="absolute inset-0 bg-black/30" onClick={() => setSidebarOpen(false)}></div>
      </div>

      {/* PC sidebar */}
      <div className="hidden md:block md:w-64">
        <Sidebar />
      </div>

      <main className="flex-1 p-4 md:p-8">
        {/* Mobile Menu Button */}
        <div className="md:hidden mb-4 flex items-center justify-between">
          <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg hover:bg-gray-200">
            <Menu size={20} />
          </button>
          <h2 className="text-lg font-semibold text-slate-700">Add Expense</h2>
        </div>

        {/* HEADER */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6 gap-3">
          <div className="flex items-center gap-3 w-full md:w-auto">
            <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-gray-200">
              <ArrowLeft size={18} />
            </button>

            <div className="flex-1">
              <p className="text-sm text-gray-500">
                Batch &gt; <span className="font-semibold text-gray-700">{loading ? "Loading..." : batchCode || "N/A"}</span> &gt; <span className="text-gray-700">Add Expense</span>
              </p>

              <h1 className="text-xl md:text-2xl font-bold text-slate-700 mt-1 md:mt-0">
                Additional Expense
              </h1>
              <p className="text-xs text-gray-500 mt-1">
                Add extra costs like medicine, labour, electricity, transport etc.
              </p>
            </div>
          </div>

          {/* CANCEL BUTTON */}
        </div>

        {/* FORM CARD */}
        <form
          onSubmit={handleSubmit}
          className="bg-white/80 backdrop-blur-md p-4 md:p-6 rounded-2xl shadow max-w-2xl border border-white/60"
        >
          {error && <p className="text-red-600 text-sm mb-4 font-medium">{error}</p>}

          <div className="grid gap-4">
            {/* DATE */}
            <div>
              <label className="text-sm text-gray-600 font-medium">Expense Date</label>
              <input
                type="date"
                name="expenseDate"
                value={formData.expenseDate}
                onChange={handleChange}
                className="w-full mt-1 border rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-green-300"
                required
              />
            </div>

            {/* CATEGORY */}
            <div>
              <label className="text-sm text-gray-600 font-medium">Category</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full mt-1 border rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-green-300"
              >
                <option value="MEDICINE">Medicine</option>
                <option value="VACCINE">Vaccine</option>
                <option value="LABOUR">Labour</option>
                <option value="ELECTRICITY">Electricity</option>
                <option value="TRANSPORT">Transport</option>
                <option value="LITTER">Litter / Bedding</option>
                <option value="REPAIR">Repair / Maintenance</option>
                <option value="EQUIPMENT">Equipment</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            {/* AMOUNT */}
            <div>
              <label className="text-sm text-gray-600 font-medium">Amount (₹)</label>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                className="w-full mt-1 border rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-green-300"
                placeholder="Enter amount (example: 1500)"
                min={1}
                required
              />
            </div>

            {/* VENDOR */}
            <div>
              <label className="text-sm text-gray-600 font-medium">Vendor / Shop Name (optional)</label>
              <input
                type="text"
                name="vendorName"
                value={formData.vendorName}
                onChange={handleChange}
                className="w-full mt-1 border rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-green-300"
                placeholder="Example: Gupta Medical Store"
              />
            </div>

            {/* NOTES */}
            <div>
              <label className="text-sm text-gray-600 font-medium">Notes (optional)</label>
              <textarea
                rows={3}
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                className="w-full mt-1 border rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-green-300"
                placeholder="Any details like bill no, reason, etc."
              />
            </div>

            {/* SAVE BUTTON */}
            <button
              type="submit"
              disabled={saving}
              className={`w-full flex items-center justify-center gap-2 text-white px-5 py-3 rounded-xl font-medium shadow ${
                saving ? "bg-green-400 cursor-not-allowed" : "bg-green-600 hover:bg-green-700"
              }`}
            >
              <Save size={18} />
              {saving ? "Saving..." : "Save Expense"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
