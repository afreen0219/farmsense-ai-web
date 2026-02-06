import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import apiClient from "../../services/apiClient";
import {
  IndianRupee,
  TrendingUp,
  CalendarDays,
  Layers,
  Menu,
  ArrowLeft,
} from "lucide-react";

export default function BatchCostSummary() {
  const { id } = useParams(); // batchId
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [summary, setSummary] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const fetchCostSummary = async () => {
    const res = await apiClient.get(`/api/cost-entries/batch/${id}/summary`);
    return res.data;
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await fetchCostSummary();
        setSummary(data);
      } catch (e) {
        console.error("Cost summary API error:", e);
        setError(e?.response?.data?.message || "Failed to load cost summary");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const breakdownTotal = useMemo(() => {
    if (!summary?.breakdown) return 0;
    return summary.breakdown.reduce(
      (sum, b) => sum + Number(b.amount || 0),
      0
    );
  }, [summary]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f6f7f6] via-[#f1f3f2] to-[#ecefed] flex">
      {/* MOBILE SIDEBAR */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="absolute inset-0 bg-black/30"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="absolute left-0 top-0 h-full w-64 bg-white shadow-xl">
            <Sidebar onClose={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* PC SIDEBAR */}
      <div className="hidden md:block md:w-64">
        <Sidebar />
      </div>

      <main className="flex-1 p-4 md:p-8">
        {/* MOBILE HEADER */}
        <div className="md:hidden mb-4 flex items-center gap-2">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg hover:bg-gray-200"
          >
            <Menu size={20} />
          </button>

          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-lg hover:bg-gray-200 border"
          >
            <ArrowLeft size={18} />
          </button>

          <h2 className="text-lg font-semibold text-slate-700">
            Batch Cost Summary
          </h2>
        </div>

        {/* HEADER (DESKTOP + COMMON) */}
        <div className="mb-6 flex items-start gap-3">
          <button
            onClick={() => navigate(-1)}
            className="hidden md:flex p-2 rounded-lg hover:bg-gray-200 border"
            title="Go Back"
          >
            <ArrowLeft size={18} />
          </button>

          <div>
            <p className="text-sm text-gray-500">Batch &gt; Cost Summary</p>
            <h1 className="text-xl md:text-2xl font-bold text-slate-700">
              Batch Cost Summary
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              Batch ID: <span className="font-semibold">{id}</span>
            </p>
          </div>
        </div>

        {/* STATES */}
        {loading && (
          <div className="bg-white rounded-2xl p-6 shadow border">
            Loading cost summary...
          </div>
        )}

        {error && (
          <div className="bg-red-50 text-red-700 rounded-2xl p-6 shadow border border-red-200">
            {error}
          </div>
        )}

        {!loading && !error && summary && (
          <>
            {/* TOP SUMMARY */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-6">
              <StatCard
                title="Total Additional Cost"
                value={`₹${Number(
                  summary.totalAdditionalCost || 0
                ).toLocaleString()}`}
                icon={<IndianRupee size={18} />}
              />
              <StatCard
                title="Cost Per Bird"
                value={`₹${Number(summary.costPerBird || 0).toFixed(2)}`}
                icon={<TrendingUp size={18} />}
              />
              <StatCard
                title="Today Cost"
                value={`₹${Number(
                  summary.todayCost || 0
                ).toLocaleString()}`}
                icon={<CalendarDays size={18} />}
              />
            </div>

            {/* BREAKDOWN + RECENT */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <GlassCard title="Cost Breakdown">
                {!summary.breakdown?.length ? (
                  <p className="text-sm text-gray-500">
                    No breakdown available
                  </p>
                ) : (
                  <>
                    <div className="space-y-3">
                      {summary.breakdown.map((b, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between border rounded-xl px-4 py-3 bg-white"
                        >
                          <div className="flex items-center gap-2 text-gray-700 font-medium">
                            <Layers size={16} />
                            {b.costType}
                          </div>
                          <div className="font-semibold text-slate-900">
                            ₹{Number(b.amount || 0).toLocaleString()}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 flex justify-between text-sm">
                      <span>Total</span>
                      <span className="font-semibold">
                        ₹{Number(breakdownTotal).toLocaleString()}
                      </span>
                    </div>
                  </>
                )}
              </GlassCard>

              <GlassCard title="Recent Cost Entries">
                {!summary.recent?.length ? (
                  <p className="text-sm text-gray-500">
                    No recent entries
                  </p>
                ) : (
                  <div className="space-y-3">
                    {summary.recent.map((r, idx) => (
                      <div
                        key={idx}
                        className="border rounded-xl px-4 py-3 bg-white"
                      >
                        <p className="font-semibold">
                          {r.type} • ₹
                          {Number(r.amount || 0).toLocaleString()}
                        </p>
                        <p className="text-xs text-gray-500">{r.date}</p>
                        <p className="text-sm mt-1">
                          Shop: {r.shopName || "N/A"}
                        </p>
                        {r.notes && (
                          <p className="text-xs text-gray-500 mt-1">
                            Notes: {r.notes}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </GlassCard>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

/* ---------- UI COMPONENTS ---------- */

function StatCard({ title, value, icon }) {
  return (
    <div className="bg-white rounded-2xl p-5 border shadow flex justify-between">
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <p className="text-2xl font-bold">{value}</p>
      </div>
      {icon}
    </div>
  );
}

function GlassCard({ title, children }) {
  return (
    <div className="bg-white rounded-2xl p-5 border shadow">
      <h2 className="font-semibold mb-4">{title}</h2>
      {children}
    </div>
  );
}
