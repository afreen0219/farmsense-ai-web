import { Link, useLocation, useNavigate } from "react-router-dom";
import { Home, Layers, Bell, IndianRupee, Settings, LogOut } from "lucide-react";
import AuthService from "../services/AuthService";

export default function Sidebar({ alertCount = 0 }) {
  const location = useLocation();
  const navigate = useNavigate();

  const user = AuthService.getUser();

  const subscriptionStatus = (user?.subscription?.status || "FREE").toUpperCase();
  const planLabel =
    subscriptionStatus === "TRIAL"
      ? "FREE TRIAL"
      : subscriptionStatus === "BASIC"
      ? "BASIC"
      : subscriptionStatus;

  const isPaid = ["PRO", "PAID", "PREMIUM"].includes(subscriptionStatus);

  const menu = [
    { name: "Dashboard", path: "/dashboard", icon: Home },
    { name: "Batches", path: "/batches", icon: Layers },
    {
      name: "Health Alerts",
      path: "/health-alerts",
      icon: Bell,
      badge: alertCount,
    },
    { name: "Profit & Costs", path: "/profit", icon: IndianRupee },
    { name: "Settings", path: "/settings", icon: Settings },
  ];

  const handleLogout = () => {
    AuthService.logout();
    navigate("/login");
  };

  const isActive = (path) =>
    location.pathname === path || location.pathname.startsWith(path + "/");

  return (
    <aside
      className="fixed left-0 top-0 w-64 h-screen text-white flex flex-col z-40 bg-cover bg-center"
      style={{ backgroundImage: "url(/sidebar-bg.png)" }}
    >
      <div className="absolute inset-0 bg-black/40 z-0"></div>

      <div className="relative z-10 flex flex-col h-full">
        {/* ✅ HEADER */}
        <div className="p-6">
          {/* App Name */}
          <div className="text-2xl font-bold leading-tight">
            🌱 FarmSense AI
          </div>

          {/* Subtitle */}
          <div className="text-[11px] text-white/70 mt-1">
            Smart Poultry Monitoring
          </div>

          {/* ✅ Current Plan + Upgrade button in same row */}
          <div className="mt-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-white/70">Current Plan</span>

              <span
                className={`text-[11px] px-2 py-0.5 rounded-full font-semibold border backdrop-blur
                  ${
                    isPaid
                      ? "bg-green-400/20 border-green-300/30 text-green-100"
                      : "bg-white/15 border-white/20 text-white"
                  }`}
              >
                {planLabel}
              </span>
            </div>

            {/* Upgrade Button moved here ✅ */}
            <button
              onClick={() => navigate("/settings/subscription")}
              className={`text-[11px] px-3 py-1 rounded-full font-semibold border transition backdrop-blur
                ${
                  isPaid
                    ? "bg-white/15 hover:bg-white/25 border-white/25 text-white"
                    : "bg-white/15 hover:bg-white/25 border-white/25 text-white"
                }`}
              title="Subscription"
            >
              {isPaid ? "Manage" : "Upgrade"}
            </button>
          </div>
        </div>

        {/* ✅ MENU */}
        <nav className="flex-1 px-4 space-y-2 mt-2">
          {menu.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);

            return (
              <Link to={item.path} key={item.name}>
                <div
                  className={`flex items-center justify-between px-4 py-2 rounded-lg cursor-pointer transition
                    ${active ? "bg-green-800/80" : "hover:bg-green-800/60"}`}
                >
                  <div className="flex items-center gap-2">
                    <Icon size={18} />
                    <span className="text-sm">{item.name}</span>
                  </div>

                  {item.badge > 0 && (
                    <span className="bg-red-500 text-xs px-2 py-0.5 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* ✅ LOGOUT */}
        <div
          onClick={handleLogout}
          className="mx-4 mb-6 flex items-center gap-2 px-4 py-2 rounded-lg cursor-pointer hover:bg-green-800/60"
        >
          <LogOut size={18} />
          <span className="text-sm">Logout</span>
        </div>
      </div>
    </aside>
  );
}
