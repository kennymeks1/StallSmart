// import { useEffect, useState } from "react";
// import { Card } from "../components/ui/Card";
// import Button from "../components/ui/Button";
// import Badge from "../components/ui/Badge";
// import { formatCurrency } from "../lib/utils";
// import api from "../lib/api";
// import { toast } from "sonner";
// import { useAuth } from "../context/AuthContext";

// interface SaleItem {
//   _id: string;
//   productName: string;
//   quantity: number;
//   unit: string;
//   unitPrice: number;
//   subtotal: number;
// }

// interface Sale {
//   _id: string;
//   totalAmount: number;
//   paymentType: "cash" | "credit";
//   customerName?: string | null;
//   createdAt: string;
//   soldBy?: {
//     _id: string;
//     name: string;
//     role: string;
//   };
//   items: SaleItem[];
// }

// interface Pagination {
//   totalSales: number;
//   currentPage: number;
//   totalPages: number;
//   limit: number;
// }

// export default function SalesRegister() {
//   const [sales, setSales] = useState<Sale[]>([]);
//   const [pagination, setPagination] = useState<Pagination | null>(null);
//   const [page, setPage] = useState(1);
//   const [loading, setLoading] = useState(true);
//   const [dateFilter, setDateFilter] = useState<
//     "today" | "yesterday" | "7days" | "30days" | "all"
//   >("today");

//   const [paymentFilter, setPaymentFilter] = useState<"all" | "cash" | "credit">(
//     "all",
//   );

//   const { user, isPremium } = useAuth();

//   const [staffList, setStaffList] = useState<
//     { _id: string; name: string; role: string }[]
//   >([]);

//   const [sellerFilter, setSellerFilter] = useState("all");

//   const getNigeriaDateString = (date: Date) => {
//     const parts = new Intl.DateTimeFormat("en-GB", {
//       timeZone: "Africa/Lagos",
//       year: "numeric",
//       month: "2-digit",
//       day: "2-digit",
//     }).formatToParts(date);

//     const year = parts.find((part) => part.type === "year")!.value;
//     const month = parts.find((part) => part.type === "month")!.value;
//     const day = parts.find((part) => part.type === "day")!.value;

//     return `${year}-${month}-${day}`;
//   };

//   const shiftDate = (dateString: string, days: number) => {
//     const date = new Date(`${dateString}T00:00:00.000Z`);
//     date.setUTCDate(date.getUTCDate() + days);
//     return date.toISOString().slice(0, 10);
//   };

//   const sellers = [
//     ...(user ? [{ _id: user._id, name: user.name, role: user.role }] : []),
//     ...staffList,
//   ];

//   const getDateRange = () => {
//     const today = getNigeriaDateString(new Date());

//     if (dateFilter === "today") {
//       return { startDate: today, endDate: today };
//     }

//     if (dateFilter === "yesterday") {
//       const yesterday = shiftDate(today, -1);
//       return { startDate: yesterday, endDate: yesterday };
//     }

//     if (dateFilter === "7days") {
//       return { startDate: shiftDate(today, -6), endDate: today };
//     }

//     if (dateFilter === "30days") {
//       return { startDate: shiftDate(today, -29), endDate: today };
//     }

//     return {};
//   };

//   useEffect(() => {
//     const fetchStaff = async () => {
//       if (!isPremium || user?.role !== "admin") return;

//       try {
//         const response = await api.get("/staff");
//         setStaffList(response.data);
//       } catch (error) {
//         toast.error("Failed to load staff members");
//       }
//     };

//     fetchStaff();
//   }, [isPremium, user?.role]);

//   useEffect(() => {
//     const fetchSales = async () => {
//       try {
//         setLoading(true);

//         const range = getDateRange();

//         const params = new URLSearchParams({
//           limit: "20",
//           page: String(page),
//         });

//         if (range.startDate) {
//           params.set("startDate", range.startDate);
//         }

//         if (range.endDate) {
//           params.set("endDate", range.endDate);
//         }

//         if (paymentFilter !== "all") {
//           params.set("paymentType", paymentFilter);
//         }

//         const response = await api.get(`/sales?${params.toString()}`);

//         setSales(response.data.sales);
//         setPagination(response.data.pagination);
//       } catch (error) {
//         toast.error("Failed to load sales records");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchSales();
//   }, [page, dateFilter, paymentFilter]);

//   const formatSaleDate = (dateString: string) => {
//     const date = new Date(dateString);

//     const today = new Intl.DateTimeFormat("en-CA", {
//       timeZone: "Africa/Lagos",
//       year: "numeric",
//       month: "2-digit",
//       day: "2-digit",
//     }).format(new Date());

//     const saleDay = new Intl.DateTimeFormat("en-CA", {
//       timeZone: "Africa/Lagos",
//       year: "numeric",
//       month: "2-digit",
//       day: "2-digit",
//     }).format(date);

//     const yesterdayDate = new Date(`${today}T00:00:00Z`);
//     yesterdayDate.setUTCDate(yesterdayDate.getUTCDate() - 1);
//     const yesterday = yesterdayDate.toISOString().slice(0, 10);

//     const dateLabel =
//       saleDay === today
//         ? "Today"
//         : saleDay === yesterday
//           ? "Yesterday"
//           : new Intl.DateTimeFormat("en-NG", {
//               day: "numeric",
//               month: "short",
//               year: "numeric",
//               timeZone: "Africa/Lagos",
//             }).format(date);

//     const timeLabel = new Intl.DateTimeFormat("en-NG", {
//       hour: "numeric",
//       minute: "2-digit",
//       timeZone: "Africa/Lagos",
//     }).format(date);

//     return `${dateLabel} · ${timeLabel}`;
//   };

//   return (
//     <div className="space-y-6">
//       {/* Page Header */}
//       <div>
//         <h1 className="text-2xl font-bold text-slate-900">Sales Register</h1>
//         <p className="text-sm text-slate-500 mt-1">
//           View and keep track of all your shop transactions.
//         </p>
//       </div>

//       {/* Transaction Filters */}
//       <Card>
//         <div className="space-y-4">
//           <div>
//             <p className="text-sm font-semibold text-slate-700 mb-2">
//               Filter by date
//             </p>

//             <div className="flex flex-wrap gap-2">
//               {[
//                 { key: "today", label: "Today" },
//                 { key: "yesterday", label: "Yesterday" },
//                 { key: "7days", label: "Last 7 Days" },
//                 { key: "30days", label: "Last 30 Days" },
//                 { key: "all", label: "All Time" },
//               ].map((filter) => (
//                 <button
//                   key={filter.key}
//                   onClick={() => {
//                     setPage(1);
//                     setDateFilter(filter.key as typeof dateFilter);
//                   }}
//                   className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
//                     dateFilter === filter.key
//                       ? "bg-blue-600 text-white"
//                       : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
//                   }`}
//                 >
//                   {filter.label}
//                 </button>
//               ))}
//             </div>
//           </div>

//           <div>
//             <p className="text-sm font-semibold text-slate-700 mb-2">
//               Payment type
//             </p>

//             <div className="flex flex-wrap gap-2">
//               {[
//                 { key: "all", label: "All Payments" },
//                 { key: "cash", label: "Cash" },
//                 { key: "credit", label: "Credit" },
//               ].map((filter) => (
//                 <button
//                   key={filter.key}
//                   onClick={() => {
//                     setPage(1);
//                     setPaymentFilter(filter.key as typeof paymentFilter);
//                   }}
//                   className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
//                     paymentFilter === filter.key
//                       ? "bg-blue-600 text-white"
//                       : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
//                   }`}
//                 >
//                   {filter.label}
//                 </button>
//               ))}
//             </div>
//           </div>
//         </div>
//       </Card>

//       {/* Transaction Summary */}
//       <Card>
//         <p className="text-sm text-slate-500">
//           {dateFilter === "today"
//             ? "Today's Transactions"
//             : dateFilter === "yesterday"
//               ? "Yesterday's Transactions"
//               : dateFilter === "7days"
//                 ? "Last 7 Days' Transactions"
//                 : dateFilter === "30days"
//                   ? "Last 30 Days' Transactions"
//                   : "All-Time Transactions"}
//         </p>
//         {/* <p className="text-sm text-slate-500">Total Transactions</p> */}
//         <p className="text-2xl font-bold text-slate-900 mt-1">
//           {pagination?.totalSales ?? 0}
//         </p>
//       </Card>

//       {/* Transactions */}
//       <Card>
//         <h2 className="text-base font-semibold text-slate-900 mb-4">
//           All Transactions
//         </h2>

//         {loading ? (
//           <div className="flex justify-center py-10">
//             <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
//           </div>
//         ) : sales.length === 0 ? (
//           <p className="text-sm text-slate-500 text-center py-10">
//             No sales records found.
//           </p>
//         ) : (
//           <div className="divide-y divide-slate-100">
//             {sales.map((sale) => (
//               <div key={sale._id} className="py-4 space-y-3">
//                 <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
//                   <div>
//                     <p className="text-sm font-semibold text-slate-900">
//                       {sale.customerName || "Walk-in Customer"}
//                     </p>
//                     <p className="text-xs text-slate-500 mt-1">
//                       {formatSaleDate(sale.createdAt)}
//                     </p>
//                   </div>

//                   <div className="flex items-center gap-3">
//                     <span className="font-semibold text-slate-900">
//                       {formatCurrency(sale.totalAmount)}
//                     </span>

//                     <Badge
//                       variant={
//                         sale.paymentType === "cash" ? "success" : "warning"
//                       }
//                     >
//                       {sale.paymentType === "cash" ? "Cash" : "Credit"}
//                     </Badge>
//                   </div>
//                 </div>

//                 {/* Items in this transaction */}
//                 <div className="bg-slate-50 rounded-lg p-3 space-y-2">
//                   {sale.items.map((item) => (
//                     <div
//                       key={item._id}
//                       className="flex justify-between gap-3 text-sm"
//                     >
//                       <span className="text-slate-600">
//                         {item.productName} · {item.quantity} {item.unit}
//                       </span>
//                       <span className="font-medium text-slate-800 shrink-0">
//                         {formatCurrency(item.subtotal)}
//                       </span>
//                     </div>
//                   ))}
//                 </div>

//                 <p className="text-xs text-slate-500">
//                   Sold by: {sale.soldBy?.name || "Unknown seller"}
//                   {sale.soldBy?.role && ` (${sale.soldBy.role})`}
//                 </p>
//               </div>
//             ))}
//           </div>
//         )}
//       </Card>

//       {/* Pagination */}
//       {!loading && pagination && pagination.totalPages > 1 && (
//         <div className="flex items-center justify-between gap-3">
//           <p className="text-sm text-slate-500">
//             Page {pagination.currentPage} of {pagination.totalPages}
//           </p>

//           <div className="flex gap-2">
//             <Button
//               variant="outline"
//               size="sm"
//               disabled={page <= 1}
//               onClick={() => setPage((current) => current - 1)}
//             >
//               Previous
//             </Button>

//             <Button
//               variant="outline"
//               size="sm"
//               disabled={page >= pagination.totalPages}
//               onClick={() => setPage((current) => current + 1)}
//             >
//               Next
//             </Button>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

import { useEffect, useState } from "react";
import { Card } from "../components/ui/Card";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import { formatCurrency } from "../lib/utils";
import api from "../lib/api";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";

interface SaleItem {
  _id: string;
  productName: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  subtotal: number;
}

interface Sale {
  _id: string;
  totalAmount: number;
  paymentType: "cash" | "credit";
  customerName?: string | null;
  createdAt: string;
  soldBy?: {
    _id: string;
    name: string;
    role: string;
  };
  items: SaleItem[];
}

interface Pagination {
  totalSales: number;
  currentPage: number;
  totalPages: number;
  limit: number;
}

interface Seller {
  _id: string;
  name: string;
  role: string;
}

export default function SalesRegister() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [dateFilter, setDateFilter] = useState<
    "today" | "yesterday" | "7days" | "30days" | "all"
  >("today");

  const [paymentFilter, setPaymentFilter] = useState<"all" | "cash" | "credit">(
    "all",
  );

  const [sellerFilter, setSellerFilter] = useState("all");
  const [staffList, setStaffList] = useState<Seller[]>([]);

  const { user, isPremium } = useAuth();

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
      return { startDate: yesterday, endDate: yesterday };
    }

    if (dateFilter === "7days") {
      return { startDate: shiftDate(today, -6), endDate: today };
    }

    if (dateFilter === "30days") {
      return { startDate: shiftDate(today, -29), endDate: today };
    }

    return {};
  };

  // Combine the logged-in admin with the shop's staff members.
  const sellers: Seller[] = [
    ...(user
      ? [
          {
            _id: user._id,
            name: user.name,
            role: user.role,
          },
        ]
      : []),
    ...staffList,
  ];

  // Fetch staff members for Premium admins.
  useEffect(() => {
    const fetchStaff = async () => {
      if (!isPremium || user?.role !== "admin") {
        setStaffList([]);
        return;
      }

      try {
        const response = await api.get("/staff");
        setStaffList(response.data);
      } catch (error) {
        toast.error("Failed to load staff members");
      }
    };

    fetchStaff();
  }, [isPremium, user?.role]);

  // Fetch sales using all selected filters.
  useEffect(() => {
    const fetchSales = async () => {
      try {
        setLoading(true);

        const range = getDateRange();

        const params = new URLSearchParams({
          limit: "20",
          page: String(page),
        });

        if (range.startDate) {
          params.set("startDate", range.startDate);
        }

        if (range.endDate) {
          params.set("endDate", range.endDate);
        }

        if (paymentFilter !== "all") {
          params.set("paymentType", paymentFilter);
        }

        if (sellerFilter !== "all") {
          params.set("soldBy", sellerFilter);
        }

        const response = await api.get(`/sales?${params.toString()}`);

        setSales(response.data.sales);
        setPagination(response.data.pagination);
      } catch (error) {
        toast.error("Failed to load sales records");
      } finally {
        setLoading(false);
      }
    };

    fetchSales();
  }, [page, dateFilter, paymentFilter, sellerFilter]);

  const formatSaleDate = (dateString: string) => {
    const date = new Date(dateString);

    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Lagos",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    const saleDay = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Lagos",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date);

    const yesterdayDate = new Date(`${today}T00:00:00Z`);
    yesterdayDate.setUTCDate(yesterdayDate.getUTCDate() - 1);
    const yesterday = yesterdayDate.toISOString().slice(0, 10);

    const dateLabel =
      saleDay === today
        ? "Today"
        : saleDay === yesterday
          ? "Yesterday"
          : new Intl.DateTimeFormat("en-NG", {
              day: "numeric",
              month: "short",
              year: "numeric",
              timeZone: "Africa/Lagos",
            }).format(date);

    const timeLabel = new Intl.DateTimeFormat("en-NG", {
      hour: "numeric",
      minute: "2-digit",
      timeZone: "Africa/Lagos",
    }).format(date);

    return `${dateLabel} · ${timeLabel}`;
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Sales Register</h1>
        <p className="text-sm text-slate-500 mt-1">
          View and keep track of all your shop transactions.
        </p>
      </div>

      {/* Transaction Filters */}
      <Card>
        <div className="space-y-4">
          {/* Date Filter */}
          <div>
            <p className="text-sm font-semibold text-slate-700 mb-2">
              Filter by date
            </p>

            <div className="flex flex-wrap gap-2">
              {[
                { key: "today", label: "Today" },
                { key: "yesterday", label: "Yesterday" },
                { key: "7days", label: "Last 7 Days" },
                { key: "30days", label: "Last 30 Days" },
                { key: "all", label: "All Time" },
              ].map((filter) => (
                <button
                  key={filter.key}
                  onClick={() => {
                    setPage(1);
                    setDateFilter(filter.key as typeof dateFilter);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    dateFilter === filter.key
                      ? "bg-blue-600 text-white"
                      : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          {/* Payment Filter */}
          <div>
            <p className="text-sm font-semibold text-slate-700 mb-2">
              Payment type
            </p>

            <div className="flex flex-wrap gap-2">
              {[
                { key: "all", label: "All Payments" },
                { key: "cash", label: "Cash" },
                { key: "credit", label: "Credit" },
              ].map((filter) => (
                <button
                  key={filter.key}
                  onClick={() => {
                    setPage(1);
                    setPaymentFilter(filter.key as typeof paymentFilter);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    paymentFilter === filter.key
                      ? "bg-blue-600 text-white"
                      : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          {/* Seller Filter */}
          <div>
            <label
              htmlFor="sellerFilter"
              className="block text-sm font-semibold text-slate-700 mb-2"
            >
              Filter by seller
            </label>

            <select
              id="sellerFilter"
              value={sellerFilter}
              onChange={(e) => {
                setSellerFilter(e.target.value);
                setPage(1);
              }}
              className="w-full sm:w-64 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Sellers</option>

              {sellers.map((seller) => (
                <option key={seller._id} value={seller._id}>
                  {seller.name} ({seller.role})
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Transaction Summary */}
      <Card>
        <p className="text-sm text-slate-500">
          {dateFilter === "today"
            ? "Today's Transactions"
            : dateFilter === "yesterday"
              ? "Yesterday's Transactions"
              : dateFilter === "7days"
                ? "Last 7 Days' Transactions"
                : dateFilter === "30days"
                  ? "Last 30 Days' Transactions"
                  : "All-Time Transactions"}
        </p>

        <p className="text-2xl font-bold text-slate-900 mt-1">
          {pagination?.totalSales ?? 0}
        </p>
      </Card>

      {/* Transactions */}
      <Card>
        <h2 className="text-base font-semibold text-slate-900 mb-4">
          All Transactions
        </h2>

        {loading ? (
          <div className="flex justify-center py-10">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
          </div>
        ) : sales.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-10">
            No sales records found.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {sales.map((sale) => (
              <div key={sale._id} className="py-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {sale.customerName || "Walk-in Customer"}
                    </p>

                    <p className="text-xs text-slate-500 mt-1">
                      {formatSaleDate(sale.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-slate-900">
                      {formatCurrency(sale.totalAmount)}
                    </span>

                    <Badge
                      variant={
                        sale.paymentType === "cash" ? "success" : "warning"
                      }
                    >
                      {sale.paymentType === "cash" ? "Cash" : "Credit"}
                    </Badge>
                  </div>
                </div>

                {/* Items in this transaction */}
                <div className="bg-slate-50 rounded-lg p-3 space-y-2">
                  {sale.items.map((item) => (
                    <div
                      key={item._id}
                      className="flex justify-between gap-3 text-sm"
                    >
                      <span className="text-slate-600">
                        {item.productName} · {item.quantity} {item.unit}
                      </span>

                      <span className="font-medium text-slate-800 shrink-0">
                        {formatCurrency(item.subtotal)}
                      </span>
                    </div>
                  ))}
                </div>

                <p className="text-xs text-slate-500">
                  Sold by: {sale.soldBy?.name || "Unknown seller"}
                  {sale.soldBy?.role && ` (${sale.soldBy.role})`}
                </p>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Pagination */}
      {!loading && pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-slate-500">
            Page {pagination.currentPage} of {pagination.totalPages}
          </p>

          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((current) => current - 1)}
            >
              Previous
            </Button>

            <Button
              variant="outline"
              size="sm"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((current) => current + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
