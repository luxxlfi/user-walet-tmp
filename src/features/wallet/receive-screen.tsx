"use client";

import { QRCodeSVG } from "qrcode.react";
import { Copy } from "lucide-react";
import { PageHeader } from "@/components/layout/headers";
import { Card, DemoBadge, DemoNotice, PrimaryButton, SoftButton, StickyBar } from "@/components/shared/ui-bits";
import { useCurrentAccount } from "@/stores/session-store";
import { copyText } from "./wallet-screen";

export function ReceiveScreen() {
  const account = useCurrentAccount();
  // QR hanya memuat identitas penerima untuk demo, bukan alamat blockchain.
  const payload = JSON.stringify({ app: "TMP-WALLET-DEMO", tmpId: account.id, name: account.name });

  return (
    <>
      <PageHeader title="Terima TMP" backHref="/wallet" />
      <div className="space-y-5 px-4 lg:mx-auto lg:max-w-xl">
        <Card data-animate className="flex flex-col items-center gap-4 p-6 text-center">
          <DemoBadge />
          <div className="rounded-3xl border-4 border-brand-soft bg-white p-4">
            <QRCodeSVG
              value={payload}
              size={208}
              level="M"
              fgColor="#7F0010"
              title={`Kode QR untuk menerima TMP ke ${account.id}`}
              className="h-auto w-full max-w-52"
            />
          </div>
          <div>
            <p className="text-xl font-extrabold text-ink">{account.name}</p>
            <p className="text-2xl font-extrabold tracking-wide text-brand-2">{account.id}</p>
          </div>
          <p className="w-full rounded-xl bg-neutral-100 px-3 py-2 font-mono text-sm break-all text-ink-2">{account.address}</p>
          <p className="text-sm text-ink-2">Bagikan TMP ID atau kode QR ini ke pengirim.</p>
        </Card>
        <DemoNotice />

        <StickyBar>
          <div className="grid grid-cols-2 gap-2">
            <SoftButton className="h-14" onClick={() => copyText(account.address, "Alamat dompet")}>
              <Copy className="size-5" />
              Salin Alamat
            </SoftButton>
            <PrimaryButton onClick={() => copyText(account.id, "TMP ID")}>
              <Copy className="size-5" />
              Salin ID
            </PrimaryButton>
          </div>
        </StickyBar>
      </div>
    </>
  );
}
