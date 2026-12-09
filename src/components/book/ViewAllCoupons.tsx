import { useState } from "react"
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native"

import { BottomSheet } from "@/components/ui/BottomSheet"
import { Icon } from "@/components/ui/Icon"
import { Text } from "@/components/ui/Text"
import { ApiError } from "@/lib/api"
import { fetchCheckoutCoupons, type CheckoutCoupon } from "@/lib/promo-api"
import { colors, fontFamily } from "@/theme/tokens"

type Request = Parameters<typeof fetchCheckoutCoupons>[0]

type Props = {
  /** The cart to check the codes against; null while it is empty. */
  request: Request | null
  appliedCode: string | null
  /** Applies a code through the checkout's own promo flow. */
  onApply: (code: string) => void
  /** "Salon offer" or "Artist offer". */
  partnerLabel: string
}

function rupees(value: number) {
  return `₹${Math.max(0, Math.round(value)).toLocaleString("en-IN")}`
}

/**
 * "View all coupons" under the promo code box: the salon's or artist's own codes, each checked
 * against the cart with the booking's own rules, as on the website.
 */
export function ViewAllCoupons({ request, appliedCode, onApply, partnerLabel }: Props) {
  const [open, setOpen] = useState(false)
  const [coupons, setCoupons] = useState<CheckoutCoupon[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function openList() {
    if (!request) return
    setOpen(true)
    setLoading(true)
    setError(null)
    try {
      setCoupons(await fetchCheckoutCoupons(request))
    } catch (err) {
      setCoupons(null)
      setError(err instanceof ApiError ? err.message : "Couldn't load coupons. Close this and try again.")
    } finally {
      setLoading(false)
    }
  }

  const applied = appliedCode?.trim().toUpperCase() ?? null
  const list = coupons ?? []

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !request }}
        disabled={!request}
        onPress={() => {
          void openList()
        }}
        hitSlop={6}
        style={({ pressed }) => [styles.link, !request && styles.linkOff, pressed && styles.pressed]}
      >
        <Icon name="pricetags-outline" size={16} color={colors.text} />
        <Text style={styles.linkText}>View all coupons</Text>
      </Pressable>

      <BottomSheet visible={open} title="Coupons for this booking" onClose={() => setOpen(false)} expanded>
        <View style={styles.sheet}>
          <Text style={styles.intro}>Best saving first. One coupon code per booking.</Text>
          {loading && coupons == null ? (
            <View style={styles.state}>
              <ActivityIndicator color={colors.textMuted} />
              <Text style={styles.intro}>Checking coupons for your cart…</Text>
            </View>
          ) : error ? (
            <Text style={styles.intro}>{error}</Text>
          ) : list.length === 0 ? (
            <Text style={styles.intro}>No coupons for this booking right now.</Text>
          ) : (
            list.map((coupon) => (
              <CouponCard
                key={coupon.key}
                coupon={coupon}
                partnerLabel={partnerLabel}
                isApplied={Boolean(applied && coupon.code === applied)}
                onApply={() => {
                  if (!coupon.code) return
                  setOpen(false)
                  onApply(coupon.code)
                }}
              />
            ))
          )}
        </View>
      </BottomSheet>
    </>
  )
}

function CouponCard({
  coupon,
  partnerLabel,
  isApplied,
  onApply,
}: {
  coupon: CheckoutCoupon
  partnerLabel: string
  isApplied: boolean
  onApply: () => void
}) {
  const [showTerms, setShowTerms] = useState(false)
  const greyed = coupon.status === "almost"
  return (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <View style={[styles.cardText, greyed && styles.dim]}>
          <View style={styles.tags}>
            {coupon.code ? (
              <View style={styles.code}>
                <Text style={styles.codeText}>{coupon.code}</Text>
              </View>
            ) : null}
            <View style={styles.tag}>
              <Text style={styles.tagText}>{partnerLabel}</Text>
            </View>
          </View>
          <Text style={styles.headline}>{coupon.headline}</Text>
          <Text style={styles.title}>{coupon.title}</Text>
          {!greyed && coupon.saveRupees > 0 ? (
            <Text style={styles.save}>You save {rupees(coupon.saveRupees)}</Text>
          ) : null}
          {coupon.condition ? <Text style={styles.small}>{coupon.condition}</Text> : null}
        </View>
        {isApplied ? (
          <View style={styles.appliedRow}>
            <Icon name="checkmark-circle" size={16} color={colors.success} />
            <Text style={styles.appliedText}>Applied</Text>
          </View>
        ) : coupon.status === "usable" && coupon.code ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Apply ${coupon.code}`}
            onPress={onApply}
            style={({ pressed }) => [styles.pill, pressed && styles.pressed]}
          >
            <Text style={styles.pillText}>Apply</Text>
          </Pressable>
        ) : null}
      </View>
      {coupon.note ? <Text style={[styles.note, greyed && styles.noteWarn]}>{coupon.note}</Text> : null}
      {coupon.terms.length > 0 ? (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: showTerms }}
            onPress={() => setShowTerms((value) => !value)}
            hitSlop={6}
            style={styles.termsToggle}
          >
            <Text style={styles.small}>Terms</Text>
            <Icon name={showTerms ? "chevron-up" : "chevron-down"} size={14} color={colors.textMuted} />
          </Pressable>
          {showTerms
            ? coupon.terms.map((line, index) => (
                <Text key={`${index}-${line}`} style={styles.small}>
                  • {line}
                </Text>
              ))
            : null}
        </>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  link: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    paddingVertical: 4,
  },
  linkOff: {
    opacity: 0.5,
  },
  linkText: {
    fontFamily: fontFamily.semibold,
    fontSize: 14,
    lineHeight: 18,
    color: colors.text,
    textDecorationLine: "underline",
  },
  pressed: {
    opacity: 0.85,
  },
  sheet: {
    gap: 12,
    paddingBottom: 8,
  },
  intro: {
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
  state: {
    alignItems: "center",
    gap: 8,
    paddingVertical: 24,
  },
  card: {
    gap: 6,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    backgroundColor: colors.surface,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  cardText: {
    flex: 1,
    gap: 2,
  },
  dim: {
    opacity: 0.6,
  },
  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  code: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.inputBorder,
  },
  codeText: {
    fontFamily: fontFamily.semibold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.6,
    color: colors.text,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: colors.inputBorder,
  },
  tagText: {
    fontFamily: fontFamily.semibold,
    fontSize: 11,
    lineHeight: 15,
    color: colors.textMuted,
  },
  headline: {
    fontFamily: fontFamily.semibold,
    fontSize: 15,
    lineHeight: 20,
    color: colors.text,
  },
  title: {
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
  save: {
    fontFamily: fontFamily.medium,
    fontSize: 13,
    lineHeight: 18,
    color: colors.success,
  },
  small: {
    fontFamily: fontFamily.regular,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
  },
  note: {
    fontFamily: fontFamily.medium,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
  },
  noteWarn: {
    color: colors.destructive,
  },
  termsToggle: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 4,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: colors.primary,
  },
  pillText: {
    fontFamily: fontFamily.semibold,
    fontSize: 13,
    lineHeight: 17,
    color: "#FFFFFF",
  },
  appliedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  appliedText: {
    fontFamily: fontFamily.semibold,
    fontSize: 13,
    lineHeight: 17,
    color: colors.success,
  },
})
