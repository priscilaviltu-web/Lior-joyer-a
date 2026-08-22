import Link from "next/link";
import { CheckCircle2, Clock, XCircle, type LucideIcon } from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  success: CheckCircle2,
  pending: Clock,
  failure: XCircle,
};

const COLORS: Record<string, string> = {
  success: "text-green-600 bg-green-50",
  pending: "text-amber-600 bg-amber-50",
  failure: "text-terracotta bg-blush",
};

export default function CheckoutResult({
  variant,
  title,
  description,
}: {
  variant: "success" | "pending" | "failure";
  title: string;
  description: string;
}) {
  const Icon = ICONS[variant];
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center">
      <div className={`flex h-16 w-16 items-center justify-center rounded-full ${COLORS[variant]}`}>
        <Icon size={32} />
      </div>
      <h1 className="mt-6 font-display text-3xl text-ink">{title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-soft">{description}</p>
      <Link
        href="/"
        className="mt-8 rounded-full bg-ink px-7 py-3 text-sm font-semibold text-ivory shadow transition hover:-translate-y-0.5 hover:shadow-lg active:scale-95"
      >
        Volver a la tienda
      </Link>
    </div>
  );
}
