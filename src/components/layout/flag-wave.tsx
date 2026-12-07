import { cn } from "@/lib/utils";

/** Lebar foto: selebar header, tapi tidak pernah lebih kecil dari ini supaya pitanya tetap terbaca di HP. */
const WIDTH = "max(100cqw, 40rem)";

/**
 * Latar header: foto kain merah putih (`public/images/bg-flag.jpg`, 1672×941).
 * Ganti file itu untuk mengganti latarnya.
 *
 * Yang ditampilkan adalah bagian tengah-bawah foto: merah polos di belakang logo,
 * lalu pita merah dan putih di kaki header. Puncak pita (68,5% dari tinggi foto)
 * ditaruh sedikit di bawah baris logo. Di header yang lebih tinggi, foto ikut turun
 * supaya tepi bawahnya tetap menutup kaki header.
 */
export function FlagWave({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden [container-type:size]", className)}>
      <div
        className="absolute left-1/2 aspect-[1672/941] bg-[url(/images/bg-flag.jpg)] bg-cover"
        style={{
          width: WIDTH,
          top: `max(3.25rem, calc(100cqh - 0.177 * ${WIDTH}))`,
          transform: "translate(-50%, -68.5%)",
        }}
      />
      {/* Kain putih di foto agak abu-abu; dipudarkan ke putih supaya menyatu dengan halaman di bawahnya. */}
      <div className="absolute inset-x-0 bottom-0 h-10 bg-linear-to-t from-white to-transparent" />
    </div>
  );
}
