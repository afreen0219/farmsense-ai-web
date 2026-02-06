import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Crown, Menu } from "lucide-react";
import Sidebar from "../../components/Sidebar";
import AuthService from "../../services/AuthService";

export default function SettingsSubscription() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const user = AuthService.getUser();
  const subscription = user?.subscription || null;

  const planName = subscription?.status || "FREE";

  const stats = useMemo(() => {
    return {
      batchCredits: subscription?.batchCredits ?? 0,
      usedCredits: subscription?.usedCredits ?? 0,
      remainingCredits: subscription?.remainingCredits ?? 0,
    };
  }, [subscription]);

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* MOBILE SIDEBAR */}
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

      {/* PC SIDEBAR */}
      <div className="hidden md:block md:w-64">
        <Sidebar />
      </div>

      <main className="flex-1 p-4 md:p-8">
        {/* HEADER */}
<div className="flex items-center justify-between mb-6">
  <div className="flex items-center gap-3">

    {/* 🔙 BACK ARROW YAHAN */}
    <button
      onClick={() => navigate("/settings")}
      className="p-2 rounded-lg hover:bg-gray-200 border mr-2"
    >
      <ArrowLeft size={20} />
    </button>

    <h1 className="text-2xl font-semibold text-slate-800">
      Subscription
    </h1>
  </div>
</div>

        {/* CURRENT PLAN & UPGRADE */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* CURRENT PLAN */}
          <div className="bg-white rounded-2xl shadow p-6 border">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm text-gray-500">Current Plan</p>
                <p className="text-2xl font-bold text-slate-800 mt-1">
                  {planName}
                </p>
              </div>

              <div className="px-3 py-1 rounded-full bg-green-50 border text-green-700 text-xs font-semibold">
                Active
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5">
              <MiniStat label="Credits" value={stats.batchCredits} />
              <MiniStat label="Used" value={stats.usedCredits} />
              <MiniStat
                label="Remaining"
                value={stats.remainingCredits}
                highlight
              />
            </div>

            <p className="text-xs text-gray-500 mt-4">
              Credits = how many batches you can create.
            </p>
          </div>

          {/* UPGRADE CARD */}
          <div className="lg:col-span-2 bg-gradient-to-br from-green-700 to-green-900 rounded-2xl shadow p-6 text-white flex flex-col justify-between">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Crown size={18} />
                  <p className="font-semibold">Upgrade to PRO</p>
                </div>

                <p className="text-sm text-white/80 mt-2">
                  Unlock more batch credits + advanced AI health insights.
                </p>

                <div className="mt-4 space-y-2 text-sm">
                  <Feature text="Unlimited Health Check (photos)" />
                  <Feature text="More batch credits per month" />
                  <Feature text="Detailed alerts + medicines guidance" />
                  <Feature text="Profit & cost reports export" />
                </div>
              </div>

              <button
                onClick={() => alert("Payment integration later 🙂")}
                className="bg-white text-green-900 font-semibold px-5 py-2 rounded-xl shadow hover:bg-white/90 mt-4 md:mt-0 w-full md:w-auto"
              >
                Upgrade Now
              </button>
            </div>

            <p className="text-xs text-white/70 mt-4">
              *Payment integration can be added later (Razorpay/Stripe).
            </p>
          </div>
        </div>

        {/* PLAN LIST */}
        <div className="mt-6 bg-white rounded-2xl shadow border p-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">
            Available Plans
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <PlanCard
              title="FREE"
              price="₹0"
              desc="Best for trial"
              features={[
                "1 batch credit",
                "Basic alerts",
                "Health check limited",
              ]}
              active={planName === "TRIAL" || planName === "FREE"}
            />

            <PlanCard
              title="PRO"
              price="₹499 / month"
              desc="Best for regular farmers"
              features={[
                "10 batch credits",
                "Unlimited health checks",
                "Detailed action plan + medicine suggestions",
              ]}
              highlight
            />

            <PlanCard
              title="ENTERPRISE"
              price="Custom"
              desc="For integrators / large farms"
              features={[
                "Unlimited batches",
                "Multi-user access",
                "Priority support",
              ]}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

/* ---------------- UI ---------------- */

const MiniStat = ({ label, value, highlight }) => (
  <div className="rounded-xl border bg-slate-50 px-4 py-3">
    <p className="text-xs text-gray-500">{label}</p>
    <p
      className={`text-lg font-bold mt-1 ${
        highlight ? "text-green-700" : "text-slate-800"
      }`}
    >
      {value}
    </p>
  </div>
);

const Feature = ({ text }) => (
  <div className="flex items-center gap-2">
    <CheckCircle2 size={16} className="text-white" />
    <span>{text}</span>
  </div>
);

const PlanCard = ({ title, price, desc, features, active, highlight }) => (
  <div
    className={`rounded-2xl border p-5 shadow-sm flex flex-col justify-between ${
      highlight ? "border-green-500 bg-green-50" : "bg-white"
    }`}
  >
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-sm text-gray-500">{desc}</p>
        <h3 className="text-xl font-bold text-slate-800">{title}</h3>
      </div>

      {active && (
        <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700 font-semibold">
          Current
        </span>
      )}
    </div>

    <p className="text-2xl font-bold text-slate-800 mt-3">{price}</p>

    <ul className="mt-4 space-y-2 text-sm text-gray-700">
      {features.map((f, idx) => (
        <li key={idx} className="flex items-center gap-2">
          <CheckCircle2 size={16} className="text-green-700" />
          {f}
        </li>
      ))}
    </ul>

    <button
      onClick={() => alert("Upgrade flow later 🙂")}
      className={`w-full mt-5 px-4 py-2 rounded-xl text-sm font-semibold shadow ${
        highlight
          ? "bg-green-700 hover:bg-green-800 text-white"
          : "border hover:bg-gray-50"
      }`}
    >
      {title === "FREE" ? "You are on FREE" : "Choose Plan"}
    </button>
  </div>
);
