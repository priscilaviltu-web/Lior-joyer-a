"use client";

import { Fragment, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { Order } from "@/lib/types";
import { formatPrice } from "@/lib/format";

const STATUS_LABEL: Record<string, string> = {
  pending: "Pendiente",
  approved: "Pagado",
  rejected: "Rechazado",
  cancelled: "Cancelado",
};

const STATUS_STYLE: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700",
  approved: "bg-green-50 text-green-700",
  rejected: "bg-red-50 text-red-700",
  cancelled: "bg-neutral-100 text-neutral-500",
};

export default function OrdersTable({ orders }: { orders: Order[] }) {
  const [openId, setOpenId] = useState<string | null>(null);

  if (orders.length === 0) {
    return (
      <p className="rounded-2xl border border-line bg-white p-8 text-center text-ink-soft">
        Todavía no hay pedidos pagados con Mercado Pago.
      </p>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-line bg-ivory-soft text-left text-xs uppercase tracking-wide text-ink-soft">
            <th className="px-4 py-3 font-medium">Cliente</th>
            <th className="px-4 py-3 font-medium">Fecha</th>
            <th className="px-4 py-3 font-medium">Total</th>
            <th className="px-4 py-3 font-medium">Estado</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {orders.map((order) => {
            const open = openId === order.id;
            return (
              <Fragment key={order.id}>
                <tr
                  onClick={() => setOpenId(open ? null : order.id)}
                  className="cursor-pointer transition hover:bg-ivory-soft/60"
                >
                  <td className="px-4 py-3 text-ink">{order.customer_name || "Sin nombre"}</td>
                  <td className="px-4 py-3 text-ink-soft">
                    {new Date(order.created_at).toLocaleString("es-PE")}
                  </td>
                  <td className="px-4 py-3 text-ink">{formatPrice(order.total)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLE[order.status]}`}
                    >
                      {STATUS_LABEL[order.status] ?? order.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <ChevronDown
                      size={16}
                      className={`ml-auto text-ink-soft transition-transform ${open ? "rotate-180" : ""}`}
                    />
                  </td>
                </tr>
                {open && (
                  <tr>
                    <td colSpan={5} className="bg-ivory-soft/50 px-4 py-4">
                      <p className="mb-1 text-xs text-ink-soft">
                        Tel: {order.customer_phone || "—"}
                      </p>
                      <p className="mb-1 text-xs text-ink-soft">
                        Zona: {order.delivery_zone || "—"}
                      </p>
                      <p className="mb-2 text-xs text-ink-soft">
                        Dirección: {order.delivery_address || "—"}
                      </p>
                      <ul className="space-y-1 text-sm text-ink">
                        {order.items.map((item, i) => (
                          <li key={i} className="flex justify-between">
                            <span className="capitalize">
                              {item.quantity}x {item.name.toLowerCase()}
                            </span>
                            <span>{formatPrice(item.price * item.quantity)}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-2 space-y-0.5 border-t border-line pt-2 text-sm">
                        <div className="flex justify-between text-ink-soft">
                          <span>Subtotal</span>
                          <span>{formatPrice(order.subtotal)}</span>
                        </div>
                        <div className="flex justify-between text-ink-soft">
                          <span>Envío</span>
                          <span>{formatPrice(order.shipping)}</span>
                        </div>
                        <div className="flex justify-between text-ink-soft">
                          <span>Cargo Mercado Pago</span>
                          <span>{formatPrice(order.surcharge)}</span>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
