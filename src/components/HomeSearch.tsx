import { useNavigate } from "@tanstack/react-router";
import { Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const SAMPLES = ["3s BMS", "18650 cells", "bulk convert", "Arduino Uno", "DC-DC buck", "soldering iron", "ESP32", "lithium charger"];

export function HomeSearch() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const go = (term: string) => {
    navigate({ to: "/shop", search: { q: term, cat: "" } as never });
    setOpen(false);
  };

  return (
    <div ref={wrapRef} className="relative mt-6 w-full max-w-xl">
      <form
        onSubmit={(e) => { e.preventDefault(); go(q); }}
        className="relative"
      >
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-primary/60" />
        <input
          value={q}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search components — e.g: 3s BMS, 18650 cells, bulk convert"
          aria-label="Search products"
          className="h-14 w-full rounded-full border border-white/15 bg-white pl-12 pr-28 text-sm text-foreground shadow-xl outline-none placeholder:text-muted-foreground focus:border-accent"
        />
        {q && (
          <button
            type="button"
            onClick={() => setQ("")}
            className="absolute right-24 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-muted"
            aria-label="Clear"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <button
          type="submit"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground hover:bg-primary/90"
        >
          Search
        </button>
      </form>
      {open && (
        <div className="absolute left-0 right-0 top-full z-30 mt-2 rounded-2xl border border-border bg-card p-3 text-foreground shadow-2xl">
          <p className="px-2 pb-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Try searching for
          </p>
          <div className="flex flex-wrap gap-2">
            {SAMPLES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => { setQ(s); go(s); }}
                className="rounded-full border border-border bg-secondary/60 px-3 py-1.5 text-xs font-semibold text-foreground hover:border-accent hover:bg-accent/10"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}