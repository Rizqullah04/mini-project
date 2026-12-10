import type { AdminOrder } from "@/lib/admin-schemas";

const statusLabels = {
  pending: "Pending",
  processing: "Diproses",
  completed: "Selesai",
  cancelled: "Dibatalkan",
} as const;

function escapeCsvValue(value: string | number | null) {
  let stringValue = String(value ?? "");

  if (/^[=+\-@]/.test(stringValue)) {
    stringValue = `'${stringValue}`;
  }

  return `"${stringValue.replaceAll('"', '""')}"`;
}

function formatCsvDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function createOrdersCsv(orders: AdminOrder[]) {
  const rows = [
    [
      "Waktu",
      "Nama Customer",
      "Nomor HP",
      "Item",
      "Total",
      "Status",
      "Catatan",
    ],
    ...orders.map((order) => [
      formatCsvDate(order.created_at),
      order.customer_name,
      order.customer_phone,
      order.order_items
        .map((item) => `${item.product_name} x${item.quantity}`)
        .join("; "),
      order.total,
      statusLabels[order.status],
      order.notes,
    ]),
  ];

  return `\uFEFF${rows
    .map((row) => row.map(escapeCsvValue).join(","))
    .join("\r\n")}`;
}

export function downloadOrdersCsv(orders: AdminOrder[]) {
  const blob = new Blob([createOrdersCsv(orders)], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `laporan-order-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
