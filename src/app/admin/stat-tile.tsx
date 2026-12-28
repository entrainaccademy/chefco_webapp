import Link from "next/link";

type TileIcon = "bag" | "trend" | "box" | "users";

const tones = {
  teal: "bg-[#e0f4ef] text-[#115e59]",
  mint: "bg-[#eaf8f4] text-[#3e8277]",
  sea: "bg-[#d8eee8] text-[#0f766e]",
  slate: "bg-[#d8e8e5] text-[#46615c]",
};

export function StatTile({ label, value, detail, icon, tone, href }: { label: string; value: string; detail: string; icon: TileIcon; tone: keyof typeof tones; href?: string }) {
  const content = <>
    <div className="flex items-start justify-between gap-2"><p className="text-sm font-medium text-[#657d79]">{label}</p><span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}><svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{icon === "bag" && <><path d="M4 8h16l-1 13H5L4 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></>}{icon === "trend" && <><path d="M3 18 9 12l4 3 8-9"/><path d="M16 6h5v5"/></>}{icon === "box" && <><path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="M3 7v10l9 5 9-5V7M12 12v10"/></>}{icon === "users" && <><circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2H3ZM17 5a3 3 0 0 1 0 6M17 14a5 5 0 0 1 4 5v1h-3"/></>}</svg></span></div>
    <p className="mt-4 text-3xl font-bold tracking-tight text-[#183735]">{value}</p>
    <p className="mt-2 text-xs text-[#879b97]">{detail}</p>
  </>;
  const className = "block rounded-2xl border border-[#d8e8e5] bg-white p-5 shadow-[0_8px_30px_rgba(70,45,27,0.04)] transition hover:border-[#c7bdfa]";
  return href ? <Link href={href} className={className}>{content}</Link> : <div className={className}>{content}</div>;
}
