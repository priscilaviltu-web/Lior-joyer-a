import Image from "next/image";
import { Gem } from "lucide-react";
import { cn } from "@/lib/cn";

const GRADIENTS = [
  "from-[#f2e2dd] to-[#e7d5b3]",
  "from-[#e7d5b3] to-[#f6efe6]",
  "from-[#f3e4e1] to-[#d9c6a8]",
  "from-[#ead9c4] to-[#f2e2dd]",
];

function gradientFor(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return GRADIENTS[hash % GRADIENTS.length];
}

export default function ProductImage({
  src,
  name,
  className,
}: {
  src?: string | null;
  name: string;
  className?: string;
}) {
  if (src) {
    return (
      <div className={cn("relative overflow-hidden bg-ivory-soft", className)}>
        <Image
          src={src}
          alt={name}
          fill
          sizes="(max-width: 768px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-110"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative flex items-center justify-center overflow-hidden bg-gradient-to-br",
        gradientFor(name),
        className
      )}
    >
      <Gem
        size={40}
        strokeWidth={1.2}
        className="text-white/80 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6"
      />
      <span className="absolute inset-x-0 bottom-2 text-center font-display text-[11px] uppercase tracking-[0.2em] text-ink/40">
        Foto próximamente
      </span>
    </div>
  );
}
