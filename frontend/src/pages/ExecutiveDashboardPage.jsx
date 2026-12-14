import { useEffect, useState } from "react";
import {
  BarChart3,
  Car,
  TrendingUp,
  AlertTriangle,
  Clock,
  Building2,
} from "lucide-react";
import api from "../services/api";

export default function ExecutiveDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/dashboard/executive")
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="max-w-7xl mx-auto p-10 text-center text-slate-400 text-sm">
        در حال بارگذاری آمار لحظه‌ای شعب...
      </div>
    );
  }

  const { kpis, branches } = data;

  const cards = [
    {
      title: "کل خودروهای موجود",
      value: kpis.total_available_cars,
      sub: `${kpis.total_in_negotiation.toLocaleString("fa-IR")} خودرو در حال معامله`,
      icon: Car,
      color: "text-teal-400 bg-teal-500/15 border-teal-500/30",
    },
    {
      title: "تعداد فروش ماه",
      value: kpis.monthly_sales_count,
      sub: `${kpis.approved_deals_count.toLocaleString("fa-IR")} پرونده تأیید نهایی‌شده`,
      icon: TrendingUp,
      color: "text-emerald-400 bg-emerald-500/15 border-emerald-500/30",
    },
    {
      title: "پرونده‌های دارای نقص",
      value: kpis.defective_deals_count,
      sub: "نیازمند پیگیری و تکمیل مدرک توسط شعبه",
      icon: AlertTriangle,
      color: "text-rose-400 bg-rose-500/15 border-rose-500/30",
    },
    {
      title: "در انتظار بررسی مالی",
      value: kpis.pending_deals_count,
      sub: "در کارتابل حسابداری فروش",
      icon: Clock,
      color: "text-amber-400 bg-amber-500/15 border-amber-500/30",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      <div className="flex items-center gap-2.5">
        <BarChart3 className="w-6 h-6 text-teal-400" />
        <div>
          <h1 className="text-xl font-bold text-white">داشبورد مدیریت ارشد</h1>
          <p className="text-xs text-slate-400">
            رصد لحظه‌ای موجودی خودروها، فروش‌ها و وضعیت پرونده‌های مالی کل شعب
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.title}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-start justify-between"
            >
              <div>
                <p className="text-xs text-slate-400">{c.title}</p>
                <p className="text-3xl font-extrabold text-white mt-2">
                  {c.value.toLocaleString("fa-IR")}
                </p>
                <p className="text-[11px] text-slate-500 mt-2">{c.sub}</p>
              </div>
              <div
                className={`w-11 h-11 rounded-xl border flex items-center justify-center ${c.color}`}
              >
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-slate-800 flex items-center gap-2">
          <Building2 className="w-5 h-5 text-teal-400" />
          <h2 className="font-bold text-white text-base">
            جدول رصد موجودی و عملکرد شعب
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="bg-slate-950/70 text-slate-400 text-xs">
              <tr>
                <th className="py-3.5 px-4">نام شعبه</th>
                <th className="py-3.5 px-4">شهر</th>
                <th className="py-3.5 px-4 text-center">خودروی موجود</th>
                <th className="py-3.5 px-4 text-center">در حال معامله</th>
                <th className="py-3.5 px-4 text-center">فروخته‌شده</th>
                <th className="py-3.5 px-4 text-center">کل پرونده‌ها</th>
                <th className="py-3.5 px-4 text-center">تأیید نهایی</th>
                <th className="py-3.5 px-4 text-center">نقص مدرک</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {branches.map((b) => (
                <tr key={b.branch_id} className="hover:bg-slate-800/30 transition">
                  <td className="py-3.5 px-4 font-semibold text-white">
                    {b.branch_name}
                  </td>
                  <td className="py-3.5 px-4 text-slate-400">{b.city}</td>
                  <td className="py-3.5 px-4 text-center text-teal-400 font-bold">
                    {b.available_cars.toLocaleString("fa-IR")}
                  </td>
                  <td className="py-3.5 px-4 text-center text-amber-300">
                    {b.in_negotiation_cars.toLocaleString("fa-IR")}
                  </td>
                  <td className="py-3.5 px-4 text-center text-slate-300">
                    {b.sold_cars.toLocaleString("fa-IR")}
                  </td>
                  <td className="py-3.5 px-4 text-center text-white font-medium">
                    {b.total_deals.toLocaleString("fa-IR")}
                  </td>
                  <td className="py-3.5 px-4 text-center text-emerald-400 font-medium">
                    {b.approved_deals.toLocaleString("fa-IR")}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    {b.defective_deals > 0 ? (
                      <span className="px-2.5 py-0.5 rounded-lg bg-rose-500/15 text-rose-300 text-xs font-bold">
                        {b.defective_deals.toLocaleString("fa-IR")}
                      </span>
                    ) : (
                      <span className="text-slate-500">۰</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
