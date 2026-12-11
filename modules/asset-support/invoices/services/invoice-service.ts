import { createClient } from "@/lib/supabase/client";

const supabase = createClient();


// =====================================================
// TYPES
// ===========

export interface SavedAssetInvoiceBrandingSnapshot {
  logo_url: string | null;
  header_image_url: string | null;
  footer_image_url: string | null;
  bank_name: string | null;
  bank_account_name: string | null;
  bank_account_number: string | null;
  signer_name: string | null;
  signer_position: string | null;
  signature_image_url: string | null;
}
export type AssetInvoiceGroup =
  | "GENSET_VEHICLE"
  | "OTHER";

export interface InvoiceCompanyInfo {
  companyId: number;
  legalName: string;
  address: string;
  logoUrl: string | null;
  headerImageUrl: string | null;

  bankName: string | null;
  bankAccountName: string | null;
  bankAccountNumber: string | null;

  signerName: string | null;
  signerPosition: string | null;
  signatureImageUrl: string | null;
}

export interface InvoiceAssetItem {
  modelId: number;
  modelName: string;
  familyCode: string;
  familyName: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface AssetLoanBillingRecord {
  loanId: number;
  billingStartDate: string;
  billingEndDate: string;
  billableDays: number;
}

export interface InvoicePreview {
  invoiceType: "ASSET";

  issuerCompanyId: number;
  buyerCompanyId: number;

  issuerCompany: InvoiceCompanyInfo;
  buyerCompany: InvoiceCompanyInfo;

  invoiceDate: string;
  dueDate: string;

  periodMonth: number;
  periodYear: number;

  items: InvoiceAssetItem[];

  billingRecords: AssetLoanBillingRecord[];

  subtotal: number;
  ppn: number;
  pph23: number;
  total: number;
  assetInvoiceGroup: AssetInvoiceGroup;
}


// =====================================================
// DATE HELPERS
// =====================================================

function pad2(
  value: number
) {
  return String(value).padStart(
    2,
    "0"
  );
}


function formatDate(
  date: Date
) {
  return (
    date.getFullYear() +
    "-" +
    pad2(
      date.getMonth() + 1
    ) +
    "-" +
    pad2(
      date.getDate()
    )
  );
}


/**
 * Invoice selalu tanggal 25.
 */
function getInvoiceDate(
  month: number,
  year: number
) {

  return (
    `${year}-${pad2(month)}-25`
  );

}


/**
 * Due date = invoice date + 4 hari.
 */
function getDueDate(
  month: number,
  year: number
) {

  const date =
    new Date(
      year,
      month - 1,
      25
    );

  date.setDate(
    date.getDate() + 4
  );

  return formatDate(
    date
  );

}



/**
 * Menghitung durasi peminjaman secara inklusif.
 *
 * Hari mulai pinjam dihitung sebagai hari ke-1.
 *
 * Contoh:
 * 1 Nov - 1 Nov = 1 hari
 * 1 Nov - 5 Nov = 5 hari
 * 1 Nov - 7 Nov = 7 hari
 *
 * Peminjaman minimal 7 hari dapat ditagihkan.
 */
function getDurationDays(
  startDate: string,
  endDate: string
): number {
  const start = new Date(
    `${startDate.slice(0, 10)}T00:00:00Z`
  );

  const end = new Date(
    `${endDate.slice(0, 10)}T00:00:00Z`
  );

  const startTime = start.getTime();
  const endTime = end.getTime();

  if (
    !Number.isFinite(startTime) ||
    !Number.isFinite(endTime) ||
    endTime < startTime
  ) {
    return 0;
  }

  const difference = Math.floor(
    (endTime - startTime) /
      (1000 * 60 * 60 * 24)
  );

  // +1 agar tanggal mulai dihitung sebagai hari pertama.
  return difference + 1;
}



/**
 * Mendapatkan tanggal akhir
 * aktual loan.
 *
 * RETURNED
 * -> returned_at
 *
 * ACTIVE dengan end_date
 * -> end_date
 *
 * ACTIVE tanpa end_date
 * -> null
 */
function getLoanEndDate(
  loan: {
    status: string;
    end_date: string | null;
    returned_at: string | null;
  }
) {

  if (
    loan.status ===
      "RETURNED" &&
    loan.returned_at
  ) {

    return loan
      .returned_at
      .slice(0, 10);

  }

  if (
    loan.end_date
  ) {

    return loan.end_date;

  }

  return null;

}



/**
 * Peminjaman kurang dari 7 hari tidak ditagihkan.
 *
 * Peminjaman 7 hari atau lebih memenuhi syarat durasi.
 *
 * Jika belum dikembalikan dan tidak memiliki end_date,
 * peminjaman masih berjalan dan tidak dianggap
 * sebagai friendship loan.
 */
export function isFriendshipLoan(
  loan: {
    start_date: string;
    end_date: string | null;
    returned_at: string | null;
  }
): boolean {
  const endDate = loan.returned_at
    ? loan.returned_at.slice(0, 10)
    : loan.end_date?.slice(0, 10) ?? null;

  // Peminjaman masih berjalan.
  if (!endDate) {
    return false;
  }

  const duration = getDurationDays(
    loan.start_date,
    endDate
  );

  return duration < 7;
}



// =====================================================
// TENTUKAN BULAN INVOICE PERTAMA
// =====================================================


/**
 * Menentukan periode invoice pertama berdasarkan tanggal mulai.
 *
 * Tanggal 1–18:
 * -> invoice tanggal 25 bulan yang sama.
 *
 * Tanggal 19–akhir bulan:
 * -> invoice tanggal 25 bulan berikutnya.
 *
 * Otomatis menangani pergantian tahun.
 */
export function getFirstInvoicePeriod(
  startDate: string
): {
  month: number;
  year: number;
} {
  const date = new Date(
    `${startDate.slice(0, 10)}T00:00:00Z`
  );

  if (!Number.isFinite(date.getTime())) {
    throw new Error(
      `Tanggal mulai peminjaman tidak valid: ${startDate}`
    );
  }

  const day = date.getUTCDate();

  let month = date.getUTCMonth() + 1;
  let year = date.getUTCFullYear();

  if (day >= 19) {
    month += 1;

    if (month > 12) {
      month = 1;
      year += 1;
    }
  }

  return {
    month,
    year,
  };
}



// =====================================================
// CEK LOAN MASUK INVOICE
// =====================================================


/**
 * Menentukan apakah peminjaman masuk invoice tertentu.
 *
 * Aturan:
 * 1. Peminjaman kurang dari 7 hari tidak ditagihkan.
 * 2. Invoice pertama mengikuti getFirstInvoicePeriod().
 * 3. Periode sebelum invoice pertama tidak boleh menagih.
 * 4. Setelah invoice pertama, loan hanya ditagihkan
 *    jika masih berlangsung pada tanggal invoice.
 * 5. Loan yang sudah dikembalikan sebelum tanggal invoice
 *    tidak ditagihkan kembali pada invoice berikutnya.
 */
function getLoanBillingRecord(
  loan: {
    id: number;
    start_date: string;
    end_date: string | null;
    status: string;
    returned_at: string | null;
  },
  invoiceMonth: number,
  invoiceYear: number,
  hasPreviousBilling: boolean
): AssetLoanBillingRecord | null {
  if (
    invoiceMonth < 1 ||
    invoiceMonth > 12 ||
    invoiceYear < 2000
  ) {
    return null;
  }

  // Pastikan periode invoice tidak mendahului invoice pertama.
  const firstPeriod = getFirstInvoicePeriod(loan.start_date);

  const firstPeriodDate = new Date(
    Date.UTC(firstPeriod.year, firstPeriod.month - 1, 1)
  );

  const currentPeriodDate = new Date(
    Date.UTC(invoiceYear, invoiceMonth - 1, 1)
  );

  if (currentPeriodDate < firstPeriodDate) {
    return null;
  }

  // Jika belum pernah ditagihkan, hitung dari tanggal mulai asli.
  // Jika sudah pernah ditagihkan, hitung mulai tanggal 26 bulan sebelumnya.
  let billingStartDate = loan.start_date;

if (hasPreviousBilling) {
  const cycleStartDate = new Date(
    Date.UTC(invoiceYear, invoiceMonth - 2, 26)
  )
    .toISOString()
    .slice(0, 10);

  billingStartDate =
    loan.start_date > cycleStartDate
      ? loan.start_date
      : cycleStartDate;
}

  // Tentukan batas akhir periode pemakaian.
  const invoiceDate = new Date(
    Date.UTC(invoiceYear, invoiceMonth - 1, 25)
  )
    .toISOString()
    .slice(0, 10);

  const returnedDate =
    loan.returned_at?.slice(0, 10) ??
    (loan.status === "RETURNED" ? loan.end_date : null);

 const billingEndDate = returnedDate
  ? (
      hasPreviousBilling && returnedDate > invoiceDate
        ? invoiceDate
        : returnedDate
    )
  : invoiceDate;

  // Jangan menghitung pemakaian sebelum tanggal mulai.
  if (billingEndDate < billingStartDate) {
    return null;
  }

  const billableDays = getDurationDays(
    billingStartDate,
    billingEndDate
  );

  // Minimal 7 hari kalender, termasuk tanggal mulai dan tanggal akhir.
  if (billableDays < 7) {
    return null;
  }

  return {
    loanId: loan.id,
    billingStartDate,
    billingEndDate,
    billableDays,
  };
}



// =====================================================
// GET INVOICE PREVIEW
// =====================================================

export async function getInvoicePreview(
  ownerCompanyId: number,
  borrowerCompanyId: number,
  month: number,
  year: number,
  assetInvoiceGroup: AssetInvoiceGroup
): Promise<InvoicePreview> {


  // ===================================================
  // VALIDATION
  // ===================================================

  if (
    ownerCompanyId ===
    borrowerCompanyId
  ) {

    throw new Error(
      "Owner dan borrower tidak boleh sama."
    );

  }


  if (
    month < 1 ||
    month > 12
  ) {

    throw new Error(
      "Bulan invoice tidak valid."
    );

  }


  if (
    year < 2000
  ) {

    throw new Error(
      "Tahun invoice tidak valid."
    );

  }


  // ===================================================
  // GET COMPANY SETTINGS
  // ===================================================

  const {
    data: companySettings,
    error: companySettingsError,
  } = await supabase
    .from("invoice_company_settings")
  .select(`
  company_id,
  legal_name,
  address,
  logo_url,
  header_image_url,
  bank_name,
  bank_account_name,
  bank_account_number,
  signer_name,
  signer_position,
  signature_image_url
`)
    .in("company_id", [
      ownerCompanyId,
      borrowerCompanyId,
    ])
    .eq("is_active", true);

  if (companySettingsError) {
    throw companySettingsError;
  }

  const issuerSettings = (companySettings ?? []).find(
    (company) =>
      Number(company.company_id) === ownerCompanyId
  );

  const buyerSettings = (companySettings ?? []).find(
    (company) =>
      Number(company.company_id) === borrowerCompanyId
  );

  if (!issuerSettings) {
    throw new Error(
      "Settings invoice perusahaan pemilik belum tersedia."
    );
  }

  if (!buyerSettings) {
    throw new Error(
      "Settings invoice perusahaan penerima belum tersedia."
    );
  }

const issuerCompany: InvoiceCompanyInfo = {
  companyId: Number(issuerSettings.company_id),
  legalName: issuerSettings.legal_name,
  address: issuerSettings.address,
  logoUrl: issuerSettings.logo_url,
  headerImageUrl: issuerSettings.header_image_url,

  bankName: issuerSettings.bank_name,
  bankAccountName: issuerSettings.bank_account_name,
  bankAccountNumber: issuerSettings.bank_account_number,

  signerName: issuerSettings.signer_name,
  signerPosition: issuerSettings.signer_position,
  signatureImageUrl: issuerSettings.signature_image_url,
};

const buyerCompany: InvoiceCompanyInfo = {
  companyId: Number(buyerSettings.company_id),
  legalName: buyerSettings.legal_name,
  address: buyerSettings.address,
  logoUrl: buyerSettings.logo_url,
  headerImageUrl: buyerSettings.header_image_url,

  bankName: buyerSettings.bank_name,
  bankAccountName: buyerSettings.bank_account_name,
  bankAccountNumber: buyerSettings.bank_account_number,

  signerName: buyerSettings.signer_name,
  signerPosition: buyerSettings.signer_position,
  signatureImageUrl: buyerSettings.signature_image_url,
};
  // ===================================================
  // INVOICE DATE
  // ===================================================

  const invoiceDate =
    getInvoiceDate(
      month,
      year
    );

  const dueDate =
    getDueDate(
      month,
      year
    );


  // ===================================================
  // GET LOANS
  // ===================================================

  const {
    data: loans,
    error: loanError,
  } =
    await supabase
      .from("asset_loans")
      .select(`
        id,
        asset_id,
        owner_company_id,
        borrower_company_id,
        start_date,
        end_date,
        status,
        returned_at
      `)
      .eq(
        "owner_company_id",
        ownerCompanyId
      )
      .eq(
        "borrower_company_id",
        borrowerCompanyId
      )
      .in(
        "status",
        [
          "ACTIVE",
          "RETURNED",
        ]
      );


  if (
    loanError
  ) {

    throw loanError;

  }


const loanIds = (loans ?? []).map((loan) => loan.id);

let billingHistory: {
  loan_id: number;
  period_month: number;
  period_year: number;
}[] = [];

if (loanIds.length > 0) {
  const {
    data,
    error: billingHistoryError,
  } = await supabase
    .from("asset_loan_invoice_billing")
    .select("loan_id, period_month, period_year")
    .in("loan_id", loanIds)
    .or(
      `period_year.lt.${year},and(period_year.eq.${year},period_month.lte.${month})`
    );

  if (billingHistoryError) {
    throw billingHistoryError;
  }

  billingHistory = data ?? [];
}
  // ===================================================
  // FILTER LOAN
  // ===================================================

const billingRecords: AssetLoanBillingRecord[] = [];

let billableLoans = (loans ?? []).filter((loan) => {
  const loanBillingHistory = (billingHistory ?? []).filter(
    (billing) => billing.loan_id === loan.id
  );

  const alreadyBilledThisPeriod = loanBillingHistory.some(
    (billing) =>
      billing.period_month === month &&
      billing.period_year === year
  );

  if (alreadyBilledThisPeriod) {
    return false;
  }

  const hasPreviousBilling = loanBillingHistory.some(
    (billing) =>
      billing.period_year < year ||
      (
        billing.period_year === year &&
        billing.period_month < month
      )
  );

  const billingRecord = getLoanBillingRecord(
    loan,
    month,
    year,
    hasPreviousBilling
  );

  if (!billingRecord) {
    return false;
  }

  billingRecords.push(billingRecord);

  return true;
});

  // ===================================================
  // TIDAK ADA LOAN
  // ===================================================

  if (
    billableLoans.length === 0
  ) {

    return {

      invoiceType:
        "ASSET",

      issuerCompanyId:
        ownerCompanyId,

      buyerCompanyId:
        borrowerCompanyId,

              issuerCompany,
billingRecords: [],
      buyerCompany,

      invoiceDate,

      dueDate,

      periodMonth:
        month,

      periodYear:
        year,

      items: [],

      subtotal: 0,

      ppn: 0,

      pph23: 0,

      total: 0,

      assetInvoiceGroup,

    };

  }


  // ===================================================
  // GET ASSETS
  // ===================================================

  const assetIds =
    [
      ...new Set(
        billableLoans.map(
          (loan) =>
            loan.asset_id
        )
      ),
    ];


  const {
    data: assets,
    error: assetError,
  } =
    await supabase
      .from("assets")
      .select(`
        id,
        model_id
      `)
      .in(
        "id",
        assetIds
      );


  if (
    assetError
  ) {

    throw assetError;

  }


  const assetMap =
    new Map(
      (
        assets ?? []
      ).map(
        (asset) => [
          asset.id,
          asset,
        ]
      )
    );


  // ===================================================
  // GET MODELS
  // ===================================================

  const modelIds =
    [
      ...new Set(
        (
          assets ?? []
        )
          .map(
            (asset) =>
              asset.model_id
          )
          .filter(Boolean)
      ),
    ];


    const {
    data: models,
    error: modelError,
  } = await supabase
    .from("asset_models")
    .select(`
      id,
      name,
      family_code
    `)
    .in(
      "id",
      modelIds
    );

  if (modelError) {
    throw modelError;
  }

  const modelMap = new Map(
    (models ?? []).map((model) => [
      Number(model.id),
      model,
    ])
  );

// ===================================================
// FILTER BERDASARKAN KATEGORI INVOICE
// ===================================================

const isGensetVehicle = (familyCode: string) =>
  ["19", "20"].includes(familyCode);

billableLoans = billableLoans.filter((loan) => {
  const asset = assetMap.get(loan.asset_id);

  if (!asset) {
    throw new Error(
      `Asset ID ${loan.asset_id} untuk Loan ID ${loan.id} tidak ditemukan.`
    );
  }

  const model = modelMap.get(Number(asset.model_id));

  if (!model?.family_code) {
    throw new Error(
      `Family Code untuk Loan ID ${loan.id} tidak ditemukan.`
    );
  }

  const isSpecialGroup = isGensetVehicle(
    String(model.family_code)
  );

  return assetInvoiceGroup === "GENSET_VEHICLE"
    ? isSpecialGroup
    : !isSpecialGroup;
});

// Billing records harus mengikuti loan yang lolos filter.
const selectedLoanIds = new Set(
  billableLoans.map((loan) => loan.id)
);

const selectedBillingRecords = billingRecords.filter(
  (record) => selectedLoanIds.has(record.loanId)
);
  // ===================================================
  // GET INVOICE FAMILY
  // ===================================================

  const familyCodes =
    [
      ...new Set(
        (
          models ?? []
        )
          .map(
            (model) =>
              model.family_code
          )
          .filter(Boolean)
      ),
    ];


  const {
    data: families,
    error: familyError,
  } =
    await supabase
      .from(
        "invoice_asset_families"
      )
      .select(`
        family_code,
        display_name
      `)
      .in(
        "family_code",
        familyCodes
      )
      .eq(
        "is_active",
        true
      );


  if (
    familyError
  ) {

    throw familyError;

  }


  const familyMap =
    new Map(
      (
        families ?? []
      ).map(
        (family) => [
          family.family_code,
          family.display_name,
        ]
      )
    );


    // ===================================================
  // GET MODEL PRICING
  // ===================================================

  const {
    data: pricings,
    error: pricingError,
  } = await supabase
    .from("asset_model_loan_pricings")
    .select(`
      model_id,
      monthly_price
    `)
    .eq(
      "owner_company_id",
      ownerCompanyId
    )
    .eq(
      "borrower_company_id",
      borrowerCompanyId
    )
    .eq(
      "is_active",
      true
    );

  if (pricingError) {
    throw pricingError;
  }

  const pricingMap = new Map(
    (pricings ?? []).map((pricing) => [
      Number(pricing.model_id),
      Number(pricing.monthly_price),
    ])
  );


  // ===================================================
  // GROUP BY MODEL
  // ===================================================

  const grouped = new Map<
    number,
    {
      modelName: string;
      familyCode: string;
      familyName: string;
      quantity: number;
      unitPrice: number;
    }
  >();


  for (const loan of billableLoans) {
    const asset = assetMap.get(
      loan.asset_id
    );

 if (!asset) {
  throw new Error(
    `Asset ID ${loan.asset_id} untuk Loan ID ${loan.id} tidak ditemukan.`
  );
}

    const model = modelMap.get(
      Number(asset.model_id)
    );

if (!model?.family_code) {
  throw new Error(
    `Model asset untuk Loan ID ${loan.id} tidak ditemukan atau belum memiliki Family Code.`
  );
}

    const modelId = Number(model.id);

    const modelName = model.name;

    if (!modelName) {
      throw new Error(
        `Nama Model untuk Model ID ${modelId} belum tersedia.`
      );
    }

    const familyCode = model.family_code;

    // Kelayakan invoice tetap berdasarkan Family.
    const familyName = familyMap.get(
      familyCode
    );

    if (!familyName) {
      throw new Error(
        `Family ${familyCode} belum memiliki nama invoice.`
      );
    }

    // Harga sekarang diambil berdasarkan Model.
    const unitPrice = pricingMap.get(
      modelId
    );

    if (unitPrice === undefined) {
      throw new Error(
        `Harga invoice untuk Model ${modelName} belum diatur.`
      );
    }

    const existing = grouped.get(
      modelId
    );

    if (existing) {
      existing.quantity += 1;
    } else {
      grouped.set(
        modelId,
        {
          modelName,
          familyCode,
          familyName,
          quantity: 1,
          unitPrice,
        }
      );
    }
  }


  // ===================================================
  // BUILD ITEMS
  // ===================================================

  const items: InvoiceAssetItem[] =
    Array.from(
      grouped.entries()
    ).map(
      ([
        modelId,
        data,
      ]) => {
        const total =
          data.quantity *
          data.unitPrice;

        return {
          modelId,
          modelName: data.modelName,
          familyCode: data.familyCode,
          familyName: data.familyName,
          quantity: data.quantity,
          unitPrice: data.unitPrice,
          total,
        };
      }
    );

  


  // ===================================================
  // TOTAL
  // ===================================================

  const subtotal =
    items.reduce(
      (
        sum,
        item
      ) =>
        sum +
        item.total,
      0
    );


  const ppn =
    subtotal *
    0.11;


  const pph23 =
    subtotal *
    0.02;


  const total =
    subtotal +
    ppn -
    pph23;



  return {
    invoiceType: "ASSET",

    issuerCompanyId: ownerCompanyId,
    buyerCompanyId: borrowerCompanyId,

    issuerCompany,
    buyerCompany,

    invoiceDate,
    dueDate,

    periodMonth: month,
    periodYear: year,

    items,
billingRecords: selectedBillingRecords,
    subtotal,
    ppn,
    pph23,
    total,
    assetInvoiceGroup,
  };


}


// =====================================================
// CREATE ASSET INVOICE
// =====================================================


export async function createAssetInvoice(
  ownerCompanyId: number,
  borrowerCompanyId: number,
  month: number,
  year: number,
  assetInvoiceGroup: AssetInvoiceGroup
) {

    // SOP: invoice hanya boleh disimpan
  // mulai tanggal 25 setiap bulan.
 const today = new Date();

const currentYear = today.getFullYear();
const currentMonth = today.getMonth() + 1;

const selectedPeriod = year * 12 + month;
const currentPeriod = currentYear * 12 + currentMonth;

if (selectedPeriod > currentPeriod) {
  throw new Error(
    "Invoice periode mendatang belum boleh disimpan."
  );
}

if (selectedPeriod === currentPeriod) {
  if (today.getDate() < 25) {
    throw new Error(
      "Invoice bulan berjalan baru boleh disimpan mulai tanggal 25."
    );
  }

  if (today.getDate() > 29) {
    throw new Error(
      "Batas penyimpanan invoice bulan berjalan adalah tanggal 29."
    );
  }
}
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    throw new Error("User belum login.");
  }

  // Ambil preview terbaru sebelum menyimpan.
  const preview = await getInvoicePreview(
    ownerCompanyId,
    borrowerCompanyId,
    month,
    year,
    assetInvoiceGroup,
    
  );

if (preview.items.length === 0) {
  throw new Error(
    "Tidak ada asset yang dapat ditagihkan pada invoice ini."
  );
}

if (preview.billingRecords.length === 0) {
  throw new Error(
    "Tidak ada data billing loan yang dapat disimpan."
  );
}

  const { issuerCompany, buyerCompany } = preview;

  // Penyimpanan header dan item dilakukan dalam satu RPC.
  const { data, error } = await supabase.rpc(
    "create_asset_invoice",
    {
      p_issuer_company_id: ownerCompanyId,
      p_buyer_company_id: borrowerCompanyId,
      p_invoice_date: preview.invoiceDate,
      p_due_date: preview.dueDate,
      p_period_month: month,
      p_period_year: year,
      p_issuer_name: issuerCompany.legalName,
      p_issuer_address: issuerCompany.address,
      p_buyer_name: buyerCompany.legalName,
      p_buyer_address: buyerCompany.address,
      p_subtotal: preview.subtotal,
      p_ppn: preview.ppn,
      p_pph23: preview.pph23,
      p_total: preview.total,
      p_items: preview.items.map((item) => ({
        modelId: item.modelId,
        modelName: item.modelName,
        familyCode: item.familyCode,
        familyName: item.familyName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        total: item.total,
      })),
      p_billing_records: preview.billingRecords.map((record) => ({
  loanId: record.loanId,
  billingStartDate: record.billingStartDate,
  billingEndDate: record.billingEndDate,
  billableDays: record.billableDays,
})),
p_asset_invoice_group: assetInvoiceGroup,
    }
  );

  if (error) {
    throw new Error(error.message);
  }

  const result = data as {
    invoice: {
      id: number;
      invoice_no: string;
      status: string;
    };
  };

  if (!result?.invoice?.invoice_no) {
    throw new Error(
      "Invoice tidak berhasil dikonfirmasi oleh database."
    );
  }

  return {
    invoice: result.invoice,
    issuerSettings: issuerCompany,
    buyerSettings: buyerCompany,
    items: preview.items,
  };
}

export interface SavedAssetInvoice {
  id: number;
  invoice_no: string;
  invoice_type: string;
  issuer_company_id: number;
  buyer_company_id: number;
  invoice_date: string;
  due_date: string;
  period_month: number;
  period_year: number;
  issuer_name: string;
  issuer_address: string;
  buyer_name: string;
  buyer_address: string;
  subtotal: number;
  ppn: number;
  pph23: number;
  total: number;
  status: string;
  created_at: string;
  branding_snapshot?: {
  logo_url: string | null;
  header_image_url: string | null;
  footer_image_url: string | null;
  bank_name: string | null;
  bank_account_name: string | null;
  bank_account_number: string | null;
  signer_name: string | null;
  signer_position: string | null;
  signature_image_url: string | null;
} | null;
}

export async function getSavedAssetInvoices(
  companyId?: number | null
): Promise<SavedAssetInvoice[]> {
  let query = supabase
    .from("invoices")
    .select(`
      id,
      invoice_no,
      invoice_type,
      issuer_company_id,
      buyer_company_id,
      invoice_date,
      due_date,
      period_month,
      period_year,
      issuer_name,
      issuer_address,
      buyer_name,
      buyer_address,
      subtotal,
      ppn,
      pph23,
      total,
      status,
      created_at
    `)
    .eq("invoice_type", "ASSET")
    .order("created_at", { ascending: false });

  if (companyId != null) {
    query = query.or(
      `issuer_company_id.eq.${companyId},buyer_company_id.eq.${companyId}`
    );
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(
      `Gagal mengambil daftar invoice: ${error.message}`
    );
  }

  return (data ?? []).map((invoice) => ({
    ...invoice,
    id: Number(invoice.id),
    issuer_company_id: Number(invoice.issuer_company_id),
    buyer_company_id: Number(invoice.buyer_company_id),
    period_month: Number(invoice.period_month),
    period_year: Number(invoice.period_year),
    subtotal: Number(invoice.subtotal),
    ppn: Number(invoice.ppn),
    pph23: Number(invoice.pph23),
    total: Number(invoice.total),
  }));
}


export interface SavedAssetInvoiceFilterOption {
  status: string;
  period_month: number;
  period_year: number;
  issuer_company_id: number;
  buyer_company_id: number;
  issuer_name: string;
  buyer_name: string;
}

export interface SavedAssetInvoicePageParams {
  page: number;
  pageSize: number;
  companyId?: number | null;
  search?: string;
  status?: string;
  month?: string;
  year?: string;
  invoiceCompany?: string;
}

export interface SavedAssetInvoicePageResult {
  data: SavedAssetInvoice[];
  count: number;
}

/**
 * Mengambil invoice sesuai halaman dan filter.
 * Data invoice dibatasi langsung oleh Supabase.
 */
export async function getSavedAssetInvoicesPaginated(
  params: SavedAssetInvoicePageParams
): Promise<SavedAssetInvoicePageResult> {
  const page = Math.max(1, Math.floor(params.page));
  const pageSize = Math.min(
    50,
    Math.max(1, Math.floor(params.pageSize))
  );

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("invoices")
    .select(
      `
        id,
        invoice_no,
        invoice_type,
        issuer_company_id,
        buyer_company_id,
        invoice_date,
        due_date,
        period_month,
        period_year,
        issuer_name,
        issuer_address,
        buyer_name,
        buyer_address,
        subtotal,
        ppn,
        pph23,
        total,
        status,
        created_at
      `,
      { count: "exact" }
    )
    .eq("invoice_type", "ASSET")
    .order("created_at", { ascending: false })
    .order("id", { ascending: false });

  // Filter PT pada dashboard.
  if (params.companyId != null) {
    query = query.or(
      `issuer_company_id.eq.${params.companyId},buyer_company_id.eq.${params.companyId}`
    );
  }

  // Pencarian nomor invoice atau nama PT.
  // Karakter khusus filter dibuang agar tidak merusak sintaks .or().
  const search = (params.search ?? "")
    .trim()
    .replace(/[,%()_*]/g, "");

  if (search) {
    query = query.or(
      `invoice_no.ilike.%${search}%,issuer_name.ilike.%${search}%,buyer_name.ilike.%${search}%`
    );
  }

  if (params.status && params.status !== "ALL") {
    query = query.eq("status", params.status);
  }

  if (params.month && params.month !== "ALL") {
    query = query.eq(
      "period_month",
      Number(params.month)
    );
  }

  if (params.year && params.year !== "ALL") {
    query = query.eq(
      "period_year",
      Number(params.year)
    );
  }

  // Filter PT penerbit/penerima invoice.
  if (
    params.invoiceCompany &&
    params.invoiceCompany !== "ALL"
  ) {
    const companyId = Number(params.invoiceCompany);

    if (Number.isInteger(companyId)) {
      query = query.or(
        `issuer_company_id.eq.${companyId},buyer_company_id.eq.${companyId}`
      );
    }
  }

  // Pagination dilakukan setelah semua filter diterapkan.
  const {
    data,
    error,
    count,
  } = await query.range(from, to);

  if (error) {
    throw new Error(
      `Gagal mengambil daftar invoice: ${error.message}`
    );
  }

  const invoices = (data ?? []).map((invoice) => ({
    ...invoice,
    id: Number(invoice.id),
    issuer_company_id: Number(invoice.issuer_company_id),
    buyer_company_id: Number(invoice.buyer_company_id),
    period_month: Number(invoice.period_month),
    period_year: Number(invoice.period_year),
    subtotal: Number(invoice.subtotal),
    ppn: Number(invoice.ppn),
    pph23: Number(invoice.pph23),
    total: Number(invoice.total),
  }));

  return {
    data: invoices,
    count: count ?? 0,
  };
}

/**
 * Mengambil pilihan filter yang ringan:
 * status, tahun, dan daftar PT.
 *
 * Dipanggil ketika filter PT dashboard berubah,
 * bukan setiap kali berpindah halaman.
 */
export async function getSavedAssetInvoiceFilterOptions(
  companyId?: number | null
): Promise<SavedAssetInvoiceFilterOption[]> {
  let query = supabase
    .from("invoices")
    .select(`
      status,
      period_month,
      period_year,
      issuer_company_id,
      buyer_company_id,
      issuer_name,
      buyer_name
    `)
    .eq("invoice_type", "ASSET")
    .order("created_at", { ascending: false });

  if (companyId != null) {
    query = query.or(
      `issuer_company_id.eq.${companyId},buyer_company_id.eq.${companyId}`
    );
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(
      `Gagal mengambil pilihan filter invoice: ${error.message}`
    );
  }

  return (data ?? []).map((invoice) => ({
    ...invoice,
    period_month: Number(invoice.period_month),
    period_year: Number(invoice.period_year),
    issuer_company_id: Number(invoice.issuer_company_id),
    buyer_company_id: Number(invoice.buyer_company_id),
  }));
}


export interface SavedAssetInvoiceItem {
  id: number;
  invoice_id: number;
  item_type: string;
  description: string;
  period: string;
  quantity: number;
  unit_price: number;
  total: number;

  asset_family_code: string | null;
  asset_family_name: string | null;

  asset_model_id: number | null;
  asset_model_name: string | null;
}
export async function getSavedAssetInvoiceDetail(
  invoiceId: number
): Promise<{
  invoice: SavedAssetInvoice;
  items: SavedAssetInvoiceItem[];
}> {
  if (!Number.isInteger(invoiceId) || invoiceId <= 0) {
    throw new Error("ID invoice tidak valid.");
  }

  const {
    data: invoice,
    error: invoiceError,
  } = await supabase
    .from("invoices")
    .select(`
      id,
      invoice_no,
      invoice_type,
      issuer_company_id,
      buyer_company_id,
      invoice_date,
      due_date,
      period_month,
      period_year,
      issuer_name,
      issuer_address,
      buyer_name,
      buyer_address,
      subtotal,
      ppn,
      pph23,
      total,
      status,
      created_at,
      branding_snapshot
    `)
    .eq("id", invoiceId)
    .eq("invoice_type", "ASSET")
    .single();

  if (invoiceError || !invoice) {
    throw new Error(
      invoiceError?.message ?? "Invoice tidak ditemukan."
    );
  }

  const {
    data: items,
    error: itemsError,
  } = await supabase
    .from("invoice_items")
    .select(`
      id,
      invoice_id,
      item_type,
      description,
      period,
      quantity,
      unit_price,
      total,
      asset_family_code,
      asset_family_name,
      asset_model_id,
      asset_model_name
    `)
    .eq("invoice_id", invoiceId)
    .order("id", { ascending: true });

  if (itemsError) {
    throw new Error(
      `Gagal mengambil rincian invoice: ${itemsError.message}`
    );
  }

  return {
    invoice: {
      ...invoice,
      id: Number(invoice.id),
      issuer_company_id: Number(invoice.issuer_company_id),
      buyer_company_id: Number(invoice.buyer_company_id),
      period_month: Number(invoice.period_month),
      period_year: Number(invoice.period_year),
      subtotal: Number(invoice.subtotal),
      ppn: Number(invoice.ppn),
      pph23: Number(invoice.pph23),
      total: Number(invoice.total),
    },
    items: (items ?? []).map((item) => ({
      ...item,
      id: Number(item.id),
      invoice_id: Number(item.invoice_id),
      quantity: Number(item.quantity),
      unit_price: Number(item.unit_price),
      total: Number(item.total),
      asset_model_id:
        item.asset_model_id == null
          ? null
          : Number(item.asset_model_id),
    })),
  };
}
