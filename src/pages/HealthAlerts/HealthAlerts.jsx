import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CheckCircle,
  Filter,
  ChevronDown,
  ChevronUp,
  ShieldAlert,
  Stethoscope,
  ClipboardList,
  BadgeCheck,
  Menu,
} from "lucide-react";
import toast from "react-hot-toast";

import Sidebar from "../../components/Sidebar";
import HealthAlertService from "../../services/HealthAlertService";

export default function HealthAlerts() {
  const [data, setData] = useState(null);
  const [riskFilter, setRiskFilter] = useState("ALL");
  const [reviewingId, setReviewingId] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [showReviewed, setShowReviewed] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigate = useNavigate();
  const healthAlertService = useMemo(() => new HealthAlertService(), []);

  const safeSummary = useMemo(() => data?.summary || { total: 0, high: 0, medium: 0, low: 0 }, [data]);
  const alerts = useMemo(() => Array.isArray(data?.alerts) ? data.alerts : [], [data]);
  const filteredAlerts = useMemo(() => {
    if (showReviewed) return alerts;
    return alerts.filter((a) => !a?.reviewed);
  }, [alerts, showReviewed]);

  const loadAlerts = async () => {
    try {
      const res = await healthAlertService.fetchAlerts({
        riskLevel: riskFilter === "ALL" ? undefined : riskFilter,
        includeReviewed: showReviewed ? true : false,
      });
      setData(res);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load alerts");
    }
  };

  useEffect(() => {
    loadAlerts();
  }, [riskFilter, showReviewed]);

  const handleMarkReviewed = async (alertId) => {
    try {
      setReviewingId(alertId);
      await healthAlertService.markReviewed(alertId);
      toast.success("Alert marked as reviewed");
      await loadAlerts();
    } catch (err) {
      console.error(err);
      toast.error("Failed to mark alert");
    } finally {
      setReviewingId(null);
    }
  };

  if (!data) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <main className="ml-64 flex-1 p-6">Loading health alerts...</main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* MOBILE SIDEBAR */}
      <div className={`fixed inset-0 z-40 md:hidden transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <Sidebar onClose={() => setSidebarOpen(false)} alertCount={safeSummary.total} />
        <div className="absolute inset-0 bg-black/30" onClick={() => setSidebarOpen(false)}></div>
      </div>

      {/* PC SIDEBAR */}
      <div className="hidden md:block md:w-64">
        <Sidebar alertCount={safeSummary.total} />
      </div>

      <main className="flex-1 p-4 md:p-8">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div className="flex items-center gap-3 w-full md:w-auto">
            {/* MOBILE MENU */}
            <button className="md:hidden p-2 rounded-lg hover:bg-gray-200" onClick={() => setSidebarOpen(true)}>
              <Menu size={20} />
            </button>

            <div className="flex-1">
              <h1 className="text-2xl font-semibold text-slate-800">Health Alerts</h1>
              <p className="text-sm text-gray-500">
                Monitor flock health using AI photo checks & daily observation
              </p>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-2 w-full md:w-auto">
            {/* Show reviewed toggle */}
            <button
              onClick={() => setShowReviewed((p) => !p)}
              className={`px-4 py-2 rounded-xl text-sm border shadow-sm ${
                showReviewed ? "bg-slate-900 text-white border-slate-900" : "bg-white hover:bg-gray-50"
              } w-full md:w-auto`}
            >
              {showReviewed ? "Including Reviewed" : "Active Only"}
            </button>

            {/* FILTER */}
            <div className="relative w-full md:w-auto">
              <select
                value={riskFilter}
                onChange={(e) => setRiskFilter(e.target.value)}
                className="appearance-none bg-white border rounded-xl px-4 py-2 pr-10 text-sm shadow-sm w-full"
              >
                <option value="ALL">All Risks</option>
                <option value="HIGH">High Risk</option>
                <option value="MEDIUM">Medium Risk</option>
                <option value="LOW">Low Risk</option>
              </select>
              <Filter size={16} className="absolute right-3 top-2.5 text-gray-400 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* SUMMARY */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <SummaryCard label="Total Alerts" value={safeSummary.total} />
          <SummaryCard label="High" value={safeSummary.high} danger />
          <SummaryCard label="Medium" value={safeSummary.medium} warning />
          <SummaryCard label="Low" value={safeSummary.low} success />
        </div>

        {/* ALERT LIST */}
        <div className="space-y-4">
          {filteredAlerts.map((alert) => (
            <AlertCard
              key={alert.alertId}
              alert={alert}
              isOpen={openId === alert.alertId}
              onToggle={() => setOpenId((prev) => (prev === alert.alertId ? null : alert.alertId))}
              loading={reviewingId === alert.alertId}
              onViewBatch={() => navigate(`/batches/${alert.batchId}`)}
              onMarkReviewed={() => handleMarkReviewed(alert.alertId)}
            />
          ))}

          {filteredAlerts.length === 0 && (
            <p className="text-center text-gray-500 mt-10">No alerts found for this filter.</p>
          )}
        </div>
      </main>
    </div>
  );
}

/* ---------------- COMPONENTS ---------------- */

const SummaryCard = ({ label, value, danger, warning, success }) => {
  const border =
    danger ? "border-l-4 border-red-500" :
    warning ? "border-l-4 border-yellow-400" :
    success ? "border-l-4 border-green-500" : "border-l-4 border-slate-200";

  return (
    <div className={`bg-white rounded-2xl shadow p-5 ${border}`}>
      <div className="text-sm text-gray-500">{label}</div>
      <div className="text-2xl font-bold text-slate-800">{value}</div>
    </div>
  );
};

const AlertCard = ({ alert, onViewBatch, onMarkReviewed, loading, isOpen, onToggle }) => {
  const riskColors = { HIGH: "bg-red-100 text-red-700", MEDIUM: "bg-yellow-100 text-yellow-700", LOW: "bg-green-100 text-green-700" };
  const risk = alert?.riskLevel || "LOW";
  const confidence = Number(alert?.confidence ?? 0);
  const createdAt = alert?.date ? new Date(alert.date) : null;
  const reviewed = Boolean(alert?.reviewed);
  const reviewedAt = alert?.reviewedAt ? new Date(alert.reviewedAt) : null;
  const hasDetails =
    !!alert?.summary || (Array.isArray(alert?.why) && alert.why.length > 0) ||
    !!alert?.observations || (Array.isArray(alert?.actions) && alert.actions.length > 0) ||
    (Array.isArray(alert?.medicines) && alert.medicines.length > 0) ||
    (Array.isArray(alert?.whenToCallVet) && alert.whenToCallVet.length > 0);

  return (
    <div className="bg-white rounded-2xl shadow border border-gray-100">
      <div className="p-5 flex flex-col md:flex-row justify-between items-start gap-4">
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${riskColors[risk] || "bg-gray-100 text-gray-700"}`}>{risk}</span>
            <span className="text-xs text-gray-400">Confidence: {(confidence * 100).toFixed(0)}%</span>
            {reviewed && <span className="flex items-center gap-1 text-xs px-3 py-1 rounded-full bg-slate-900 text-white"><BadgeCheck size={14}/> Reviewed</span>}
          </div>

          <p className="font-semibold text-slate-800 mb-1">{alert?.summary || "Health check recorded (details not available)."}</p>
          <p className="text-sm text-gray-500">Batch: <b>{alert?.batchCode || "N/A"}</b></p>
          <p className="text-xs text-gray-400 mt-1">{createdAt ? createdAt.toLocaleString() : "Date not available"}{reviewedAt ? ` • Reviewed: ${reviewedAt.toLocaleString()}` : ""}</p>
        </div>

        <div className="flex flex-col md:flex-row md:items-center gap-2 w-full md:w-auto">
          <button onClick={onViewBatch} className="bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded-xl text-sm shadow w-full md:w-auto">View Batch</button>

          <button
            onClick={onToggle}
            disabled={!hasDetails}
            className={`flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm border shadow-sm w-full md:w-auto ${
              hasDetails ? "hover:bg-gray-50" : "opacity-50 cursor-not-allowed bg-gray-50"
            }`}
          >
            {isOpen ? <><ChevronUp size={16}/> Hide Details</> : <><ChevronDown size={16}/> View Details</>}
          </button>

          {!reviewed && (
            <button
              disabled={loading}
              onClick={onMarkReviewed}
              className={`flex items-center justify-center gap-2 border px-4 py-2 rounded-xl text-sm shadow-sm w-full md:w-auto ${
                loading ? "opacity-60 cursor-not-allowed" : "hover:bg-gray-50"
              }`}
            >
              {loading ? "Marking..." : <><CheckCircle size={16}/> Mark Reviewed</>}
            </button>
          )}
        </div>
      </div>

      {isOpen && (
        <div className="px-5 pb-5 space-y-4">
          {Array.isArray(alert?.why) && alert.why.length > 0 && <DetailSection title="Why (AI Reasoning)" icon={<ShieldAlert size={16} className="text-slate-600"/>}>
            <ul className="list-disc ml-5 text-sm text-gray-700 space-y-1">{alert.why.map((w, idx) => <li key={idx}>{w}</li>)}</ul>
          </DetailSection>}

          {alert?.observations && <DetailSection title="Observations" icon={<ClipboardList size={16} className="text-slate-600"/>}>
            <div className="grid grid-cols-2 gap-3">
              <Observation label="Poop" value={alert?.observations?.poop} />
              <Observation label="Bird" value={alert?.observations?.bird} />
              <Observation label="Litter" value={alert?.observations?.litter} />
              <Observation label="Crowd" value={alert?.observations?.crowd} />
            </div>
          </DetailSection>}

          {Array.isArray(alert?.actions) && alert.actions.length > 0 && <DetailSection title="Actions (What to do)" icon={<ShieldAlert size={16} className="text-slate-600"/>}>
            <div className="space-y-3">{alert.actions.map((a, idx) => (
              <div key={idx} className="rounded-2xl border bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-slate-800">{a?.action || "Action"}</p>
                  <span className="text-xs px-2 py-1 rounded-full bg-white border text-gray-600">{a?.priority || "MONITOR"}</span>
                </div>
                {a?.how && <p className="text-sm text-gray-700 mt-2"><b>How:</b> {a.how}</p>}
                {a?.notes && <p className="text-xs text-gray-500 mt-2"><b>Notes:</b> {a.notes}</p>}
              </div>
            ))}</div>
          </DetailSection>}

          {Array.isArray(alert?.medicines) && alert.medicines.length > 0 && <DetailSection title="Medicine / Support" icon={<Stethoscope size={16} className="text-slate-600"/>}>
            <div className="space-y-3">{alert.medicines.map((m, idx) => (
              <div key={idx} className="rounded-2xl border bg-yellow-50 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-slate-800">{m?.name || "Support"}</p>
                  <span className="text-xs px-2 py-1 rounded-full bg-white border text-gray-600">{m?.purpose || "GENERAL"}</span>
                </div>
                <div className="text-sm text-gray-700 mt-2 space-y-1">
                  {m?.dosage && <p><b>Dosage:</b> {m.dosage}</p>}
                  {m?.duration && <p><b>Duration:</b> {m.duration}</p>}
                  {m?.notes && <p className="text-xs text-gray-600"><b>Notes:</b> {m.notes}</p>}
                </div>
              </div>
            ))}</div>
          </DetailSection>}

          {Array.isArray(alert?.whenToCallVet) && alert.whenToCallVet.length > 0 && <DetailSection title="When to Call Vet" icon={<Stethoscope size={16} className="text-slate-600"/>}>
            <ul className="list-disc ml-5 text-sm text-gray-700 space-y-1">{alert.whenToCallVet.map((v, idx) => <li key={idx}>{v}</li>)}</ul>
          </DetailSection>}
        </div>
      )}
    </div>
  );
};

const DetailSection = ({ title, icon, children }) => (
  <div className="mt-4">
    <div className="flex items-center gap-2 mb-2">{icon}<h3 className="text-sm font-semibold text-slate-800">{title}</h3></div>
    <div className="bg-white rounded-2xl p-3">{children}</div>
  </div>
);

const Observation = ({ label, value }) => (
  <div className="rounded-2xl border bg-white px-4 py-3">
    <p className="text-xs text-gray-500">{label}</p>
    <p className="text-sm font-medium text-slate-800 mt-1">{value || "N/A"}</p>
  </div>
);
