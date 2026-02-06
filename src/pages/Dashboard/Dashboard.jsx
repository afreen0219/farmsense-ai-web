import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Menu } from "lucide-react";
import DashboardService from "../../services/DashboardService";
import AuthService from "../../services/AuthService";
import Sidebar from "../../components/Sidebar";

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await DashboardService.getDashboard();
        setData(result);
      } catch (err) {
        console.error("Dashboard API error:", err);
      }
    };
    fetchData();
  }, []);

  if (!data) return <div className="p-6">Loading dashboard...</div>;

  const summary = data?.summary || {};
  const batches = data?.batches || [];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* ================= SIDEBAR ================= */}
      <div className="hidden md:block fixed left-0 top-0 h-full w-64 z-20">
        <Sidebar />
      </div>

      {/* MOBILE SIDEBAR */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div className="w-64 bg-white shadow-xl">
            <Sidebar />
          </div>
          <div
            className="flex-1 bg-black/40"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      {/* ================= MAIN ================= */}
      <main className="flex-1 md:ml-64 p-4 md:p-8">
        {/* TOP BAR */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden p-2 rounded-lg border"
            >
              <Menu size={20} />
            </button>
            <h1 className="text-2xl font-bold">Dashboard</h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative w-full md:w-auto">
              <Search
                className="absolute left-3 top-2.5 text-gray-400"
                size={18}
              />
              <input
                className="pl-10 pr-4 py-2 rounded-lg border text-sm w-full"
                placeholder="Search"
              />
            </div>
            <img
              src="/farmer-avatar.png"
              className="w-9 h-9 rounded-full"
              alt="avatar"
            />
          </div>
        </div>

        {/* WELCOME */}
        <h2 className="text-xl font-semibold mb-1">
          Welcome back, {AuthService.getUser()?.name || "User"}!
        </h2>
        <p className="text-gray-500 mb-6">
          Here's a quick overview of your farm's performance.
        </p>

        {/* ================= SUMMARY (2x2) ================= */}
        <div className="grid grid-cols-2 gap-4 mb-10">
          <SummaryCard
            title="Active Batches"
            value={summary?.activeBatches ?? 0}
          />
          <SummaryCard
            title="Total Alive Birds"
            value={summary?.totalAliveBirds ?? 0}
          />
          <SummaryCard
            title="Overall Health Risk"
            value={summary?.overallRisk ?? "N/A"}
            warning
          />
          <SummaryCard
            title="Expected Profit"
            value={`₹${Number(
              summary?.todayEstimatedProfit ?? 0
            ).toLocaleString()}`}
            money
          />
        </div>

        {/* ================= ACTIVE BATCHES ================= */}
        <h3 className="font-semibold mb-4">Active Batches Overview</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {batches.length === 0 ? (
            <div className="text-gray-500">No active batches found.</div>
          ) : (
            batches.map((b) => (
              <div
                key={b.batchId}
                className="bg-white rounded-xl shadow p-5 flex flex-col"
              >
                <div className="font-semibold">{b?.batchCode || "N/A"}</div>
                <div className="text-sm text-gray-500 mb-3">
                  Age: {b?.ageInDays ?? 0} days
                </div>

                <div className="flex gap-2 mb-4 flex-wrap">
                  <Badge text={b?.growth?.growthStatus} />
                  <Badge text={b?.feed?.status} />
                  <Badge text={b?.health?.riskLevel} />
                </div>

                <div className="flex justify-between text-sm mb-4">
                  <div>
                    <div className="text-gray-500">Expected Cost</div>
                    <div className="font-semibold">
                      ₹{Number(b?.profit?.totalCost ?? 0).toLocaleString()}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-gray-500">Expected Profit</div>
                    <div
                      className={`font-semibold ${
                        Number(b?.profit?.expectedProfit ?? 0) >= 0
                          ? "text-green-600"
                          : "text-red-500"
                      }`}
                    >
                      ₹{Number(b?.profit?.expectedProfit ?? 0).toLocaleString()}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => navigate(`/batches/${b.batchId}`)}
                  className="mt-auto w-full bg-green-700 hover:bg-green-800 text-white py-2 rounded-lg text-sm"
                >
                  View Details
                </button>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
};

/* ================= COMPONENTS ================= */

const SummaryCard = ({ title, value, warning, money }) => (
  <div className="bg-white rounded-2xl shadow p-6 text-center">
    <div className="text-sm text-gray-500 mb-1">{title}</div>
    <div
      className={`text-2xl font-bold ${
        warning ? "text-yellow-600" : money ? "text-green-700" : ""
      }`}
    >
      {value}
    </div>
  </div>
);

const Badge = ({ text }) => {
  const colors = {
    ON_TRACK: "bg-green-100 text-green-700",
    FAST: "bg-yellow-100 text-yellow-700",
    SLOW: "bg-red-100 text-red-700",
    LOW: "bg-green-100 text-green-700",
    MEDIUM: "bg-yellow-100 text-yellow-700",
    HIGH: "bg-red-100 text-red-700",
    OK: "bg-gray-100 text-gray-700",
    LOW_INTAKE: "bg-orange-100 text-orange-700",
    EARLY_STAGE: "bg-blue-100 text-blue-700",
    NORMAL: "bg-gray-100 text-gray-700",
    N_A: "bg-gray-100 text-gray-700",
  };

  const safeText = text ?? "N/A";

  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-semibold ${
        colors[safeText] || "bg-gray-100 text-gray-700"
      }`}
    >
      {String(safeText).replaceAll("_", " ")}
    </span>
  );
};

export default Dashboard;
