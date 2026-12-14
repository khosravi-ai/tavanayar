import { useState } from "react";
import { Lock, User, Car, AlertCircle, Loader2 } from "lucide-react";
import api from "../services/api";

export default function LoginPage({ onLoginSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { data } = await api.post("/auth/login", { username, password });
      localStorage.setItem("tavanyar_token", data.access_token);
      onLoginSuccess(data.user);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "خطا در برقراری ارتباط با سرور. لطفاً دوباره تلاش کنید."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950">
      <div className="w-full max-w-md bg-slate-900/90 border border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-8 backdrop-blur">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center mb-4">
            <Car className="w-8 h-8 text-teal-400" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            سامانه توانایار
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            شبکه یکپارچه مدیریت موجودی و فروش مجموعه قاسم‌پور
          </p>
        </div>

        {error && (
          <div className="mb-5 flex items-center gap-2 rounded-xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-sm text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              نام کاربری
            </label>
            <div className="relative">
              <User className="w-5 h-5 text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                dir="ltr"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin / accountant / e.baneshi / a.zahraei"
                className="w-full rounded-xl bg-slate-950/80 border border-slate-700 focus:border-teal-400 focus:ring-2 focus:ring-teal-500/20 pr-11 pl-4 py-3 text-slate-100 placeholder:text-slate-600 text-left outline-none transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              رمز عبور
            </label>
            <div className="relative">
              <Lock className="w-5 h-5 text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="w-full rounded-xl bg-slate-950/80 border border-slate-700 focus:border-teal-400 focus:ring-2 focus:ring-teal-500/20 pr-11 pl-4 py-3 text-slate-100 placeholder:text-slate-600 text-left outline-none transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-teal-500 hover:bg-teal-400 disabled:opacity-60 text-slate-950 font-bold py-3 transition flex items-center justify-center gap-2 shadow-lg shadow-teal-500/20"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>در حال بررسی...</span>
              </>
            ) : (
              <span>ورود به سامانه</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
