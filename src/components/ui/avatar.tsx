import { initials } from "@/lib/format";
import { cn } from "./cn";

// Soft tints keyed off the name so the same person always gets the same colour.
const palettes = [
  "bg-[#ece8fe] text-[#5a45cf]",
  "bg-[#fde8f0] text-[#b23a6b]",
  "bg-[#fdf1da] text-[#8f5d00]",
  "bg-[#e5effd] text-[#1f5fb8]",
  "bg-[#ddf5ee] text-[#00785f]",
  "bg-[#f1ecfa] text-[#6b4fa0]",
];

function hash(value: string) {
  let h = 0;
  for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) >>> 0;
  return h;
}

const sizes = {
  xs: "size-6 text-[0.625rem]",
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-16 text-2xl",
};

export function Avatar({ name, size = "sm", className }: { name: string; size?: keyof typeof sizes; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold",
        palettes[hash(name) % palettes.length],
        sizes[size],
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
