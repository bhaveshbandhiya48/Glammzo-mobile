import type { SalonOffer } from "@/data/types"

export function formatOfferDiscountBadge(
  offer: Pick<SalonOffer, "discountType" | "discountValue">,
) {
  return offer.discountType === "percent"
    ? `${offer.discountValue}% OFF`
    : `₹${offer.discountValue} OFF`
}

export function isServiceEligibleForOffer(offer: SalonOffer, serviceId: string) {
  if (!offer.isActive) return false
  if (offer.appliesTo === "selected_services") {
    return (offer.serviceIds ?? []).includes(serviceId)
  }
  return true
}

export function bestOfferForService(
  offers: SalonOffer[],
  serviceId: string,
  servicePrice = 0,
) {
  const eligible = offers.filter((offer) => isServiceEligibleForOffer(offer, serviceId))
  if (eligible.length === 0) return null

  return [...eligible].sort((a, b) => {
    const aSave =
      a.discountType === "percent"
        ? (servicePrice * a.discountValue) / 100
        : a.discountValue
    const bSave =
      b.discountType === "percent"
        ? (servicePrice * b.discountValue) / 100
        : b.discountValue
    return bSave - aSave
  })[0] ?? null
}

/** Active, started and not yet expired (same rule as the website's isOfferBookableNow). */
export function isOfferLiveNow(offer: SalonOffer, now = new Date()) {
  if (!offer.isActive || !(offer.discountValue > 0)) return false
  if (offer.startsAt) {
    const starts = new Date(offer.startsAt)
    if (!Number.isNaN(starts.getTime()) && starts > now) return false
  }
  if (offer.endsAt) {
    const ends = new Date(offer.endsAt)
    if (!Number.isNaN(ends.getTime()) && ends < now) return false
  }
  return true
}

/** The salon's biggest live offer, picked like the website's pickBestSalonOffer. */
export function bestLiveSalonOffer(offers: SalonOffer[] | null | undefined, now = new Date()) {
  const live = (offers ?? []).filter((offer) => isOfferLiveNow(offer, now))
  if (live.length === 0) return null
  const score = (offer: SalonOffer) =>
    offer.discountType === "percent" ? offer.discountValue * 1000 : offer.discountValue
  return [...live].sort((a, b) => score(b) - score(a) || a.title.localeCompare(b.title))[0] ?? null
}

/**
 * One line for salon list cards: "20% OFF on all services", "₹100 OFF on bills above ₹999",
 * "15% OFF on selected services".
 */
export function salonOfferCardLine(offer: SalonOffer) {
  const label = formatOfferDiscountBadge(offer)
  if (offer.minOrderRupees && offer.minOrderRupees > 0) {
    return `${label} on bills above ₹${offer.minOrderRupees.toLocaleString("en-IN")}`
  }
  if (offer.appliesTo === "selected_services") return `${label} on selected services`
  return `${label} on all services`
}
