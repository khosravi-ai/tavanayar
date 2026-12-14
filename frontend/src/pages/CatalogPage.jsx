import { useEffect, useState } from "react";
import { Search, SlidersHorizontal, Car, MapPin, RotateCcw } from "lucide-react";
import api, { API_ORIGIN } from "../services/api";

const INITIAL_FILTERS = {
  q: "",
  brand: "",
  model: "",
  min_price: "",
  max_price: "",
  min_year: "",
  sale_type: "",
  inventory_type: "",
  ownership: "",
  status: "available",
};

const INVENTORY_LABEL = {
  physical: "فیزیکی در نمایشگاه",
  consignment: "امانی",
  presale: "حواله‌ای / پیش‌فروش",
  informational: "صرفاً اطلاعاتی",
};

const SALE_LABEL = {
  corporate: "سازمانی",
  non_corporate: "غیرسازمانی",
  leasing: "لیزینگ",
  voucher: "حواله",
};

export default function CatalogPage({ onSelectCar }) {
  const [meta, setMeta] = useState(null);
  const [cars, setCars] = useState([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchCars = async (activeFilters) => {
    setLoading(true);
    try {
      const params = {};
      Object.entries(activeFilters).forEach(([k, v]) => {
        if (v !== "" && v !== null) params[k] = v;
      });
      const { data } = await api.get("/cars/catalog", { params });
      setCars(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api.get("/cars/meta").then((res) => setMeta(res.data));
    fetchCars(INITIAL_FILTERS);
  }, []);

  const handleApply = (e) => {
    e.preventDefault();
    fetchCars(filters);
  };

  const handleReset = () => {
    setFilters(INITIAL_FILTERS);
    fetchCars(INITIAL_FILTERS);
  };

  const brandNames = meta ? Object.keys(meta.brands_models) : [];
  const modelOptions =
    filters.brand && meta ? meta.brands_models[filters.brand] || [] : [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-5">
      <form onSubmit={handleApply} className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filters.q}
              onChange={(e) => setFilters({ ...filters, q: e.target.value })}
              placeholder="جستجوی سریع برند، مدل، رنگ یا توضیحات..."
              className="w-full rounded-xl bg-slate-900 border border-slate-800 focus:border-teal-400 pr-11 pl-4 py-3 text-sm text-white outline-none"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShowFilters((s) => !s)}
              className="px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-sm text-slate-200 flex items-center gap-2"
            >
              <SlidersHorizontal className="w-4 h-4 text-teal-400" />
              <span>فیلترها</span>
            </button>
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-sm transition"
            >
              جستجو
            </button>
          </div>
        </div>

        {showFilters && meta && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <select
              value={filters.brand}
              onChange={(e) =>
                setFilters({ ...filters, brand: e.target.value, model: "" })
              }
              className="rounded-xl bg-slate-950 border border-slate-800 px-3 py-2.5 text-xs"
            >
              <option value="">همه برندها</option>
              {brandNames.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>

            <select
              value={filters.model}
              onChange={(e) => setFilters({ ...filters, model: e.target.value })}
              disabled={!filters.brand}
              className="rounded-xl bg-slate-950 border border-slate-800 px-3 py-2.5 text-xs disabled:opacity-50"
            >
              <option value="">همه مدل‌ها</option>
              {modelOptions.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>

            <input
              type="number"
              placeholder="حداقل قیمت (تومان)"
              value={filters.min_price}
              onChange={(e) => setFilters({ ...filters, min_price: e.target.value })}
              className="rounded-xl bg-slate-950 border border-slate-800 px-3 py-2.5 text-xs"
            />

            <input
              type="number"
              placeholder="حداکثر قیمت (تومان)"
              value={filters.max_price}
              onChange={(e) => setFilters({ ...filters, max_price: e.target.value })}
              className="rounded-xl bg-slate-950 border border-slate-800 px-3 py-2.5 text-xs"
            />

            <input
              type="number"
              placeholder="حداقل سال ساخت (مثلاً 1402)"
              value={filters.min_year}
              onChange={(e) => setFilters({ ...filters, min_year: e.target.value })}
              className="rounded-xl bg-slate-950 border border-slate-800 px-3 py-2.5 text-xs"
            />

            <select
              value={filters.sale_type}
              onChange={(e) => setFilters({ ...filters, sale_type: e.target.value })}
              className="rounded-xl bg-slate-950 border border-slate-800 px-3 py-2.5 text-xs"
            >
              <option value="">همه انواع فروش</option>
              {meta.sale_type_options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>

            <select
              value={filters.inventory_type}
              onChange={(e) =>
                setFilters({ ...filters, inventory_type: e.target.value })
              }
              className="rounded-xl bg-slate-950 border border-slate-800 px-3 py-2.5 text-xs"
            >
              <option value="">همه وضعیت‌های فیزیکی</option>
              {meta.inventory_type_options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>

            <select
              value={filters.ownership}
              onChange={(e) => setFilters({ ...filters, ownership: e.target.value })}
              className="rounded-xl bg-slate-950 border border-slate-800 px-3 py-2.5 text-xs"
            >
              <option value="">همه مالکیت‌ها (توانا / قاسم‌پور)</option>
              {meta.ownership_options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>

            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="rounded-xl bg-slate-950 border border-slate-800 px-3 py-2.5 text-xs"
            >
              <option value="">همه وضعیت‌ها</option>
              <option value="available">فقط موجود</option>
              <option value="in_negotiation">در حال معامله</option>
              <option value="sold">فروخته شد</option>
            </select>

            <button
              type="button"
              onClick={handleReset}
              className="sm:col-span-2 lg:col-span-3 flex items-center justify-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 py-2.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>پاک کردن فیلترها</span>
            </button>
          </div>
        )}
      </form>

      {loading ? (
        <div className="text-center py-16 text-slate-400 text-sm">
          در حال بارگذاری کاتالوگ...
        </div>
      ) : cars.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-400">
          خودرویی با فیلترهای انتخابی یافت نشد.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cars.map((car) => {
            const cover = car.images?.[0]?.file_path;
            return (
              <div
                key={car.id}
                onClick={() => onSelectCar(car.id)}
                className="cursor-pointer bg-slate-900 hover:bg-slate-900/70 border border-slate-800 hover:border-teal-500/40 rounded-2xl p-3.5 flex gap-3.5 transition group"
              >
                <div className="flex-1 flex flex-col justify-between min-w-0">
                  <div>
                    <h3 className="font-bold text-sm sm:text-base text-white truncate group-hover:text-teal-300 transition">
                      {car.brand} {car.model}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      مدل {car.year} • {car.mileage.toLocaleString("fa-IR")} کیلومتر
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-800 text-slate-300">
                        {INVENTORY_LABEL[car.inventory_type]}
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-800 text-slate-300">
                        {SALE_LABEL[car.sale_type]}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-800/80">
                    <p className="text-teal-400 font-bold text-sm">
                      {car.price.toLocaleString("fa-IR")} تومان
                    </p>
                    <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-1">
                      <MapPin className="w-3 h-3" />
                      <span>
                        {car.branch_name} {car.branch_city ? `(${car.branch_city})` : ""}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="w-28 h-28 sm:w-32 sm:h-32 shrink-0 rounded-xl bg-slate-950 overflow-hidden flex items-center justify-center border border-slate-800">
                  {cover ? (
                    <img
                      src={`${API_ORIGIN}${cover}`}
                      alt={`${car.brand} ${car.model}`}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Car className="w-8 h-8 text-slate-700" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
