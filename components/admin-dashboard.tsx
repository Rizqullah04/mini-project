"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  LoaderCircle,
  Package,
  RefreshCw,
  Search,
  ShoppingCart,
  TrendingUp,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";

import {
  orderBaseSchema,
  orderSchema,
  type AdminOrder,
} from "@/lib/admin-schemas";
import { updateOrderStatus } from "@/app/admin/(dashboard)/actions";
import { downloadOrdersCsv } from "@/lib/csv";
import { formatCurrency } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";
import type { OrderStatus } from "@/lib/types";

const PAGE_SIZE = 10;
const JAKARTA_TIME_ZONE = "Asia/Jakarta";

type ChannelStatus =
  | "CONNECTING"
  | "SUBSCRIBED"
  | "CHANNEL_ERROR"
  | "TIMED_OUT"
  | "CLOSED";

type StatusFilter = "all" | OrderStatus;

type ToastMessage = {
  id: number;
  message: string;
};

const statusLabels: Record<OrderStatus, string> = {
  pending: "Pending",
  processing: "Diproses",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};

const statusStyles: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-700",
  processing: "bg-blue-100 text-blue-700",
  completed: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-red-100 text-red-700",
};

function getJakartaDateKey(value: string | Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: JAKARTA_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(value));
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: JAKARTA_TIME_ZONE,
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function formatChartDate(dateKey: string) {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "UTC",
    day: "2-digit",
    month: "short",
  }).format(new Date(`${dateKey}T00:00:00Z`));
}

function getLast14Days(todayKey: string) {
  const today = new Date(`${todayKey}T00:00:00Z`);

  return Array.from({ length: 14 }, (_, index) => {
    const date = new Date(today);
    date.setUTCDate(today.getUTCDate() - (13 - index));
    return date.toISOString().slice(0, 10);
  });
}

function SummaryCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-bold text-slate-950">{value}</p>
        </div>
        <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
          {icon}
        </span>
      </div>
    </article>
  );
}

function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[status]}`}
    >
      {statusLabels[status]}
    </span>
  );
}

function LiveBadge({ status }: { status: ChannelStatus }) {
  const isLive = status === "SUBSCRIBED";
  const isOffline =
    status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED";

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
        isLive
          ? "bg-emerald-100 text-emerald-700"
          : isOffline
            ? "bg-red-100 text-red-700"
            : "bg-amber-100 text-amber-700"
      }`}
    >
      <span
        className={`size-2 rounded-full ${
          isLive
            ? "animate-pulse bg-emerald-500"
            : isOffline
              ? "bg-red-500"
              : "bg-amber-500"
        }`}
      />
      {isLive
        ? "Live"
        : isOffline
          ? "Offline"
          : "Menghubungkan..."}
    </span>
  );
}

export function AdminDashboard({
  initialOrders,
  initialError,
}: {
  initialOrders: AdminOrder[];
  initialError: string | null;
}) {
  const [supabase] = useState(() => createClient());
  const [orders, setOrders] = useState(initialOrders);
  const [channelStatus, setChannelStatus] =
    useState<ChannelStatus>("CONNECTING");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(initialError);
  const [actionError, setActionError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const reconnectRef = useRef<(() => void) | null>(null);
  const channelStatusRef = useRef<ChannelStatus>("CONNECTING");

  const refreshOrders = useCallback(
    async (showLoading = true) => {
      if (showLoading) {
        setIsRefreshing(true);
      }

      const { data, error: fetchError } = await supabase
        .from("orders")
        .select("*, order_items(*)")
        .order("created_at", { ascending: false });
      const result = orderSchema.array().safeParse(data ?? []);

      if (fetchError || !result.success) {
        setError(
          "Data order gagal diperbarui. Silakan coba lagi beberapa saat.",
        );
      } else {
        setOrders(result.data);
        setError(null);
      }

      if (showLoading) {
        setIsRefreshing(false);
      }
    },
    [supabase],
  );

  const fetchOrderById = useCallback(
    async (orderId: string) => {
      const { data, error: fetchError } = await supabase
        .from("orders")
        .select("*, order_items(*)")
        .eq("id", orderId)
        .single();
      const result = orderSchema.safeParse(data);

      if (fetchError || !result.success) {
        setError("Order baru gagal dimuat. Data akan dicoba lagi otomatis.");
        return;
      }

      setOrders((currentOrders) => [
        result.data,
        ...currentOrders.filter((order) => order.id !== result.data.id),
      ]);
      setToast({
        id: Date.now(),
        message: `Order baru dari ${result.data.customer_name} - ${formatCurrency(result.data.total)}`,
      });
    },
    [supabase],
  );

  useEffect(() => {
    let channel: RealtimeChannel | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
    let disposed = false;

    const scheduleReconnect = () => {
      if (disposed || reconnectTimer) {
        return;
      }

      reconnectTimer = setTimeout(() => {
        reconnectTimer = undefined;
        reconnectRef.current?.();
      }, 10_000);
    };

    const startSubscription = () => {
      if (disposed) {
        return;
      }

      if (channel) {
        void supabase.removeChannel(channel);
      }

      channel = supabase
        .channel(`admin-orders-${Date.now()}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "orders",
          },
          (payload) => {
            const result = orderBaseSchema.safeParse(payload.new);
            if (result.success) {
              void fetchOrderById(result.data.id);
            }
          },
        )
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "orders",
          },
          (payload) => {
            const result = orderBaseSchema.safeParse(payload.new);
            if (!result.success) {
              return;
            }

            setOrders((currentOrders) =>
              currentOrders.map((order) =>
                order.id === result.data.id
                  ? { ...order, ...result.data }
                  : order,
              ),
            );
          },
        )
        .subscribe((status) => {
          if (disposed) {
            return;
          }

          const nextStatus = status as ChannelStatus;
          const previousStatus = channelStatusRef.current;
          channelStatusRef.current = nextStatus;
          setChannelStatus(nextStatus);

          if (nextStatus === "SUBSCRIBED") {
            if (reconnectTimer) {
              clearTimeout(reconnectTimer);
              reconnectTimer = undefined;
            }
            if (previousStatus !== "SUBSCRIBED") {
              void refreshOrders(false);
            }
            return;
          }

          scheduleReconnect();
        });
    };

    reconnectRef.current = startSubscription;
    startSubscription();

    const handleVisibilityChange = () => {
      if (document.visibilityState !== "visible") {
        return;
      }

      void refreshOrders(false);
      if (channelStatusRef.current !== "SUBSCRIBED") {
        startSubscription();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      disposed = true;
      reconnectRef.current = null;
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange,
      );
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
      }
      if (channel) {
        void supabase.removeChannel(channel);
      }
    };
  }, [fetchOrderById, refreshOrders, supabase]);

  const isOffline =
    channelStatus === "CHANNEL_ERROR" ||
    channelStatus === "TIMED_OUT" ||
    channelStatus === "CLOSED";

  useEffect(() => {
    if (!isOffline) {
      return;
    }

    const interval = setInterval(() => {
      void refreshOrders(false);
    }, 15_000);

    return () => clearInterval(interval);
  }, [isOffline, refreshOrders]);

  useEffect(() => {
    if (!toast) {
      return;
    }

    const timer = setTimeout(() => setToast(null), 5_000);
    return () => clearTimeout(timer);
  }, [toast]);

  const summary = useMemo(() => {
    const activeOrders = orders.filter((order) => order.status !== "cancelled");
    const revenue = activeOrders.reduce((sum, order) => sum + order.total, 0);
    const todayKey = getJakartaDateKey(new Date());

    return {
      revenue,
      orderCount: orders.length,
      average: activeOrders.length ? revenue / activeOrders.length : 0,
      todayCount: orders.filter(
        (order) => getJakartaDateKey(order.created_at) === todayKey,
      ).length,
    };
  }, [orders]);

  const salesData = useMemo(() => {
    const salesByDay = new Map<string, number>();
    orders.forEach((order) => {
      if (order.status === "cancelled") {
        return;
      }

      const dateKey = getJakartaDateKey(order.created_at);
      salesByDay.set(dateKey, (salesByDay.get(dateKey) ?? 0) + order.total);
    });

    const todayKey = getJakartaDateKey(new Date());
    return getLast14Days(todayKey).map((dateKey) => ({
      date: formatChartDate(dateKey),
      sales: salesByDay.get(dateKey) ?? 0,
    }));
  }, [orders]);

  const topProducts = useMemo(() => {
    const quantityByProduct = new Map<string, number>();

    orders.forEach((order) => {
      order.order_items.forEach((item) => {
        quantityByProduct.set(
          item.product_name,
          (quantityByProduct.get(item.product_name) ?? 0) + item.quantity,
        );
      });
    });

    return [...quantityByProduct.entries()]
      .map(([name, quantity]) => ({ name, quantity }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesStatus =
        statusFilter === "all" || order.status === statusFilter;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        order.customer_name.toLowerCase().includes(normalizedQuery) ||
        order.customer_phone.toLowerCase().includes(normalizedQuery) ||
        order.order_items.some((item) =>
          item.product_name.toLowerCase().includes(normalizedQuery),
        );

      return matchesStatus && matchesQuery;
    });
  }, [orders, query, statusFilter]);

  const pageCount = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const paginatedOrders = filteredOrders.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const updateQuery = (value: string) => {
    setQuery(value);
    setPage(1);
  };

  const updateStatusFilter = (value: StatusFilter) => {
    setStatusFilter(value);
    setPage(1);
  };

  const changeOrderStatus = async (
    orderId: string,
    status: OrderStatus,
  ) => {
    setUpdatingOrderId(orderId);
    setActionError(null);
    const result = await updateOrderStatus(orderId, status);

    if (!result.success) {
      setActionError(result.message);
    } else {
      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order.id === orderId ? { ...order, status: result.status } : order,
        ),
      );
    }

    setUpdatingOrderId(null);
  };

  return (
    <main className="mx-auto min-h-[calc(100vh-73px)] max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">
            Ringkasan toko
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-950">
            Dashboard
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <LiveBadge status={channelStatus} />
          <button
            type="button"
            onClick={() => void refreshOrders()}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-emerald-300 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={17}
              className={isRefreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </div>

      {isOffline ? (
        <div
          role="status"
          className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
        >
          <AlertCircle className="mt-0.5 shrink-0" size={18} />
          Koneksi realtime terputus, data diperbarui otomatis tiap 15 detik.
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 shrink-0" size={18} />
          {error}
        </div>
      ) : null}

      {actionError ? (
        <div
          role="alert"
          className="mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 shrink-0" size={18} />
          {actionError}
        </div>
      ) : null}

      <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total pendapatan"
          value={formatCurrency(summary.revenue)}
          icon={<TrendingUp size={20} />}
        />
        <SummaryCard
          title="Jumlah order"
          value={summary.orderCount.toLocaleString("id-ID")}
          icon={<ShoppingCart size={20} />}
        />
        <SummaryCard
          title="Rata-rata order"
          value={formatCurrency(summary.average)}
          icon={<Users size={20} />}
        />
        <SummaryCard
          title="Order hari ini"
          value={summary.todayCount.toLocaleString("id-ID")}
          icon={<Package size={20} />}
        />
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-slate-950">
            Penjualan 14 hari terakhir
          </h2>
          <div className="mt-5 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis
                  tickFormatter={(value: number) =>
                    new Intl.NumberFormat("id-ID", {
                      notation: "compact",
                    }).format(value)
                  }
                  tick={{ fontSize: 12 }}
                />
                <Tooltip
                  formatter={(value) => [
                    formatCurrency(Number(value)),
                    "Penjualan",
                  ]}
                />
                <Line
                  type="monotone"
                  dataKey="sales"
                  stroke="#059669"
                  strokeWidth={3}
                  dot={{ r: 3, fill: "#059669" }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-slate-950">5 produk terlaris</h2>
          <div className="mt-5 h-72">
            {topProducts.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topProducts} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis type="number" allowDecimals={false} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={110}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip />
                  <Bar dataKey="quantity" fill="#10b981" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-500">
                Belum ada data produk.
              </div>
            )}
          </div>
        </article>
      </section>

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5">
          <h2 className="font-semibold text-slate-950">Rincian order</h2>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <label className="relative flex-1">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => updateQuery(event.target.value)}
                placeholder="Cari nama, nomor HP, atau produk..."
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </label>
            <select
              value={statusFilter}
              onChange={(event) =>
                updateStatusFilter(event.target.value as StatusFilter)
              }
              className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            >
              <option value="all">Semua status</option>
              <option value="pending">Pending</option>
              <option value="processing">Diproses</option>
              <option value="completed">Selesai</option>
              <option value="cancelled">Dibatalkan</option>
            </select>
            <button
              type="button"
              onClick={() => downloadOrdersCsv(filteredOrders)}
              disabled={filteredOrders.length === 0}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:border-emerald-300 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download size={17} />
              Export CSV
            </button>
          </div>
        </div>

        {paginatedOrders.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <Package className="mx-auto text-slate-300" size={42} />
            <p className="mt-3 font-medium text-slate-700">Belum ada order</p>
            <p className="mt-1 text-sm text-slate-500">
              Order baru akan muncul otomatis di sini.
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-3 p-4 md:hidden">
              {paginatedOrders.map((order) => (
                <article
                  key={order.id}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-950">
                        {order.customer_name}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {order.customer_phone}
                      </p>
                    </div>
                    <StatusBadge status={order.status} />
                  </div>
                  <p className="mt-3 text-xs text-slate-500">
                    {formatDateTime(order.created_at)}
                  </p>
                  <div className="mt-3 space-y-1 text-sm text-slate-600">
                    {order.order_items.map((item) => (
                      <p key={item.id}>
                        {item.product_name} × {item.quantity}
                      </p>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <p className="font-semibold text-slate-950">
                      {formatCurrency(order.total)}
                    </p>
                    <label className="relative">
                      <span className="sr-only">Ubah status order</span>
                      {updatingOrderId === order.id ? (
                        <LoaderCircle
                          className="absolute right-2 top-2.5 animate-spin text-emerald-600"
                          size={16}
                        />
                      ) : null}
                      <select
                        value={order.status}
                        disabled={updatingOrderId === order.id}
                        onChange={(event) =>
                          void changeOrderStatus(
                            order.id,
                            event.target.value as OrderStatus,
                          )
                        }
                        className="max-w-36 rounded-lg border border-slate-300 bg-white py-2 pl-3 pr-8 text-xs font-semibold outline-none focus:border-emerald-500 disabled:opacity-60"
                      >
                        {Object.entries(statusLabels).map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </article>
              ))}
            </div>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[880px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Waktu</th>
                  <th className="px-5 py-3 font-medium">Customer</th>
                  <th className="px-5 py-3 font-medium">Item</th>
                  <th className="px-5 py-3 font-medium">Total</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                      {formatDateTime(order.created_at)}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-950">
                        {order.customer_name}
                      </p>
                      <p className="mt-1 text-slate-500">
                        {order.customer_phone}
                      </p>
                    </td>
                    <td className="max-w-xs px-5 py-4 text-slate-600">
                      {order.order_items.map((item) => (
                        <p key={item.id}>
                          {item.product_name} × {item.quantity}
                        </p>
                      ))}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-950">
                      {formatCurrency(order.total)}
                    </td>
                    <td className="px-5 py-4">
                      <label className="relative inline-flex">
                        <span className="sr-only">Ubah status order</span>
                        {updatingOrderId === order.id ? (
                          <LoaderCircle
                            className="absolute right-2 top-2 animate-spin text-emerald-600"
                            size={16}
                          />
                        ) : null}
                        <select
                          value={order.status}
                          disabled={updatingOrderId === order.id}
                          onChange={(event) =>
                            void changeOrderStatus(
                              order.id,
                              event.target.value as OrderStatus,
                            )
                          }
                          className="rounded-lg border border-slate-300 bg-white py-2 pl-3 pr-8 text-xs font-semibold outline-none focus:border-emerald-500 disabled:opacity-60"
                        >
                          {Object.entries(statusLabels).map(([value, label]) => (
                            <option key={value} value={value}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </label>
                    </td>
                  </tr>
                ))}
              </tbody>
              </table>
            </div>
          </>
        )}

        <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            Halaman {safePage} dari {pageCount} · {filteredOrders.length} order
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPage((currentPage) => Math.max(1, currentPage - 1))}
              disabled={safePage <= 1}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={16} />
              Sebelumnya
            </button>
            <button
              type="button"
              onClick={() =>
                setPage((currentPage) => Math.min(pageCount, currentPage + 1))
              }
              disabled={safePage >= pageCount}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Berikutnya
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {toast ? (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-3 rounded-2xl border border-emerald-200 bg-white p-4 shadow-xl"
        >
          <CheckCircle2 className="shrink-0 text-emerald-600" size={21} />
          <p className="text-sm font-medium text-slate-800">{toast.message}</p>
        </div>
      ) : null}
    </main>
  );
}
