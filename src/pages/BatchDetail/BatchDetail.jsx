import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Plus,
  AlertTriangle,
  Leaf,
  Scale,
  Wallet,
  ShoppingCart,
  ShieldCheck,
  BarChart3,
  Lock,
  Menu,
  X,
  ArrowLeft
} from "lucide-react";

import GrowthChart from "../../components/charts/GrowthChart";
import FeedChart from "../../components/charts/FeedChart";
import BatchService from "../../services/BatchService";
import SidebarContent from "../../components/Sidebar";

export default function BatchDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const batchService = new BatchService();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await batchService.fetchBatchDetails(id);
        setData(result);
      } catch (err) {
        console.error("Batch detail API error:", err);
      }
    };
    fetchData();
  }, [id]);

  const batchInfo = data?.batchInfo;
  const birds = data?.birds;
  const summary = data?.summary;
  const kpis = data?.kpis;
  const charts = data?.charts;
  const todayPlan = data?.todayPlan;
  const healthAlerts = data?.healthAlerts;
  const profit = data?.profit;
  const lastUpdatedAt = data?.lastUpdatedAt;
  const salesSummary = data?.salesSummary;

  const rawStatus = String(batchInfo?.status || "ACTIVE").toUpperCase();
  const stageLabelMap = {
    ACTIVE: "Growing",
    IN_PRODUCTION: "In Production",
    READY_TO_SALE: "Ready to Sale",
    SOLD: "Sold",
    COMPLETED: "Sold",
    CLOSED: "Sold",
  };
  const stageLabel = stageLabelMap[rawStatus] || "In Production";
  const stageStyles = {
    "In Production": "bg-blue-100 text-blue-800 border-blue-200",
    "Ready to Sale": "bg-yellow-100 text-yellow-800 border-yellow-200",
    Sold: "bg-green-100 text-green-800 border-green-200",
  };
  const stageClass = stageStyles[stageLabel] || "bg-blue-100 text-blue-800 border-blue-200";

  const isSold = stageLabel === "Sold";
  const isReadyToSale = stageLabel === "ReadyToSale" || stageLabel === "Ready to Sale";

  const remainingEstimates = useMemo(() => {
    const expectedRevenue = Number(profit?.expectedRevenue ?? 0);
    const expectedProfit = Number(profit?.expectedProfit ?? 0);
    const totalCostTillDate = Number(profit?.totalCostTillDate ?? 0);
    const totalSaleAmount = Number(salesSummary?.totalSaleAmount ?? 0);

    const remainingRevenue = Math.max(0, expectedRevenue - totalSaleAmount);
    const approxRealizedProfit = totalSaleAmount - totalCostTillDate;
    const remainingProfit = expectedProfit - approxRealizedProfit;

    return { remainingRevenue, remainingProfit, approxRealizedProfit };
  }, [profit, salesSummary]);

  if (!data) return <div className="p-6">Loading...</div>;

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-[#f6f7f6] via-[#f1f3f2] to-[#ecefed]">

      {/* MOBILE SIDEBAR */}
      <div className={`fixed inset-0 z-40 md:hidden ${sidebarOpen ? "block" : "hidden"}`}>
        <div className="fixed inset-0 bg-black/30" onClick={() => setSidebarOpen(false)}></div>
        <div className="fixed inset-y-0 left-0 w-64 bg-white shadow-lg p-4 overflow-y-auto">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-bold text-lg">Menu</h2>
            <X size={24} className="cursor-pointer" onClick={() => setSidebarOpen(false)} />
          </div>
          <SidebarContent />
        </div>
      </div>

      {/* DESKTOP SIDEBAR */}
      <div className="hidden md:flex md:flex-shrink-0">
        <div className="w-64">
          <SidebarContent />
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6">

        {/* MOBILE MENU BUTTON */}
        <div className="md:hidden mb-4">
          <button
            className="flex items-center px-3 py-2 bg-gray-200 rounded-xl shadow"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={20} />
            <span className="ml-2 font-medium">Menu</span>
          </button>
        </div>

        {/* HEADER */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
         {/* BACK TO DASHBOARD */}
<button
  onClick={() => navigate("/dashboard")}
  className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-2"
>
  <ArrowLeft size={18} />
  <span>Back</span>
</button>

          <div className="flex-1">
            <p className="text-sm text-gray-500">
              Batch &gt; <b>{batchInfo?.batchCode || "N/A"}</b>
            </p>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <h1 className="text-2xl font-semibold">{batchInfo?.batchCode || "Batch Detail"}</h1>
              <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${stageClass}`}>
                {stageLabel}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Bird Type: <b>{batchInfo?.birdType || "N/A"}</b> • Purpose: <b>{batchInfo?.purpose || "N/A"}</b>
            </p>
            {isSold && (
              <div className="mt-3 flex items-center gap-2 text-sm bg-gray-900 text-white px-4 py-2 rounded-xl shadow">
                <Lock size={16} /> Batch is Sold. No further entries allowed.
              </div>
            )}
          </div>

          {/* ACTION BUTTONS */}
<div className="flex gap-2 overflow-x-auto">
  <ActionButton
    disabled={isSold}
    onClick={() => navigate(`/batches/${id}/health-check`)}
    icon={<ShieldCheck size={16} />}
    text="Health Check"
    color="green-900"
  />
  <ActionButton
    disabled={isSold}
    onClick={() => navigate(`/batches/${id}/expense`)}
    icon={<Wallet size={16} />}
    text="Add Expense"
    color="slate-900"
  />
  <ActionButton
    disabled={isSold}
    onClick={() => navigate(`/batches/${id}/daily-entry`)}
    icon={<Plus size={16} />}
    text="Add Today's Data"
    color="green-700"
  />
</div>
</div>
{/* SUMMARY */}
<div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Summary label="Age" value={`${batchInfo?.ageInDays ?? 0} days`} />
          <Summary label="Status" value={stageLabel} />
          <Summary label="Initial" value={birds?.initial ?? 0} />
          <Summary label="Alive" value={birds?.alive ?? 0} />
          <Summary label="On Farm" value={birds?.onFarm ?? 0} money />
          <Summary label="Sold" value={birds?.soldCount ?? 0} />
          <Summary label="Mortality Count" value={birds?.mortalityCount ?? 0} warning/>
          <Summary label="Expected Profit" value={`₹${Number(summary?.expectedProfit ?? 0).toLocaleString()}`} money/>
        </div>

        {/* KPI CARDS */}
{/* BODY STATS – 2x2 GRID */}
<div className="grid grid-cols-2 gap-3 mb-6">

  <div className="bg-white rounded-xl shadow p-3 text-center">
    <p className="text-xs text-gray-500">Avg Body Weight</p>
    <p className="text-lg font-semibold text-gray-900">
      {kpis?.avgWeightG?.value ?? 0} g
    </p>
  </div>

  <div className="bg-white rounded-xl shadow p-3 text-center">
    <p className="text-xs text-gray-500">Feed Intake</p>
    <p className="text-lg font-semibold text-gray-900">
      {kpis?.feedPerBirdG?.value ?? 0} g / bird
    </p>
  </div>

  <div className="bg-white rounded-xl shadow p-3 text-center">
    <p className="text-xs text-gray-500">Mortality</p>
    <p className="text-lg font-semibold text-red-600">
      {Number(kpis?.mortalityPercent?.value ?? 0).toFixed(2)}%
    </p>
  </div>

  <div className="bg-white rounded-xl shadow p-3 text-center">
    <p className="text-xs text-gray-500">FCR</p>
    <p className="text-lg font-semibold text-green-700">
      {kpis?.fcr?.value ?? "-"}
    </p>
  </div>

</div>


        {/* CHARTS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <GlassCard title="Growth: Actual vs Expected">
            <GrowthChart data={charts?.growthTrend || []} />
          </GlassCard>
          <GlassCard title="Feed Intake Trend">
            <FeedChart data={charts?.feedTrend || []} />
          </GlassCard>
        </div>

        {/* TODAY PLAN */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          <Plan title="Feed" recommended={`${todayPlan?.recommended?.feedPerBirdG ?? 0} g`} actual={`${todayPlan?.actual?.feedPerBirdG ?? 0} g`} deviation={`${todayPlan?.deviation?.feedDeviationPercent ?? 0}%`} />
          <Plan title="Water" recommended={`${todayPlan?.recommended?.waterPerBirdMl ?? 0} ml`} actual={`${todayPlan?.actual?.waterPerBirdMl ?? 0} ml`} deviation={`${todayPlan?.deviation?.waterDeviationPercent ?? 0}%`} />
          <Plan title="Support" success={todayPlan?.actual?.supportCategory !== "NONE"} />
        </div>

        {/* SALES + PROFIT + ALERTS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">

          {/* LEFT: Sales + Profit */}
          <div className="grid gap-6">
            {/* Sales Summary */}
            <GlassCard title="Sales Summary">
              {!salesSummary ? (
                <p className="text-sm text-gray-500">No sales recorded yet.</p>
              ) : (
                <>
                  <Row label="Birds Sold" value={salesSummary?.birdsSold ?? 0} />
                  <Row label="Total Weight" value={`${Number(salesSummary?.totalWeightKg ?? 0).toFixed(2)} kg`} />
                  <Row label="Total Sale" value={`₹${Number(salesSummary?.totalSaleAmount ?? 0).toLocaleString()}`} highlight />
                  <Row label="Avg Rate" value={`₹${Number(salesSummary?.avgRatePerKg ?? 0).toFixed(2)} / kg`} />
                  <Row label="Last Sale" value={salesSummary?.lastSaleDate || "N/A"} />

                  {/* Remaining Estimates */}
                  <div className="mt-4 pt-4 border-t">
                    <p className="text-xs font-semibold text-slate-700 mb-2">Remaining Estimate (On Farm Birds)</p>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-2xl border bg-slate-50 px-4 py-3">
                        <p className="text-[11px] text-gray-500">Est. Remaining Revenue</p>
                        <p className="text-lg font-bold text-slate-800">₹{Number(remainingEstimates.remainingRevenue).toLocaleString()}</p>
                      </div>
                      <div className="rounded-2xl border bg-green-50 px-4 py-3">
                        <p className="text-[11px] text-gray-500">Est. Remaining Profit</p>
                        <p className="text-lg font-bold text-green-800">₹{Number(remainingEstimates.remainingProfit).toLocaleString()}</p>
                      </div>
                    </div>
                    <p className="text-[11px] text-gray-400 mt-2">
                      *Profit estimate is approx (based on sales - cost till date).
                    </p>
                  </div>

                  {/* Buttons */}
                  <div className="flex flex-wrap gap-3 mt-4">
                    <button
                      onClick={() => navigate(`/batches/${id}/sales`)}
                      className="flex-1 bg-purple-700 hover:bg-purple-800 text-white py-2 rounded-xl shadow text-sm font-medium flex justify-center items-center gap-2"
                    >
                      <ShoppingCart size={16} /> View Sales
                    </button>
                    <button
                      onClick={() => !isSold && navigate(`/batches/${id}/sales/add`)}
                      disabled={isSold}
                      className={`flex-1 py-2 rounded-xl shadow text-sm font-medium ${
                        isSold ? "bg-gray-200 text-gray-500 cursor-not-allowed border" : "bg-white border hover:bg-gray-50"
                      }`}
                    >
                      + Add Sale
                    </button>
                  </div>
                </>
              )}
            </GlassCard>

            {/* Profit Snapshot */}
            <GlassCard title="Profit Snapshot">
              <Row label="Total Cost" value={`₹${Number(profit?.totalCostTillDate ?? 0).toLocaleString()}`} />
              <Row label="Expected Revenue" value={`₹${Number(profit?.expectedRevenue ?? 0).toLocaleString()}`} />
              <Row label="Expected Profit" value={`₹${Number(profit?.expectedProfit ?? 0).toLocaleString()}`} highlight />
              <Row label="Cost Per Bird" value={`₹${Number(profit?.costPerBird ?? 0).toLocaleString()}`} />

              <button
                onClick={() => navigate(`/batches/${id}/cost-summary`)}
                className="w-full mt-4 flex items-center justify-center gap-2 bg-indigo-700 hover:bg-indigo-800 text-white py-2 rounded-xl shadow text-sm font-medium"
              >
                <BarChart3 size={16} /> View Cost Summary
              </button>
            </GlassCard>
          </div>

          {/* RIGHT: Health Alerts */}
          <GlassCard title="Health Alerts">
            {!healthAlerts || healthAlerts.length === 0 ? (
              <p className="text-sm text-gray-500">No alerts</p>
            ) : (
              healthAlerts.slice(0, 3).map((a) => (
                <div key={a.alertId} className="mb-4 p-4 rounded-2xl border bg-white shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-yellow-100 text-yellow-700">{a?.riskLevel || "N/A"}</span>
                    <span className="text-xs text-gray-400">{a?.date || "N/A"}</span>
                  </div>
                  <p className="font-semibold text-slate-800">{a?.summary || "Health alert detected"}</p>
                  <p className="text-xs text-gray-500 mt-1">Confidence: <b>{Number((a?.confidence ?? 0) * 100).toFixed(0)}%</b></p>
                  {Array.isArray(a?.why) && a.why.length > 0 && (
                    <ul className="list-disc pl-5 mt-2 text-sm text-gray-600 space-y-1">
                      {a.why.slice(0, 2).map((w, idx) => <li key={idx}>{w}</li>)}
                    </ul>
                  )}
                </div>
              ))
            )}

            <button
              onClick={() => navigate(`/health-alerts`)}
              className="w-full mt-3 bg-green-700 hover:bg-green-800 text-white py-2 rounded-xl shadow"
            >
              View All Alerts
            </button>
          </GlassCard>
        </div>

        <p className="text-xs text-gray-400 mt-4">
          Last updated: {lastUpdatedAt ? new Date(lastUpdatedAt).toLocaleString() : "N/A"}
        </p>
      </div>
    </div>
  );
}

/* ---------- REUSABLE COMPONENTS ---------- */

const ActionButton = ({ disabled, onClick, icon, text, color }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg shadow text-sm text-white flex-shrink-0 ${
      disabled ? "bg-gray-300 cursor-not-allowed" : `bg-${color}`
    }`}
  >
    {icon} {text}
  </button>
);

const Summary = ({ label, value, warning, money }) => (
  <div className="bg-white/70 backdrop-blur rounded-2xl px-5 py-4 border border-white/60 shadow-md text-center">
    <div className="text-xs text-gray-500">{label}</div>
    <div className={`text-lg font-semibold mt-1 ${warning ? "text-yellow-600" : money ? "text-green-700" : "text-gray-800"}`}>{value}</div>
  </div>
);

const Kpi = ({ title, value, sub, icon, variant }) => {
  const colors = { green: "from-green-50", emerald: "from-emerald-50", yellow: "from-yellow-50", red: "from-red-50" };
  return (
    <div className={`bg-gradient-to-br ${colors[variant]} to-white rounded-2xl p-5 border border-white/70 shadow-md`}>
      <div className="flex items-center gap-2 mb-2 text-gray-600">{icon}{title}</div>
      <div className="text-2xl font-bold text-green-800">{value}</div>
      <div className="text-sm text-gray-500">{sub}</div>
    </div>
  );
};

const GlassCard = ({ title, children }) => (
  <div className="bg-white/80 backdrop-blur-md rounded-2xl p-5 border border-white/60 shadow-[0_20px_40px_rgba(0,0,0,0.08)]">
    <h3 className="font-semibold mb-3">{title}</h3>
    {children}
  </div>
);

const Plan = ({ title, recommended, actual, deviation, success }) => (
  <div className="bg-white/80 backdrop-blur rounded-2xl p-5 border border-white/60 shadow-md">
    <h4 className="font-medium mb-2">{title}</h4>
    {title === "Support" ? (
      <div className="text-green-700 font-semibold">{success ? "✔ Given" : "✖ Not Given"}</div>
    ) : (
      <>
        <div className="text-sm">Recommended: {recommended}</div>
        <div className="text-sm">Actual: {actual}</div>
        <div className="mt-2 px-3 py-1 bg-red-100 text-red-700 rounded-lg text-sm font-semibold">{deviation}</div>
      </>
    )}
  </div>
);

const Row = ({ label, value, highlight }) => (
  <div className="flex justify-between py-2 border-b last:border-none">
    <span className="text-gray-500">{label}</span>
    <span className={`font-semibold ${highlight ? "text-green-700" : ""}`}>{value}</span>
  </div>
);
