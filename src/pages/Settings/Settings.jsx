import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import AuthService from "../../services/AuthService";
import { Menu } from "lucide-react";

const TABS = [
  { key: "farm", label: "Farm Profile" },
  { key: "batch", label: "Batch Defaults" },
  { key: "plans", label: "Feed & Health Plans" },
  { key: "alerts", label: "Alerts & Thresholds" },
  { key: "reports", label: "Reports & Export" },
  { key: "subscription", label: "Subscription" },
  { key: "account", label: "Account & Security" },
];

export default function Settings() {
  const [activeTab, setActiveTab] = useState("farm");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const user = AuthService.getUser();
  const subscription = user?.subscription || null;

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
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div className="flex items-center gap-3 w-full md:w-auto">
            {/* MOBILE MENU */}
            <button
              className="md:hidden p-2 rounded-lg hover:bg-gray-200"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={20} />
            </button>

            <div className="flex-1">
              <h1 className="text-2xl font-semibold">Settings</h1>
              <p className="text-sm text-gray-500">
                Manage farm configuration & system preferences
              </p>
            </div>
          </div>
        </div>

        {/* MAIN GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* LEFT MENU */}
          <div className="bg-white rounded-xl shadow p-2 md:p-4 flex md:flex-col overflow-x-auto md:overflow-visible">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex-shrink-0 md:flex-shrink-auto w-auto md:w-full text-left px-4 py-2 rounded-lg mb-1 text-sm
                  ${
                    activeTab === tab.key
                      ? "bg-green-700 text-white"
                      : "hover:bg-gray-100 text-gray-700"
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* RIGHT CONTENT */}
          <div className="lg:col-span-3 bg-white rounded-xl shadow p-4 md:p-6 space-y-6">
            {activeTab === "farm" && <FarmProfile />}
            {activeTab === "batch" && <BatchDefaults />}
            {activeTab === "plans" && <FeedHealthPlans />}
            {activeTab === "alerts" && <AlertThresholds />}
            {activeTab === "reports" && <ReportsSettings />}
            {activeTab === "subscription" && (
              <SubscriptionSection
                subscription={subscription}
                onUpgrade={() => navigate("/settings/subscription")}
              />
            )}
            {activeTab === "account" && <AccountSettings />}
          </div>
        </div>
      </main>
    </div>
  );
}

/* ---------------- SECTIONS ---------------- */

const FarmProfile = () => (
  <Section title="Farm Profile">
    <Input label="Farm Name" placeholder="Green Valley Poultry Farm" />
    <Input label="Owner Name" placeholder="Wahid Ali" />
    <Input label="Location" placeholder="Village, District, State" />
    <Select label="Farm Type" options={["Broiler", "Layer", "Sonali", "Mixed"]} />
    <Button />
  </Section>
);

const BatchDefaults = () => (
  <Section title="Batch Defaults">
    <Select label="Default Bird Type" options={["Sonali", "Broiler"]} />
    <Input label="Default Batch Size" placeholder="3000" />
    <Input label="Cycle Days" placeholder="32" />
    <Input label="Default Price / Kg (₹)" placeholder="190" />
    <Input label="Mortality Threshold (%)" placeholder="5" />
    <Button />
  </Section>
);

const FeedHealthPlans = () => (
  <Section title="Feed & Health Plans">
    <p className="text-sm text-gray-500 mb-4">
      Day-wise plans are managed from master data
    </p>
    <Button text="Manage Feed Plan" />
    <Button text="Manage Health Plan" secondary />
  </Section>
);

const AlertThresholds = () => (
  <Section title="Alerts & Thresholds">
    <Input label="Feed Deviation Alert (%)" placeholder="10" />
    <Input label="Weight Deviation Alert (%)" placeholder="7" />
    <Input label="FCR Alert Threshold" placeholder="2.0" />
    <Input label="Minimum Alert Confidence (%)" placeholder="60" />
    <Button />
  </Section>
);

const ReportsSettings = () => (
  <Section title="Reports & Export">
    <Select label="Default Report Format" options={["PDF", "Excel"]} />
    <Select label="Language" options={["English", "Hindi"]} />
    <Button />
  </Section>
);

const SubscriptionSection = ({ subscription, onUpgrade }) => {
  const status = subscription?.status || "FREE";

  return (
    <Section title="Subscription">
      <div className="rounded-xl border bg-slate-50 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <p className="text-sm text-gray-500">Current Plan</p>
            <p className="text-xl font-bold text-slate-800 mt-1">{status}</p>
            <p className="text-xs text-gray-500 mt-2">
              Upgrade to unlock more batch credits and premium features.
            </p>
          </div>

          <button
            onClick={onUpgrade}
            className="bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded-lg text-sm font-semibold shadow w-full sm:w-auto"
          >
            Upgrade Now
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <MiniStat label="Batch Credits" value={subscription?.batchCredits ?? "—"} />
          <MiniStat label="Used Credits" value={subscription?.usedCredits ?? "—"} />
          <MiniStat
            label="Remaining"
            value={subscription?.remainingCredits ?? "—"}
            highlight
          />
        </div>
      </div>

      <button
        onClick={onUpgrade}
        className="w-full border hover:bg-gray-50 px-4 py-2 rounded-lg text-sm font-semibold mt-2"
      >
        View Subscription Details
      </button>
    </Section>
  );
};

const MiniStat = ({ label, value, highlight }) => (
  <div className="rounded-xl border bg-white px-4 py-3">
    <p className="text-xs text-gray-500">{label}</p>
    <p
      className={`text-lg font-bold mt-1 ${highlight ? "text-green-700" : "text-slate-800"}`}
    >
      {value}
    </p>
  </div>
);

const AccountSettings = () => (
  <Section title="Account & Security">
    <Input label="Change Password" placeholder="********" />
    <Button text="Update Password" />
    <button className="mt-4 text-red-600 text-sm w-full sm:w-auto">
      Logout from all devices
    </button>
  </Section>
);

/* ---------------- UI HELPERS ---------------- */

const Section = ({ title, children }) => (
  <div>
    <h2 className="text-lg font-semibold mb-4">{title}</h2>
    <div className="space-y-4">{children}</div>
  </div>
);

const Input = ({ label, placeholder }) => (
  <div>
    <label className="block text-sm text-gray-600 mb-1">{label}</label>
    <input
      className="w-full border rounded-lg px-3 py-2 text-sm"
      placeholder={placeholder}
    />
  </div>
);

const Select = ({ label, options }) => (
  <div>
    <label className="block text-sm text-gray-600 mb-1">{label}</label>
    <select className="w-full border rounded-lg px-3 py-2 text-sm">
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  </div>
);

const Button = ({ text = "Save Changes", secondary }) => (
  <button
    className={`px-4 py-2 rounded-lg text-sm mt-2 w-full sm:w-auto ${
      secondary
        ? "border hover:bg-gray-50"
        : "bg-green-700 hover:bg-green-800 text-white"
    }`}
  >
    {text}
  </button>
);
