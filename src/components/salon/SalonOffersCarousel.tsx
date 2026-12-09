import { useMemo, useState } from "react"
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native"

import { PastelIcon, type Pastel } from "@/components/profile/ProfileParts"
import { PrimaryPill } from "@/components/profile/ProfileScreenParts"
import { OfferCard, OfferDots } from "@/components/salon-page/OfferCard"
import { pastels, sp, ui } from "@/components/salon-page/theme"
import { BottomSheet } from "@/components/ui/BottomSheet"
import { CodeChip } from "@/components/ui/CodeChip"
import { type IconName } from "@/components/ui/Icon"
import { Text } from "@/components/ui/Text"
import type { SalonOffer, SalonService } from "@/data/types"
import { fontFamily } from "@/theme/tokens"

type DisplayOffer = {
  key: string
  kind: "salon"
  offer: SalonOffer
}

type Props = {
  salonOffers: SalonOffer[]
  /** The salon's services, to name what each offer covers (as on the website). */
  services?: Pick<SalonService, "id" | "name">[]
  /** Left / right inset of the first and last card (the page gutter). */
  contentInset?: number
  onPressCta?: () => void
}

function salonDiscountLabel(offer: SalonOffer) {
  return offer.discountType === "percent" ? `${offer.discountValue}% OFF` : `₹${offer.discountValue} OFF`
}

function formatExpiry(endsAt?: string | null) {
  if (!endsAt) return null
  const date = new Date(endsAt)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

function coversEverything(offer: SalonOffer) {
  return offer.appliesTo !== "selected_services"
}

function eligibleServices(offer: SalonOffer, services: Pick<SalonService, "id" | "name">[]) {
  if (coversEverything(offer)) return services
  const ids = new Set(offer.serviceIds ?? [])
  return services.filter((service) => ids.has(service.id))
}

/** "All services", "Haircut", "3 services · 1 package" (same wording as the website). */
function servicesLine(offer: SalonOffer, services: Pick<SalonService, "id" | "name">[]) {
  if (offer.appliesTo === "all_services_and_packages") return "All services and packages"
  if (offer.appliesTo !== "selected_services") return "All services"
  const packageCount = offer.packageIds?.length ?? 0
  const eligible = eligibleServices(offer, services)
  if (services.length > 0 && eligible.length === services.length && packageCount === 0) return "All services"
  const parts: string[] = []
  if (eligible.length === 1) parts.push(eligible[0]!.name)
  else if (eligible.length > 1) parts.push(`${eligible.length} services`)
  if (packageCount === 1) parts.push("1 package")
  else if (packageCount > 1) parts.push(`${packageCount} packages`)
  return parts.length > 0 ? parts.join(" · ") : "Selected services"
}

/** The "what it covers" fact in the details sheet, and the services it names. */
function coverageFact(offer: SalonOffer, services: Pick<SalonService, "id" | "name">[]) {
  if (offer.appliesTo === "all_services_and_packages") return { text: "Applied to all services and packages", names: [] }
  const eligible = eligibleServices(offer, services)
  if (offer.appliesTo !== "selected_services" || (services.length > 0 && eligible.length === services.length)) {
    return { text: "Applied to all services", names: [] }
  }
  const packageCount = offer.packageIds?.length ?? 0
  const parts = [
    eligible.length > 0 ? `Applies to ${eligible.length} service${eligible.length === 1 ? "" : "s"}` : null,
    packageCount > 0 ? `${packageCount} package${packageCount === 1 ? "" : "s"}` : null,
  ].filter(Boolean)
  return {
    text: parts.join(" and ") || "Applies to selected services",
    names: eligible.map((service) => service.name),
  }
}

/** The salon's own terms, one line each, without list markers. */
function termLines(terms?: string | null) {
  return (terms ?? "")
    .split(/\n+/)
    .map((line) => line.trim().replace(/^[-•*]\s*/, ""))
    .filter(Boolean)
}

const SALON_PASTEL: Pastel = pastels.peach

export function SalonOffersCarousel({ salonOffers, services = [], contentInset = sp.gutter, onPressCta }: Props) {
  const { width: windowWidth } = useWindowDimensions()
  const [index, setIndex] = useState(0)
  const [activeOfferKey, setActiveOfferKey] = useState<string | null>(null)

  const items = useMemo<DisplayOffer[]>(() => {
    const next: DisplayOffer[] = [
      ...salonOffers.map((offer) => ({
        key: `s-${offer.id}`,
        kind: "salon" as const,
        offer,
      })),
    ]
    return next
  }, [salonOffers])

  const gap = 12
  // A second card peeks in when there is more than one.
  const cardWidth =
    items.length > 1
      ? Math.max(260, windowWidth - contentInset * 2 - 28)
      : Math.max(260, windowWidth - contentInset * 2)
  const snap = cardWidth + gap
  const activeOffer = items.find((item) => item.key === activeOfferKey) ?? null

  if (items.length === 0) return null

  function onMomentumEnd(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const next = Math.round(event.nativeEvent.contentOffset.x / Math.max(snap, 1))
    setIndex(Math.max(0, Math.min(next, items.length - 1)))
  }

  return (
    <View style={styles.wrap}>
      <ScrollView
        horizontal
        nestedScrollEnabled
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={items.length > 1 ? snap : undefined}
        snapToAlignment="start"
        disableIntervalMomentum
        contentContainerStyle={[styles.row, { paddingHorizontal: contentInset }]}
        onMomentumScrollEnd={onMomentumEnd}
      >
        {items.map((item) => (
          <OfferCard
            key={item.key}
            width={cardWidth}
            pastel={SALON_PASTEL}
            glyph={item.offer.discountType === "percent" ? "%" : undefined}
            icon="pricetag"
            eyebrow="Salon offer"
            badge={salonDiscountLabel(item.offer)}
            title={item.offer.title}
            lines={[
              servicesLine(item.offer, services),
              item.offer.description,
              formatExpiry(item.offer.endsAt) ? `Valid till ${formatExpiry(item.offer.endsAt)}` : null,
            ]}
            accessibilityLabel={`${salonDiscountLabel(item.offer)}, ${servicesLine(item.offer, services)}. ${item.offer.title}. Opens offer details`}
            onPress={() => setActiveOfferKey(item.key)}
            footer={item.offer.code ? <CodeChip code={item.offer.code} label="Code" /> : null}
          />
        ))}
      </ScrollView>

      <OfferDots count={items.length} index={index} />

      <BottomSheet
        visible={activeOffer != null}
        title="Offer details"
        onClose={() => setActiveOfferKey(null)}
        footer={
          activeOffer ? (
            <PrimaryPill
              label={activeOffer.offer.ctaLabel?.trim() || "Book now"}
              onPress={() => {
                setActiveOfferKey(null)
                onPressCta?.()
              }}
            />
          ) : undefined
        }
      >
        {activeOffer ? (
          <View style={styles.sheetBody}>
            <PastelIcon pastel={SALON_PASTEL} name="pricetag" size={52} />
            <Text style={ui.sectionLabel}>{salonDiscountLabel(activeOffer.offer)}</Text>
            <Text style={styles.sheetTitle}>{activeOffer.offer.title}</Text>
            {activeOffer.offer.description ? (
              <Text style={styles.sheetText}>{activeOffer.offer.description}</Text>
            ) : null}
            {activeOffer.offer.code ? <CodeBlock code={activeOffer.offer.code} /> : null}
            <View style={styles.sheetFacts}>
              <CoverageFact offer={activeOffer.offer} services={services} />
              <Fact
                pastel={pastels.lavender}
                icon="repeat-outline"
                text={
                  activeOffer.offer.customerEligibility === "new_customers_only"
                    ? "New customers only"
                    : "Available to all customers"
                }
              />
              <Fact pastel={pastels.mint} icon="checkmark-circle-outline" text="Once per customer" />
              {activeOffer.offer.minOrderRupees != null && activeOffer.offer.minOrderRupees > 0 ? (
                <Fact
                  pastel={pastels.gold}
                  icon="cash-outline"
                  text={`Minimum booking ₹${activeOffer.offer.minOrderRupees}`}
                />
              ) : null}
              {formatExpiry(activeOffer.offer.endsAt) ? (
                <Fact
                  pastel={pastels.sky}
                  icon="time-outline"
                  text={`Valid till ${formatExpiry(activeOffer.offer.endsAt)}`}
                />
              ) : null}
            </View>
            {termLines(activeOffer.offer.terms).length > 0 ? (
              <>
                <Text style={[ui.sectionLabel, styles.termsLabel]}>Terms</Text>
                {termLines(activeOffer.offer.terms).map((line, lineIndex) => (
                  <Text key={`${lineIndex}-${line}`} style={styles.sheetText}>
                    • {line}
                  </Text>
                ))}
              </>
            ) : null}
          </View>
        ) : null}
      </BottomSheet>
    </View>
  )
}

function CodeBlock({ code }: { code: string }) {
  return (
    <View style={styles.codeBlock}>
      <Text style={styles.codeLabel}>Promo code · tap to copy</Text>
      <CodeChip code={code} />
    </View>
  )
}

function CoverageFact({ offer, services }: { offer: SalonOffer; services: Pick<SalonService, "id" | "name">[] }) {
  const { text, names } = coverageFact(offer, services)
  return (
    <View style={styles.coverage}>
      <Fact pastel={pastels.peach} icon="cut-outline" text={text} />
      {names.map((name) => (
        <Text key={name} style={styles.coverageName}>
          • {name}
        </Text>
      ))}
    </View>
  )
}

function Fact({ pastel, icon, text }: { pastel: Pastel; icon: IconName; text: string }) {
  return (
    <View style={styles.factRow}>
      <PastelIcon pastel={pastel} name={icon} size={32} />
      <Text style={styles.factText}>{text}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    gap: 12,
  },
  row: {
    gap: 12,
  },
  sheetBody: {
    gap: 10,
  },
  sheetTitle: {
    fontFamily: fontFamily.bold,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.3,
    color: sp.text,
  },
  sheetText: {
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
    color: sp.secondary,
  },
  codeBlock: {
    marginTop: 4,
    gap: 8,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: sp.border,
    backgroundColor: "#ffffff",
  },
  codeLabel: {
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
    color: sp.secondary,
  },
  sheetFacts: {
    marginTop: 6,
    gap: 12,
  },
  factRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  factText: {
    flex: 1,
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
    color: sp.text,
  },
  termsLabel: {
    marginTop: 12,
  },
  coverage: {
    gap: 4,
  },
  coverageName: {
    marginLeft: 44,
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
    color: sp.secondary,
  },
})
