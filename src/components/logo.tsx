export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className={`flex h-9 w-9 items-center justify-center rounded-[10px] border-2 text-lg font-bold ${
          dark ? "border-ivory text-ivory" : "border-navy text-navy"
        }`}
      >
        B
      </span>
      <span className={`text-xl font-bold tracking-tight ${dark ? "text-ivory" : "text-navy"}`}>
        beacon<span className="text-blue">.</span>
      </span>
    </span>
  );
}
