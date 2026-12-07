"use client";

import { useMemo, useState } from "react";
import { BadgeCheck, Compass, LayoutList, Maximize, Newspaper, Pause, Play, Radio, RadioTower, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { Art } from "@/components/brand/art";
import { PageHeader } from "@/components/layout/headers";
import { InfoDialog } from "@/components/shared/confirm-dialog";
import { EmptyState, SectionTitle } from "@/components/shared/ui-bits";
import { tv } from "@/data/catalog";
import { cn } from "@/lib/utils";

type Category = (typeof tv.categories)[number];
type Program = (typeof tv.programs)[number];

const categoryIcons: Record<Category, LucideIcon> = {
  "Live TV": Radio,
  Berita: Newspaper,
  Program: LayoutList,
  "Jelajah Daerah": Compass,
};

export function TvScreen() {
  const [category, setCategory] = useState<Category>("Live TV");
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState<Program | null>(null);
  const [detail, setDetail] = useState<Program | null>(null);

  const programs = useMemo(
    () => (category === "Live TV" ? tv.programs.slice(0, 2) : tv.programs.filter((p) => p.category === category)),
    [category],
  );

  const watch = (program: Program | null) => {
    setCurrent(program);
    setPlaying(true);
    setDetail(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <PageHeader
        title={tv.name}
        subtitle={tv.network}
        right={<BadgeCheck className="mr-2 size-6 fill-white text-brand" aria-label="Kanal terverifikasi" />}
      />
      <div className="space-y-5 px-4 lg:mx-auto lg:max-w-6xl lg:px-8 lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start lg:gap-8 lg:space-y-0">
        <section data-animate aria-label="Pemutar video" className="relative aspect-video overflow-hidden rounded-2xl bg-black shadow-soft">
          <Art name={current?.art ?? "tv"} className="absolute inset-0" showLabel={false} iconClassName="opacity-30" />
          <div aria-hidden className={cn("absolute inset-0 bg-black/25 transition", playing && "bg-black/0")} />
          <span className="absolute top-3 left-3 flex items-center gap-1 rounded-md bg-red-600 px-2 py-0.5 text-xs font-extrabold text-white">
            <Play className="size-3 fill-current" />
            {current ? "PROGRAM" : "LIVE"}
          </span>
          {playing && (
            <span className="absolute top-3 right-3 rounded-md bg-black/60 px-2 py-0.5 text-xs font-semibold text-white">
              Pemutar simulasi
            </span>
          )}
          <button
            type="button"
            onClick={() => setPlaying((v) => !v)}
            aria-label={playing ? "Jeda" : "Putar"}
            className={cn(
              "absolute top-1/2 left-1/2 grid size-16 -translate-1/2 place-items-center rounded-full bg-white/90 text-brand-2 shadow-xl transition active:scale-90 focus-visible:outline-2 focus-visible:outline-white",
              playing && "opacity-0 hover:opacity-100 focus-visible:opacity-100",
            )}
          >
            {playing ? <Pause className="size-7 fill-current" /> : <Play className="ml-1 size-7 fill-current" />}
          </button>
          <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-gradient-to-t from-black/80 to-transparent px-3 pt-8 pb-2.5 text-sm text-white">
            <button
              type="button"
              onClick={() => setPlaying((v) => !v)}
              aria-label={playing ? "Jeda" : "Putar"}
              className="rounded focus-visible:outline-2 focus-visible:outline-white"
            >
              {playing ? <Pause className="size-5 fill-current" /> : <Play className="size-5 fill-current" />}
            </button>
            <span className="flex min-w-0 flex-1 items-center gap-1.5 truncate">
              <span className={cn("size-2 shrink-0 rounded-full bg-red-500", playing && "animate-pulse")} />
              {current ? current.title : `LIVE · ${tv.viewers}`}
            </span>
            <button
              type="button"
              onClick={() => toast.info("Layar penuh tidak tersedia di prototype")}
              aria-label="Layar penuh"
              className="rounded focus-visible:outline-2 focus-visible:outline-white"
            >
              <Maximize className="size-5" />
            </button>
          </div>
        </section>

        <div className="space-y-5">
          <div role="tablist" aria-label="Kategori program" className="grid grid-cols-4 gap-2">
            {tv.categories.map((c) => {
              const Icon = categoryIcons[c];
              const active = c === category;
              return (
                <button
                  key={c}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setCategory(c);
                    if (c === "Live TV") setCurrent(null);
                  }}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-xl px-1 py-2.5 text-xs leading-tight font-bold transition focus-visible:outline-2 focus-visible:outline-brand-2",
                    active ? "bg-brand-gradient text-white shadow-soft" : "border border-neutral-100 bg-white text-ink shadow-soft",
                  )}
                >
                  <Icon className="size-6" strokeWidth={1.9} />
                  {c}
                </button>
              );
            })}
          </div>

          <section className="space-y-3">
            <SectionTitle>{category === "Live TV" ? "Program Pilihan" : category}</SectionTitle>
            {programs.length === 0 ? (
              <EmptyState Icon={LayoutList} title="Belum ada program" body="Program untuk kategori ini segera hadir." />
            ) : (
              <ul className="space-y-3">
                {programs.map((p) => (
                  <li key={p.id} data-animate className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setDetail(p)}
                      className="flex min-w-0 flex-1 items-center gap-3 rounded-xl text-left focus-visible:outline-2 focus-visible:outline-brand-2"
                    >
                      <Art name={p.art} className="h-16 w-28 shrink-0 rounded-xl" showLabel={false} />
                      <span className="min-w-0">
                        <span className="line-clamp-2 leading-snug font-bold text-ink">{p.title}</span>
                        <span className="text-sm text-ink-2">
                          {p.episode} • {p.duration}
                        </span>
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => watch(p)}
                      aria-label={`Putar ${p.title}`}
                      className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-2 transition active:scale-90 focus-visible:outline-2 focus-visible:outline-brand-2"
                    >
                      <Play className="ml-0.5 size-5 fill-current" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <div data-animate className="flex items-center gap-4 rounded-2xl bg-brand-gradient p-4 text-white shadow-soft">
            <RadioTower className="size-10 shrink-0" strokeWidth={1.7} />
            <div>
              <p className="text-lg font-extrabold">Jaringan TV Rakyat</p>
              <p className="text-sm text-white/90">Hadir di Seluruh Indonesia</p>
            </div>
          </div>
        </div>
      </div>

      <InfoDialog
        open={!!detail}
        onOpenChange={(open) => !open && setDetail(null)}
        title={detail?.title ?? ""}
        description={detail ? `${detail.episode} • ${detail.duration} • ${detail.category}` : undefined}
      >
        {detail && (
          <div className="space-y-3">
            <Art name={detail.art} className="aspect-video w-full rounded-2xl" showLabel={false} />
            <p className="text-sm leading-relaxed text-ink">{detail.summary}</p>
            <button
              type="button"
              onClick={() => watch(detail)}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-brand-gradient font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-2"
            >
              <Play className="size-5 fill-current" />
              Tonton
            </button>
          </div>
        )}
      </InfoDialog>
    </>
  );
}
