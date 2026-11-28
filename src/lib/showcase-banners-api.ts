import { apiFetch } from "@/lib/api"

/** What tapping a showcase banner does. */
export type ShowcaseBannerTap =
  | { type: "none" }
  | { type: "salons" }
  | { type: "artists" }
  /** Salon page id (the `/salon/[id]` route param). */
  | { type: "salon"; id: string }
  | { type: "artist"; slug: string }
  | { type: "link"; url: string }

/** A brand or promo image on the Home carousel that is not an offer. */
export type ShowcaseBanner = {
  id: string
  title: string
  imageUrl: string
  tap: ShowcaseBannerTap
}

function str(value: unknown) {
  return typeof value === "string" ? value.trim() : ""
}

function mapTap(raw: unknown): ShowcaseBannerTap {
  if (!raw || typeof raw !== "object") return { type: "none" }
  const t = raw as Record<string, unknown>
  const type = str(t.type)
  if (type === "salons" || type === "artists") return { type }
  if (type === "salon" && str(t.id)) return { type, id: str(t.id) }
  if (type === "artist" && str(t.slug)) return { type, slug: str(t.slug) }
  if (type === "link" && str(t.url).startsWith("https://")) return { type, url: str(t.url) }
  return { type: "none" }
}

function mapBanner(raw: unknown): ShowcaseBanner | null {
  if (!raw || typeof raw !== "object") return null
  const o = raw as Record<string, unknown>
  const id = str(o.id)
  const imageUrl = str(o.imageUrl)
  if (!id || !imageUrl.startsWith("https://")) return null
  return { id, title: str(o.title), imageUrl, tap: mapTap(o.tap) }
}

/** Showcase banners for the customer's city and area. Empty on any failure. */
export async function fetchHomeShowcaseBanners(place: { city?: string | null; area?: string | null }) {
  const query = new URLSearchParams()
  if (place.city?.trim()) query.set("city", place.city.trim())
  if (place.area?.trim()) query.set("area", place.area.trim())
  try {
    const data = await apiFetch<{ banners?: unknown }>(`/api/mobile/showcase-banners?${query.toString()}`, {
      auth: false,
    })
    if (!Array.isArray(data.banners)) return []
    return data.banners.map(mapBanner).filter((item): item is ShowcaseBanner => item !== null)
  } catch {
    return []
  }
}
