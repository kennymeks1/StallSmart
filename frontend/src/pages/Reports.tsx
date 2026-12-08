import { useState, useEffect } from "react";
import {
  TrendingUp,
  Package,
  Lock,
  Download,
  Crown,
  Users,
  ShoppingCart,
} from "lucide-react";
import { Card, CardHeader, CardTitle } from "../components/ui/Card";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import { UpgradeModal } from "../components/ui/Modal";
import { formatCurrency } from "../lib/utils";
import { useAuth } from "../context/AuthContext";
import api from "../lib/api";
import { toast } from "sonner";

interface StaffPerformance {
  staffId: string;
  name: string;
  role: string;
  totalSales: number;
  cashSales?: number;
  creditSales: number;
  transactions: number;
}

interface Stats {
  todayTotal: number;
  todayCount: number;
  todayCash: number;
  todayCredit: number;

  periodTotal: number;
  periodCount: number;
  periodCash: number;
  periodCredit: number;
  periodSalesByStaff: StaffPerformance[];

  totalCredit: number;
  lowStockCount: number;
  totalProducts: number;
  allTimeSalesByStaff: StaffPerformance[];
}

export default function Reports() {
  const { isPremium } = useAuth();
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [upgradeFeature, setUpgradeFeature] = useState({
    name: "",
    description: "",
  });
  const [stats, setStats] = useState<Stats | null>(null);
  const [sales, setSales] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState<
    "today" | "yesterday" | "7days" | "30days" | "all"
  >("today");

  const getNigeriaDateString = (date: Date) => {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Lagos",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(date);

    const year = parts.find((part) => part.type === "year")!.value;
    const month = parts.find((part) => part.type === "month")!.value;
    const day = parts.find((part) => part.type === "day")!.value;

    return `${year}-${month}-${day}`;
  };

  const shiftDate = (dateString: string, days: number) => {
    const date = new Date(`${dateString}T00:00:00.000Z`);

    date.setUTCDate(date.getUTCDate() + days);

    return date.toISOString().slice(0, 10);
  };

  const getDateRange = () => {
    const today = getNigeriaDateString(new Date());

    if (dateFilter === "today") {
      return { startDate: today, endDate: today };
    }

    if (dateFilter === "yesterday") {
      const yesterday = shiftDate(today, -1);

      return {
        startDate: yesterday,
        endDate: yesterday,
      };
    }

    if (dateFilter === "7days") {
      return {
        startDate: shiftDate(today, -6),
        endDate: today,
      };
    }

    if (dateFilter === "30days") {
      return {
        startDate: shiftDate(today, -29),
        endDate: today,
      };
    }

    return {};
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const range = getDateRange();
        const params = new URLSearchParams({ limit: "100" });
        if (range.startDate) params.set("startDate", range.startDate);
        if (range.endDate) params.set("endDate", range.endDate);

        if (dateFilter === "all") {
          params.set("period", "all");
        }

        // const [statsRes, salesRes, productsRes] = await Promise.all([
        //   api.get("/sales/stats"),
        //   api.get(`/sales?${params.toString()}`),
        //   api.get("/products"),
        // ]);
        const [statsRes, salesRes, productsRes] = await Promise.all([
          api.get(`/sales/stats?${params.toString()}`),
          api.get(`/sales?${params.toString()}`),
          api.get("/products"),
        ]);

        setStats(statsRes.data);
        setSales(salesRes.data.sales);
        setProducts(productsRes.data);
      } catch {
        toast.error("Failed to load reports");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [dateFilter]);

  // Best selling products
  const productSales: Record<
    string,
    { name: string; qty: number; unit: string; revenue: number }
  > = {};
  sales.forEach((sale) => {
    sale.items?.forEach((item: any) => {
      const id = item.product?._id || item.product;
      if (!productSales[id]) {
        productSales[id] = {
          name: item.productName,
          qty: 0,
          unit: item.unit || "piece",
          revenue: 0,
        };
      }
      productSales[id].qty += item.quantity;
      productSales[id].revenue += item.subtotal;
    });
  });

  const topProducts = Object.values(productSales)
    .sort((a, b) => b.qty - a.qty || b.revenue - a.revenue)
    .slice(0, 5);

  const showUpgrade = (name: string, description: string) => {
    setUpgradeFeature({ name, description });
    setIsUpgradeOpen(true);
  };

  if (loading || !stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Reports</h1>
          <p className="text-slate-500 mt-1">
            Understand how your business is performing
          </p>
        </div>
        {!isPremium && (
          <Button
            variant="outline"
            onClick={() =>
              showUpgrade(
                "Export Reports",
                "Export your sales and profit reports to Excel or PDF. Available only on Premium.",
              )
            }
          >
            <Download size={18} className="mr-2" />
            Export
            <Lock size={14} className="ml-2 text-slate-400" />
          </Button>
        )}
      </div>

      {/* Date Filter */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: "today", label: "Today" },
          { key: "yesterday", label: "Yesterday" },
          { key: "7days", label: "Last 7 Days" },
          { key: "30days", label: "Last 30 Days" },
          { key: "all", label: "All Time" },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setDateFilter(f.key as any)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              dateFilter === f.key
                ? "bg-blue-600 text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* ===== DAILY SUMMARY ===== */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart size={18} className="text-blue-600" />
            Sales Summary
          </CardTitle>
        </CardHeader>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-slate-50 rounded-xl p-4">
            <p className="text-xs text-slate-500 mb-1">Total Sales</p>
            <p className="text-xl font-bold text-slate-900">
              {formatCurrency(stats.periodTotal)}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {stats.periodCount} transactions
            </p>
          </div>
          <div className="bg-emerald-50 rounded-xl p-4">
            <p className="text-xs text-emerald-600 mb-1">Cash Sales</p>
            <p className="text-xl font-bold text-emerald-700">
              {formatCurrency(stats.periodCash || 0)}
            </p>
          </div>
          <div className="bg-amber-50 rounded-xl p-4">
            <p className="text-xs text-amber-600 mb-1">Credit Sales</p>
            <p className="text-xl font-bold text-amber-700">
              {formatCurrency(stats.periodCredit || 0)}
            </p>
          </div>
          <div className="bg-blue-50 rounded-xl p-4">
            <p className="text-xs text-blue-600 mb-1">Outstanding Credit</p>
            <p className="text-xl font-bold text-blue-700">
              {formatCurrency(stats.totalCredit)}
            </p>
          </div>
        </div>

        {/* Sales by Staff - Selected Period */}
        <div>
          <h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <Users size={16} />
            Sales by Team (
            {dateFilter === "today"
              ? "Today"
              : dateFilter === "yesterday"
                ? "Yesterday"
                : dateFilter === "7days"
                  ? "Last 7 Days"
                  : dateFilter === "30days"
                    ? "Last 30 Days"
                    : "All Time"}
            )
          </h4>

          {stats.periodSalesByStaff.length === 0 ? (
            <p className="text-sm text-slate-500">
              No sales recorded during this period.
            </p>
          ) : (
            <div className="space-y-2">
              {stats.periodSalesByStaff.map((staff) => (
                <div
                  key={staff.staffId}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-semibold text-sm">
                      {staff.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {staff.name}

                        <span className="ml-2 text-xs text-slate-400 capitalize">
                          ({staff.role})
                        </span>
                        {/* {staff.role === "admin" && (
                          <span className="ml-2 text-xs text-slate-400">
                            (Owner)
                          </span>
                        )} */}
                      </p>
                      <p className="text-xs text-slate-500">
                        {staff.transactions} sale
                        {staff.transactions !== 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-slate-900">
                      {formatCurrency(staff.totalSales)}
                    </p>
                    <div className="flex gap-2 justify-end mt-0.5">
                      <span className="text-xs text-emerald-600">
                        Cash: {formatCurrency(staff.cashSales || 0)}
                      </span>
                      <span className="text-xs text-amber-600">
                        Credit: {formatCurrency(staff.creditSales)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>

      {/* Overall Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <p className="text-sm text-slate-500">All-time Sales</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {formatCurrency(
              stats.allTimeSalesByStaff.reduce((s, st) => s + st.totalSales, 0),
            )}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Total Products</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {stats.totalProducts}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Low Stock Items</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {stats.lowStockCount}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Total Credit Owed</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">
            {formatCurrency(stats.totalCredit)}
          </p>
        </Card>
      </div>

      {/* ===== PREMIUM SECTION ===== */}
      <div className="relative">
        {!isPremium && (
          <div className="absolute inset-0 z-10 bg-white/80 backdrop-blur-[2px] rounded-xl flex flex-col items-center justify-center p-6">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
              <Crown className="text-blue-600" size={28} />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">
              Unlock Advanced Insights
            </h3>
            <p className="text-slate-600 text-center max-w-md mb-4">
              See best-selling products, full staff performance history, profit
              overview and more.
            </p>
            <Button
              onClick={() =>
                showUpgrade(
                  "Advanced Reports & Profit Insights",
                  "Get detailed analysis of what makes you money and staff performance over time.",
                )
              }
            >
              <Crown size={18} className="mr-2" />
              Upgrade to Premium
            </Button>
          </div>
        )}

        <div
          className={`grid grid-cols-1 lg:grid-cols-2 gap-6 ${
            !isPremium ? "opacity-40 pointer-events-none" : ""
          }`}
        >
          {/* All-time Sales by Staff */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users size={18} className="text-blue-600" />
                Team Performance (All Time)
              </CardTitle>
            </CardHeader>
            <div className="space-y-3">
              {stats.allTimeSalesByStaff.length === 0 ? (
                <p className="text-sm text-slate-500">No sales data yet</p>
              ) : (
                stats.allTimeSalesByStaff.map((staff, index) => (
                  <div
                    key={staff.staffId}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center">
                        {index + 1}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          {staff.name}
                          <span className="ml-2 text-xs text-slate-400 capitalize">
                            ({staff.role})
                          </span>
                          {/* {staff.role === "admin" && (
                            <span className="text-xs text-slate-400 ml-1">
                              (Owner)
                            </span>
                          )} */}
                        </p>
                        <p className="text-xs text-slate-500">
                          {staff.transactions} transactions • Credit given:{" "}
                          {formatCurrency(staff.creditSales)}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm font-semibold text-slate-900">
                      {formatCurrency(staff.totalSales)}
                    </p>
                  </div>
                ))
              )}
            </div>
          </Card>

          {/* Best Selling Products */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp size={18} className="text-emerald-600" />
                Best Selling Products
              </CardTitle>
            </CardHeader>
            <div className="space-y-3">
              {topProducts.length === 0 ? (
                <p className="text-sm text-slate-500">No sales data yet</p>
              ) : (
                topProducts.map((product, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold flex items-center justify-center">
                        {index + 1}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          {product.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {product.qty} {product.unit} sold
                        </p>
                      </div>
                    </div>
                    <p className="text-sm font-semibold text-slate-900">
                      {formatCurrency(product.revenue)}
                    </p>
                  </div>
                ))
              )}
            </div>
          </Card>

          {/* High Stock Items */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package size={18} className="text-amber-600" />
                High Stock Items
              </CardTitle>
            </CardHeader>

            <div className="space-y-3">
              {products
                .filter((product) => product.stockQuantity >= 30)
                .sort((a, b) => b.stockQuantity - a.stockQuantity)
                .slice(0, 4).length === 0 ? (
                <p className="text-sm text-slate-500">
                  No high stock items found.
                </p>
              ) : (
                products
                  .filter((product) => product.stockQuantity >= 30)
                  .sort((a, b) => b.stockQuantity - a.stockQuantity)
                  .slice(0, 4)
                  .map((product) => (
                    <div
                      key={product._id}
                      className="flex items-center justify-between"
                    >
                      <p className="text-sm text-slate-900">{product.name}</p>

                      <Badge variant="warning">
                        {product.stockQuantity} in stock
                      </Badge>
                    </div>
                  ))
              )}
            </div>
          </Card>
        </div>
      </div>

      <UpgradeModal
        isOpen={isUpgradeOpen}
        onClose={() => setIsUpgradeOpen(false)}
        featureName={upgradeFeature.name}
        description={upgradeFeature.description}
      />
    </div>
  );
}
