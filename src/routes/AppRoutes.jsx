import { Routes, Route, Navigate } from "react-router-dom";

import Login from "../pages/Login/Login";
import Signup from "../pages/Signup/Signup"; // ✅ NEW
import Dashboard from "../pages/Dashboard/Dashboard";
import Batches from "../pages/Batches/Batches";
import BatchDetail from "../pages/BatchDetail/BatchDetail";
import AddBatch from "../pages/AddBatch/AddBatch";
import DailyEntry from "../pages/DailyEntry/DailyEntry";
import HealthAlerts from "../pages/HealthAlerts/HealthAlerts";

// 💰 PROFIT & COSTS
import ProfitCosts from "../pages/ProfitCosts/ProfitCosts";
import BatchProfitDetail from "../pages/BatchProfitDetail/BatchProfitDetail";

// ⚙️ SETTINGS
import Settings from "../pages/Settings/Settings";

// 💸 EXPENSE
import AddExpense from "../pages/BatchExpense/AddExpense";

// 📌 Batch Cost Summary page
import BatchCostSummary from "../pages/BatchCostSummary/BatchCostSummary";
import ViewSales from "../pages/BatchSales/ViewSales";
import AddSale from "../pages/BatchSales/AddSale";
import HealthCheck from "../pages/HealthCheck/HealthCheck";
import SettingsSubscription from "../pages/SettingsSubscription/SettingsSubscription";


export default function AppRoutes() {
  return (
    <Routes>
      {/* AUTH */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} /> {/* ✅ NEW */}

      {/* MAIN */}
      <Route path="/dashboard" element={<Dashboard />} />

      {/* BATCHES */}
      <Route path="/batches" element={<Batches />} />
      <Route path="/batches/new" element={<AddBatch />} />
      <Route path="/batches/:id" element={<BatchDetail />} />
      <Route path="/batches/:id/daily-entry" element={<DailyEntry />} />

      {/* 💸 Additional Expense */}
      <Route path="/batches/:id/expense" element={<AddExpense />} />

      {/* 📌 Batch Cost Summary */}
      <Route path="/batches/:id/cost-summary" element={<BatchCostSummary />} />

      {/* HEALTH ALERTS */}
      <Route path="/health-alerts" element={<HealthAlerts />} />

      {/* 💰 PROFIT & COSTS */}
      <Route path="/profit" element={<ProfitCosts />} />
      <Route path="/profit/batch/:id" element={<BatchProfitDetail />} />

      {/* ⚙️ SETTINGS */}
      <Route path="/settings" element={<Settings />} />

      {/* SALES */}
      <Route path="/batches/:id/sales" element={<ViewSales />} />
      <Route path="/batches/:id/sales/add" element={<AddSale />} />

      {/* HEALTH CHECK */}
      <Route path="/batches/:id/health-check" element={<HealthCheck />} />

      {/* FALLBACK */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
      <Route path="/settings/subscription" element={<SettingsSubscription />} />

    </Routes>
  );
}
