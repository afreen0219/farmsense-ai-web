import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Plus, RefreshCcw, Menu } from "lucide-react";

import Sidebar from "../../components/Sidebar";
import BatchService from "../../services/BatchService";
import SalesService from "../../services/SalesService";

export default function ViewSales() {
  const { id } = useParams();
  const navigate = useNavigate();

  const batchService = new BatchService();
  const salesService = new SalesService();

  const [batchCode, setBatchCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [salesLoading, setSalesLoading] = useState(true);
  const [error, setError] = useState("");
  const [sales, setSales] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const fetchSales = async () => {
    setError("");
    setSalesLoading(true);
    try {
      const res = await salesService.getBatchSales(id);
      setSales(res || []);
    } catch (err) {
      console.error("Sales list error:", err);
      setError(err?.response?.data?.message || "Failed to load sales");
      setSales([]);
    } finally {
      setSalesLoading(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      try {
        const result = await batchService.fetchBatchDetails(id);
        setBatchCode(result?.batchInfo?.batchCode || "");
      } catch (err) {
        console.error("Batch info load error:", err);
      } finally {
        setLoading(false);
      }
    };

    init();
    fetchSales();
  }, [id]);

  const totalRevenue = (sales || []).reduce((sum, s) => {
    const amt = Number(s?.totalAmount || 0);
    return sum + (amt > 0 ? amt : 0);
  }, 0);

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
                &gt; <span className="text-gray-700">Sales</span>
              </p>

              <h1 className="text-2xl font-bold text-slate-700">
                Batch Sales Entries
              </h1>

              <p className="text-xs text-gray-500 mt-1">
                Total Revenue:{" "}
                <b className="text-slate-900">
                  ₹{Number(totalRevenue || 0).toLocaleString()}
                </b>
              </p>
            </div>
          </div>

          {/* ACTIONS */}
          <div className="flex flex-col md:flex-row md:items-center gap-2 w-full md:w-auto">
            <button
              onClick={fetchSales}
              className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white border shadow hover:bg-gray-50 text-sm w-full md:w-auto"
            >
              <RefreshCcw size={16} /> Refresh
            </button>

            <button
              onClick={() => navigate(`/batches/${id}/sales/add`)}
              className="flex items-center justify-center gap-2 bg-purple-700 hover:bg-purple-800 text-white px-4 py-2 rounded-xl shadow w-full md:w-auto"
            >
              <Plus size={16} /> Add Sale
            </button>
          </div>
        </div>

        {/* ERROR */}
        {error && (
          <div className="max-w-4xl mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">
            {error}
          </div>
        )}

        {/* SALES LIST */}
        <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow border border-white/60 max-w-4xl mx-auto">
          {salesLoading ? (
            <div className="p-6 text-sm text-gray-500">Loading sales...</div>
          ) : !sales || sales.length === 0 ? (
            <div className="p-6 text-sm text-gray-500">
              No sales entry found. Click <b>Add Sale</b> to create one.
            </div>
          ) : (
            <div className="p-4 overflow-x-auto">
              <table className="w-full text-sm table-auto">
                <thead>
                  <tr className="text-left text-gray-600 border-b">
                    <th className="py-3 px-3">Date</th>
                    <th className="py-3 px-3">Buyer</th>
                    <th className="py-3 px-3">Birds</th>
                    <th className="py-3 px-3">Avg Wt (Kg)</th>
                    <th className="py-3 px-3">Rate/Kg</th>
                    <th className="py-3 px-3">Total Amount</th>
                    <th className="py-3 px-3">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.map((s) => (
                    <tr
                      key={s.saleId}
                      className="border-b last:border-none text-gray-700"
                    >
                      <td className="py-3 px-3">
                        {s.saleDate
                          ? new Date(s.saleDate).toLocaleDateString()
                          : "—"}
                      </td>
                      <td className="py-3 px-3">{s.buyerName || "—"}</td>
                      <td className="py-3 px-3">{s.birdsSold ?? 0}</td>
                      <td className="py-3 px-3">
                        {Number(s.avgWeightKg ?? 0).toFixed(2)}
                      </td>
                      <td className="py-3 px-3">
                        ₹{Number(s.ratePerKg ?? 0).toLocaleString()}
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-900">
                        ₹{Number(s.totalAmount ?? 0).toLocaleString()}
                      </td>
                      <td className="py-3 px-3">{s.notes || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
