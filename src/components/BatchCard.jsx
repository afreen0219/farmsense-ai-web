import { CalendarDays, Bird, ShieldAlert, TrendingUp } from "lucide-react";

export default function BatchCard({ data, onView }) {
  const statusLabel = getStatusLabel(data?.status);

  const risk = (data?.health?.riskLevel || "LOW").toUpperCase();
  const riskMeta = getRiskMeta(risk);

  return (
    <div
      onClick={onView}
      className="cursor-pointer bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition p-5"
    >
      {/* TOP */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-800">
            {data?.batchCode || "N/A"}
          </h3>

          <p className="text-xs text-gray-500 mt-1">
            {data?.birdType || "N/A"} • {data?.purpose || "N/A"}
          </p>
        </div>

        {/* STATUS BADGE */}
        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadge(
            data?.status
          )}`}
        >
          {statusLabel}
        </span>
      </div>

      {/* MID INFO */}
      <div className="grid grid-cols-2 gap-3 mt-4">
        <InfoBox
          icon={<CalendarDays size={16} className="text-gray-500" />}
          label="Age"
          value={`${data?.ageInDays ?? 0} days`}
        />

        <InfoBox
          icon={<Bird size={16} className="text-gray-500" />}
          label="On Farm"
          value={data?.birds?.onFarm ?? 0}
        />

        <InfoBox
          icon={<Bird size={16} className="text-gray-500" />}
          label="Sold"
          value={data?.birds?.soldCount ?? 0}
        />

        <InfoBox
          icon={<Bird size={16} className="text-gray-500" />}
          label="Mortality"
          value={data?.birds?.mortalityCount ?? 0}
        />
      </div>

      {/* HEALTH + PROFIT */}
      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className={`p-2 rounded-xl ${riskMeta.bg}`}>
            <ShieldAlert size={16} className={riskMeta.text} />
          </div>

          <div>
            <p className="text-xs text-gray-500">Health Risk</p>
            <p className={`text-sm font-semibold ${riskMeta.text}`}>
              {risk}
              {data?.health?.confidence != null && (
                <span className="text-xs text-gray-400 font-medium">
                  {" "}
                  • {(Number(data.health.confidence) * 100).toFixed(0)}%
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="text-right">
          <p className="text-xs text-gray-500">Expected Profit</p>
          <p className="text-sm font-bold text-green-700">
            ₹{Number(data?.profit?.expectedProfit ?? 0).toLocaleString()}
          </p>
        </div>
      </div>

      {/* SALES */}
      <div className="mt-4 pt-4 border-t flex items-center justify-between">
        <div className="flex items-center gap-2 text-gray-600">
          <TrendingUp size={16} />
          <span className="text-xs">Total Sale</span>
        </div>

        <div className="text-sm font-semibold text-slate-800">
          ₹{Number(data?.sales?.totalSaleAmount ?? 0).toLocaleString()}
          <span className="text-xs text-gray-400 font-medium">
            {data?.sales?.lastSaleDate ? ` • ${data.sales.lastSaleDate}` : ""}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ---------------- SMALL COMPONENTS ---------------- */

const InfoBox = ({ icon, label, value }) => {
  return (
    <div className="bg-slate-50 rounded-xl border px-3 py-2">
      <div className="flex items-center gap-2">
        {icon}
        <p className="text-xs text-gray-500">{label}</p>
      </div>
      <p className="text-base font-bold text-slate-800 mt-1">{value}</p>
    </div>
  );
};

/* ---------------- HELPERS ---------------- */

function getStatusLabel(status) {
  const s = String(status || "").toUpperCase();

  // ✅ Backend status mapping
  if (s === "ACTIVE") return "In Production";
  if (s === "READY_TO_SALE") return "Ready to Sale";
  if (s === "SOLD") return "Sold";

  return "In Production";
}

function getStatusBadge(status) {
  const s = String(status || "").toUpperCase();

  if (s === "READY_TO_SALE") return "bg-blue-100 text-blue-700";
  if (s === "SOLD") return "bg-gray-200 text-gray-700";

  // ACTIVE default
  return "bg-green-100 text-green-700";
}

function getRiskMeta(risk) {
  if (risk === "HIGH") return { bg: "bg-red-100", text: "text-red-700" };
  if (risk === "MEDIUM") return { bg: "bg-yellow-100", text: "text-yellow-700" };
  return { bg: "bg-green-100", text: "text-green-700" };
}
