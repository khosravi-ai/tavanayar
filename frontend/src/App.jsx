import { useEffect, useState } from "react";
import {
  Car,
  LayoutGrid,
  LogOut,
  Wrench,
  FileText,
  FileCheck2,
  BarChart3,
} from "lucide-react";
import api from "./services/api";
import LoginPage from "./pages/LoginPage";
import BranchPanelPage from "./pages/BranchPanelPage";
import CatalogPage from "./pages/CatalogPage";
import CarDetailPage from "./pages/CarDetailPage";
import DealsPage from "./pages/DealsPage";
import AccountingPage from "./pages/AccountingPage";
import ExecutiveDashboardPage from "./pages/ExecutiveDashboardPage";

function getDefaultPage(role) {
  if (role === "executive_admin") return "dashboard";
  if (role === "sales_accountant") return "accounting";
  return "catalog";
}

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [activePage, setActivePage] = useState("catalog");
  const [selectedCarId, setSelectedCarId] = useState(null);
  const [presentationMode, setPresentationMode] = useState(false);

  const handleAuthSuccess = (userData) => {
    setUser(userData);
    setActivePage(getDefaultPage(userData.role));
  };

  useEffect(() => {
    const token = localStorage.getItem("tavanyar_token");
    if (!token) {
      setChecking(false);
      return;
    }
    api
      .get("/auth/me")
      .then((res) => handleAuthSuccess(res.data))
      .catch(() => localStorage.removeItem("tavanyar_token"))
      .finally(() => setChecking(false));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("tavanyar_token");
    setUser(null);
    setSelectedCarId(null);
    setPresentationMode(false);
  };

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-300">
        در حال بارگذاری سامانه توانایار...
      </div>
    );
  }

  if (!user) {
    return <LoginPage onLoginSuccess={handleAuthSuccess} />;
  }

  const isExecutive = user.role === "executive_admin";
  const canManageBranch =
    user.role === "branch_manager" || user.role === "executive_admin";
  const canRegisterDeals =
    user.role === "sales_agent" ||
    user.role === "branch_manager" ||
    user.role === "executive_admin";
  const canAccessAccounting =
    user.role === "sales_accountant" || user.role === "executive_admin";

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* در حالت نمایش به مشتری، نوار ناوبری داخلی نیز مخفی می‌شود */}
      {!presentationMode && (
        <nav className="bg-slate-900/95 border-b border-slate-800 sticky top-0 z-30 backdrop-blur">
          <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center">
                <Car className="w-5 h-5 text-teal-400" />
              </div>
              <div>
                <span className="font-bold text-white text-sm sm:text-base">
                  توانایار
                </span>
                <p className="text-[11px] text-slate-400">
                  {user.full_name} • {user.branch_name} ({user.role_fa})
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isExecutive && (
                <button
                  onClick={() => {
                    setSelectedCarId(null);
                    setActivePage("dashboard");
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                    activePage === "dashboard"
                      ? "bg-teal-500 text-slate-950"
                      : "bg-slate-800 text-slate-300 hover:text-white"
                  }`}
                >
                  <BarChart3 className="w-4 h-4" />
                  <span>داشبورد</span>
                </button>
              )}

              <button
                onClick={() => {
                  setSelectedCarId(null);
                  setActivePage("catalog");
                }}
                className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                  activePage === "catalog"
                    ? "bg-teal-500 text-slate-950"
                    : "bg-slate-800 text-slate-300 hover:text-white"
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
                <span>کاتالوگ</span>
              </button>

              {canManageBranch && (
                <button
                  onClick={() => {
                    setSelectedCarId(null);
                    setActivePage("branch");
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                    activePage === "branch"
                      ? "bg-teal-500 text-slate-950"
                      : "bg-slate-800 text-slate-300 hover:text-white"
                  }`}
                >
                  <Wrench className="w-4 h-4" />
                  <span>مدیریت شعبه</span>
                </button>
              )}

              {canRegisterDeals && (
                <button
                  onClick={() => {
                    setSelectedCarId(null);
                    setActivePage("deals");
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                    activePage === "deals"
                      ? "bg-teal-500 text-slate-950"
                      : "bg-slate-800 text-slate-300 hover:text-white"
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  <span>معاملات</span>
                </button>
              )}

              {canAccessAccounting && (
                <button
                  onClick={() => {
                    setSelectedCarId(null);
                    setActivePage("accounting");
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                    activePage === "accounting"
                      ? "bg-teal-500 text-slate-950"
                      : "bg-slate-800 text-slate-300 hover:text-white"
                  }`}
                >
                  <FileCheck2 className="w-4 h-4" />
                  <span>حسابداری</span>
                </button>
              )}

              <button
                onClick={handleLogout}
                className="p-2 rounded-xl text-rose-400 hover:bg-rose-500/10 transition"
                title="خروج"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </nav>
      )}

      {activePage === "dashboard" && isExecutive ? (
        <ExecutiveDashboardPage />
      ) : activePage === "accounting" && canAccessAccounting ? (
        <AccountingPage />
      ) : activePage === "deals" && canRegisterDeals ? (
        <DealsPage />
      ) : activePage === "branch" && canManageBranch ? (
        <BranchPanelPage user={user} />
      ) : selectedCarId ? (
        <CarDetailPage
          carId={selectedCarId}
          onBack={() => {
            setPresentationMode(false);
            setSelectedCarId(null);
          }}
          presentationMode={presentationMode}
          setPresentationMode={setPresentationMode}
        />
      ) : (
        <CatalogPage onSelectCar={setSelectedCarId} />
      )}
    </div>
  );
}
