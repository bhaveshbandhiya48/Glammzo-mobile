import { apiFetch } from "@/lib/api"

export type AppliedOfferDiscount = {
  offerId: string
  code: string
  title: string
  discountType: "percent" | "fixed"
  discountValue: number
  subtotal: number
  discountAmount: number
  finalTotal: number
}

export type ValidatePromoResult = { kind: "discount"; discount: AppliedOfferDiscount }

export async function validatePromoCode(input: {
  salonId: string
  code: string
  serviceIds: string[]
  packageId?: string | null
  serviceQuantities?: Record<string, number>
  servicePriceOptionIds?: Record<string, string>
  /** Professional picked: Pro staff levels change the prices the code applies to. */
  staffId?: string | null
}): Promise<ValidatePromoResult> {
  const data = await apiFetch<{
    ok: boolean
    kind?: string
    discount?: AppliedOfferDiscount
  }>("/api/mobile/promo/validate", {
    method: "POST",
    body: {
      salonId: input.salonId,
      code: input.code,
      serviceIds: input.serviceIds,
      packageId: input.packageId ?? null,
      serviceQuantities: input.serviceQuantities,
      servicePriceOptionIds: input.servicePriceOptionIds,
      staffId: input.staffId ?? null,
    },
  })

  return parsePromoValidateResponse(data)
}

/** Artist checkout codes (instant discount). Glammzo offer codes go through app-offers-api. */
export async function validateArtistPromoCode(input: {
  code: string
  subtotal: number
  artistSlug: string
  serviceIds: string[]
}): Promise<ValidatePromoResult> {
  const data = await apiFetch<{
    ok: boolean
    kind?: string
    discount?: AppliedOfferDiscount
  }>("/api/mobile/promo/validate", {
    method: "POST",
    body: {
      scope: "artist",
      code: input.code,
      subtotal: input.subtotal,
      artistSlug: input.artistSlug,
      serviceIds: input.serviceIds,
    },
  })

  return parsePromoValidateResponse(data)
}

function parsePromoValidateResponse(data: { kind?: string; discount?: AppliedOfferDiscount }): ValidatePromoResult {
  if (data.kind === "discount" && data.discount) {
    return { kind: "discount", discount: data.discount }
  }
  throw new Error("Unexpected promo validation response.")
}

/** One of the salon's or artist's own codes, checked against the cart (same list as the website). */
export type CheckoutCoupon = {
  key: string
  code: string | null
  title: string
  /** "20% off", "₹100 off". */
  headline: string
  /** What this booking saves (₹); 0 when it doesn't fit yet. */
  saveRupees: number
  condition: string | null
  terms: string[]
  status: "usable" | "almost"
  /** Why it doesn't fit yet, e.g. "Add ₹150 more to use this". */
  note: string | null
}

function mapCoupon(raw: unknown): CheckoutCoupon | null {
  if (!raw || typeof raw !== "object") return null
  const c = raw as Record<string, unknown>
  const key = typeof c.key === "string" ? c.key : ""
  const headline = typeof c.headline === "string" ? c.headline.trim() : ""
  if (!key || !headline) return null
  const text = (value: unknown) => (typeof value === "string" && value.trim() ? value.trim() : null)
  return {
    key,
    code: text(c.code)?.toUpperCase() ?? null,
    title: text(c.title) ?? headline,
    headline,
    saveRupees: typeof c.saveRupees === "number" ? Math.max(0, Math.round(c.saveRupees)) : 0,
    condition: text(c.condition),
    terms: Array.isArray(c.terms) ? c.terms.filter((line): line is string => typeof line === "string" && line.trim().length > 0) : [],
    status: c.status === "usable" ? "usable" : "almost",
    note: text(c.note),
  }
}

/** "View all coupons" at checkout: the partner's own codes for this cart, best saving first. */
export async function fetchCheckoutCoupons(
  input:
    | {
        scope: "salon"
        salonId: string
        serviceIds: string[]
        packageId?: string | null
        serviceQuantities?: Record<string, number>
        servicePriceOptionIds?: Record<string, string>
        staffId?: string | null
      }
    | { scope: "artist"; artistSlug: string; serviceIds: string[]; subtotal: number },
): Promise<CheckoutCoupon[]> {
  const data = await apiFetch<{ coupons?: unknown }>("/api/mobile/promo/coupons", {
    method: "POST",
    body: input,
  })
  return Array.isArray(data.coupons)
    ? data.coupons.map(mapCoupon).filter((coupon): coupon is CheckoutCoupon => coupon != null)
    : []
}
