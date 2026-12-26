
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

import {
  getSavedAssetInvoiceDetail,
  SavedAssetInvoice,
  SavedAssetInvoiceItem,
  SavedAssetInvoiceBrandingSnapshot,
} from "../services/invoice-service";

interface Props {
  invoiceId: number;
  onClose: () => void;
}

interface InvoiceDetailData {
  invoice: SavedAssetInvoice;
  items: SavedAssetInvoiceItem[];
}

interface InvoiceCompanyBranding {
  logo_url: string | null;
  header_image_url: string | null;
  bank_name: string | null;
  bank_account_name: string | null;
  bank_account_number: string | null;
  signer_name: string | null;
  signer_position: string | null;
  signature_image_url: string | null;
}

function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}


function terbilangIndonesia(value: number): string {
  const angka = Math.floor(Math.abs(value));

  if (!Number.isFinite(angka) || angka > 999_999_999_999_999) {
    return "";
  }

  const satuan = [
    "nol",
    "satu",
    "dua",
    "tiga",
    "empat",
    "lima",
    "enam",
    "tujuh",
    "delapan",
    "sembilan",
    "sepuluh",
    "sebelas",
  ];

  function baca(n: number): string {
    if (n < 12) return satuan[n];

    if (n < 20) {
      return `${baca(n - 10)} belas`;
    }

    if (n < 100) {
      const puluh = Math.floor(n / 10);
      const sisa = n % 10;

      return `${baca(puluh)} puluh${sisa ? ` ${baca(sisa)}` : ""}`;
    }

    if (n < 200) {
      return `seratus${n > 100 ? ` ${baca(n - 100)}` : ""}`;
    }

    if (n < 1000) {
      const ratus = Math.floor(n / 100);
      const sisa = n % 100;

      return `${baca(ratus)} ratus${sisa ? ` ${baca(sisa)}` : ""}`;
    }

    if (n < 2000) {
      return `seribu${n > 1000 ? ` ${baca(n - 1000)}` : ""}`;
    }

    if (n < 1_000_000) {
      const ribu = Math.floor(n / 1000);
      const sisa = n % 1000;

      return `${baca(ribu)} ribu${sisa ? ` ${baca(sisa)}` : ""}`;
    }

    if (n < 1_000_000_000) {
      const juta = Math.floor(n / 1_000_000);
      const sisa = n % 1_000_000;

      return `${baca(juta)} juta${sisa ? ` ${baca(sisa)}` : ""}`;
    }

    if (n < 1_000_000_000_000) {
      const miliar = Math.floor(n / 1_000_000_000);
      const sisa = n % 1_000_000_000;

      return `${baca(miliar)} miliar${sisa ? ` ${baca(sisa)}` : ""}`;
    }

    const triliun = Math.floor(n / 1_000_000_000_000);
    const sisa = n % 1_000_000_000_000;

    return `${baca(triliun)} triliun${sisa ? ` ${baca(sisa)}` : ""}`;
  }

  if (angka === 0) return "nol rupiah";

  return `${value < 0 ? "minus " : ""}${baca(angka)} rupiah`;
}


function formatTanggal(value: string) {
  if (!value) return "-";

  const date = new Date(`${value.slice(0, 10)}T00:00:00`);

  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

const namaBulan = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function isInvoiceLate(invoice: SavedAssetInvoice): boolean {
  if (!invoice.created_at || !invoice.due_date) {
    return false;
  }

  const createdAt = new Date(invoice.created_at);

  if (Number.isNaN(createdAt.getTime())) {
    return false;
  }

  // Gunakan tanggal Indonesia (WIB)
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(createdAt);

  const dateParts: Record<string, string> = {};

  parts.forEach((part) => {
    dateParts[part.type] = part.value;
  });

  const createdDate =
    `${dateParts.year}-${dateParts.month}-${dateParts.day}`;

  return createdDate > invoice.due_date.slice(0, 10);
}

export default function SavedAssetInvoiceDetail({
  invoiceId,
  onClose,
}: Props) {
  const [data, setData] = useState<InvoiceDetailData | null>(null);
  const [branding, setBranding] =
  useState<SavedAssetInvoiceBrandingSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadDetail() {
      try {
        setLoading(true);
        setError(null);
        setData(null);
        setBranding(null);

        const result = await getSavedAssetInvoiceDetail(invoiceId);

        if (!active) return;

        setData(result);

        // Ambil logo, header, rekening, dan tanda tangan
        // milik PT penerbit invoice.
        const supabase = createClient();

      
        // Utamakan snapshot yang tersimpan saat invoice diterbitkan.
        const savedBranding = result.invoice.branding_snapshot;

        if (savedBranding) {
          if (active) {
            setBranding(savedBranding);
          }
        } else {
          // Cadangan untuk invoice lama yang belum memiliki snapshot.
          const supabase = createClient();

          const {
            data: companySettings,
            error: settingsError,
          } = await supabase
            .from("invoice_company_settings")
            .select(`
              logo_url,
              header_image_url,
              footer_image_url,
              bank_name,
              bank_account_name,
              bank_account_number,
              signer_name,
              signer_position,
              signature_image_url
            `)
            .eq(
              "company_id",
              result.invoice.issuer_company_id
            )
            .eq("is_active", true)
            .order("updated_at", { ascending: false })
            .order("id", { ascending: false })
            .limit(1)
            .maybeSingle();

          if (settingsError) {
            console.error(
              "Gagal mengambil pengaturan invoice:",
              settingsError
            );
          }

          if (active) {
            setBranding(companySettings ?? null);
          }
        }

      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Gagal mengambil detail invoice."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadDetail();

    return () => {
      active = false;
    };
  }, [invoiceId]);

  function handlePrint() {
    window.print();
  }

  return (
    <div className="invoice-print-overlay fixed inset-0 z-[100] overflow-y-auto bg-black/50 p-3 sm:p-6">
      <div className="invoice-print-container mx-auto my-4 max-w-5xl rounded-2xl bg-white p-4 shadow-xl sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <h2 className="text-lg font-bold">
            Detail Invoice Asset
          </h2>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handlePrint}
              disabled={!data || loading}
              className="rounded-xl bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              Cetak / Simpan PDF
            </button>

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border px-4 py-2 text-sm font-medium"
            >
              Tutup
            </button>
          </div>
        </div>

        {loading && (
          <p className="py-10 text-center text-sm text-gray-500">
            Memuat detail invoice...
          </p>
        )}

        {error && (
          <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {!loading && data && (
          <div
            id="saved-asset-invoice-print"
            className="text-gray-900"
          >
            {/* HEADER IMAGE */}
            {branding?.header_image_url && (
              <div className="mb-5 text-center">
                <img
                  src={branding.header_image_url}
                  alt="Header invoice"
                  className="mx-auto  w-full object-contain"
                />
              </div>
            )}

            {/* LOGO DAN IDENTITAS PENERBIT */}
            <div className="grid gap-5 border-b py-5 sm:grid-cols-2">

               <div>
                <p className="text-xs font-semibold uppercase text-gray-500">
                  Penerima / PT Peminjam
                </p>

                <p className="mt-2 font-bold">
                  {data.invoice.buyer_name}
                </p>

                <p className="mt-1 whitespace-pre-line text-sm text-gray-600">
                  {data.invoice.buyer_address}
                </p>
              </div>

              <div className="shrink-0 text-right text-sm">
                <p>
                  <span className="font-semibold">Tanggal:</span>{" "}
                  {formatTanggal(data.invoice.invoice_date)}
                </p>

                <p className="mt-1">
                  <span className="font-semibold">Jatuh tempo:</span>{" "}
                  {formatTanggal(data.invoice.due_date)}
                </p>

                <p className="mt-1">
                  <span className="font-semibold">Invoice-No:</span>{" "}                
                  {data.invoice.invoice_no}
                </p>
              </div>
            </div>

                      {isInvoiceLate(data.invoice) && (
              <div className="mt-5 rounded-lg border-2 border-red-600 p-4 text-center">
                <p className="text-lg font-bold tracking-wider text-red-700">
                  TERLAMBAT
                </p>

                <p className="mt-1 text-sm font-medium text-red-700">
                  *Berlaku untuk{" "}
                  {namaBulan[data.invoice.period_month - 1]}{" "}
                  {data.invoice.period_year}*
                </p>
              </div>
            )}

            <div className="mt-6">
              <table className="w-full table-fixed border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b bg-gray-50">
                    <th className="w-10 px-2 py-3">No.</th>
                    <th className="px-2 py-3">Deskripsi</th>
                    <th className="w-16 px-2 py-3 text-right">Qty</th>
                    <th className="w-32 px-2 py-3 text-right">
                      Harga Satuan
                    </th>
                    <th className="w-32 px-2 py-3 text-right">
                      Jumlah
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {data.items.map((item, index) => (
                    <tr key={item.id} className="border-b">
                      <td className="px-2 py-3">
                        {index + 1}
                      </td>

                      <td className="break-words px-2 py-3">
                        <p className="font-medium">
                          {item.description}
                        </p>

                        {item.period && (
                          <p className="mt-1 text-xs text-gray-500">
                            Periode: {item.period}
                          </p>
                        )}
                      </td>

                      <td className="px-2 py-3 text-right">
                        {item.quantity.toLocaleString("id-ID")}
                      </td>

                      <td className="px-2 py-3 text-right">
                        {formatRupiah(item.unit_price)}
                      </td>

                      <td className="px-2 py-3 text-right">
                        {formatRupiah(item.total)}
                      </td>
                    </tr>
                  ))}

                  {data.items.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-3 py-8 text-center text-gray-500"
                      >
                        Tidak ada rincian item pada invoice ini.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* TOTAL */}
          <div className="invoice-summary-section">
            <div className="ml-auto mt-6 w-full max-w-sm space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <span>Subtotal</span>
                <span>{formatRupiah(data.invoice.subtotal)}</span>
              </div>

              <div className="flex justify-between gap-4">
                <span>PPN</span>
                <span>{formatRupiah(data.invoice.ppn)}</span>
              </div>

              <div className="flex justify-between gap-4">
                <span>PPh 23</span>
                <span>- {formatRupiah(data.invoice.pph23)}</span>
              </div>

              <div className="flex justify-between gap-4 border-t-2 border-gray-800 pt-3 text-base font-bold">
                <span>Total Tagihan</span>
                <span>{formatRupiah(data.invoice.total)}</span>
              </div>
            </div>
             <div className=" mt-3 border border-gray-300 rounded-lg p-4">
                <div className=" mt-1 text-md text-black">
                  Terbilang :
                </div>

                <div className="first-letter:uppercase font-bold mt-2 text-2xl italic text-black">
                
                {terbilangIndonesia(data.invoice.total)}
                </div>
             </div>
            {/* REKENING DAN TANDA TANGAN */}
            <div className="mt-10 grid gap-10 border-t pt-6 sm:grid-cols-2">
              <div className="text-sm">
                <p className="font-bold">Informasi Pembayaran</p>

                {branding?.bank_name && (
                  <p className="mt-3">
                    <span className="font-semibold">Bank:</span>{" "}
                    {branding.bank_name}
                  </p>
                )}

                {branding?.bank_account_name && (
                  <p className="mt-1">
                    <span className="font-semibold">Atas Nama:</span>{" "}
                    {branding.bank_account_name}
                  </p>
                )}

                {branding?.bank_account_number && (
                  <p className="mt-1">
                    <span className="font-semibold">No. Rekening:</span>{" "}
                    {branding.bank_account_number}
                  </p>
                )}

                {!branding?.bank_name &&
                  !branding?.bank_account_name &&
                  !branding?.bank_account_number && (
                    <p className="mt-3 text-gray-500">
                      Informasi rekening belum diatur.
                    </p>
                  )}
              </div>

              <div className="text-sm sm:text-center">
                <p>
                  {branding?.signer_position || "Hormat kami"}
                </p>

                {branding?.signature_image_url && (
                  <img
                    src={branding.signature_image_url}
                    alt="Tanda tangan"
                    className="mx-auto my-2 h-20 max-w-40 object-contain"
                  />
                )}

                {!branding?.signature_image_url && (
                  <div className="h-20" />
                )}

                <p className="font-bold underline">
                  {branding?.signer_name || data.invoice.issuer_name}
                </p>
              </div>
            </div>

            <div className="mt-8 border-t pt-4 text-xs text-gray-500">
              Dokumen ini dibuat dari data invoice asset yang tersimpan
              di sistem.
            </div>
          </div>
        </div>
        )}
      </div>


<style jsx global>{`
  @media print {
    @page {
      size: A4;
      margin: 12mm;
    }

    html,
    body {
      width: auto !important;
      height: auto !important;
      overflow: visible !important;
      margin: 0 !important;
      padding: 0 !important;
    }

    /* Sembunyikan semua elemen halaman */
    body * {
      visibility: hidden !important;
    }

    /* Tampilkan hanya isi dokumen invoice */
    #saved-asset-invoice-print,
    #saved-asset-invoice-print * {
      visibility: visible !important;
    }

    /* Lepaskan invoice dari batas modal */
    #saved-asset-invoice-print {
      position: absolute !important;
      top: 0 !important;
      left: 0 !important;
      display: block !important;
      width: 100% !important;
      max-width: none !important;
      height: auto !important;
      max-height: none !important;
      overflow: visible !important;
      margin: 0 !important;
      padding: 0 !important;
      color: #111 !important;
      background: #fff !important;
      font-size: 10pt;
    }

    .invoice-print-overlay,
    .invoice-print-container {
      position: static !important;
      width: auto !important;
      height: auto !important;
      max-height: none !important;
      overflow: visible !important;
      margin: 0 !important;
      padding: 0 !important;
      background: #fff !important;
      box-shadow: none !important;
    }

    /* Tabel dapat berlanjut ke halaman berikutnya */
    #saved-asset-invoice-print table {
      width: 100% !important;
      table-layout: fixed;
      border-collapse: collapse;
      page-break-inside: auto !important;
      break-inside: auto !important;
    }

    #saved-asset-invoice-print thead {
      display: table-header-group;
    }

    #saved-asset-invoice-print tbody {
      display: table-row-group;
    }

    #saved-asset-invoice-print th,
    #saved-asset-invoice-print td {
      padding: 6px 4px;
      overflow-wrap: anywhere;
    }

    /* Hindari baris item terpotong */
    #saved-asset-invoice-print tr {
      break-inside: avoid;
      page-break-inside: avoid;
    }

    #saved-asset-invoice-print img {
      print-color-adjust: exact;
      -webkit-print-color-adjust: exact;
    }

    /* Bagian ringkasan tetap bersama */
    #saved-asset-invoice-print .invoice-summary-section {
      break-inside: avoid !important;
      page-break-inside: avoid !important;
    }

    .print\\:hidden {
      display: none !important;
    }
  }
`}</style>

    </div>
  );
}
