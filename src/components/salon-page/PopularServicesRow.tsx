import { Pressable, ScrollView, StyleSheet, View } from "react-native"

import { Text } from "@/components/ui/Text"
import { fontFamily } from "@/theme/tokens"

import { PopularTag } from "./PopularTag"
import { AddPill } from "./SalonServiceRow"
import { sp, ui } from "./theme"

export { PopularTag }

/** Chip + scroll target name for the row. */
export const POPULAR_CATEGORY = "★ Popular"
/** Fewer booked services than this and the row is hidden (new salons/artists). */
const POPULAR_MIN = 3
const POPULAR_MAX = 4

/** Most-booked first (ties by name), capped. Empty when too few services have bookings. */
export function pickPopular<T extends { id: string; name: string; completedBookingCount?: number }>(
  items: T[],
  max = POPULAR_MAX,
): T[] {
  const booked = items
    .filter((item) => (item.completedBookingCount ?? 0) > 0)
    .sort((a, b) => (b.completedBookingCount ?? 0) - (a.completedBookingCount ?? 0) || a.name.localeCompare(b.name))
  return booked.length >= POPULAR_MIN ? booked.slice(0, max) : []
}

export type PopularItem = {
  id: string
  name: string
  meta: string
  priceLabel: string
  selected: boolean
  onOpen: () => void
  onToggle: () => void
}

/** "Popular here" header and a swipeable row of text-only cards (services have no photos). */
export function PopularServicesRow({ title, subtitle, items }: { title: string; subtitle: string; items: PopularItem[] }) {
  if (items.length === 0) return null
  return (
    <View style={styles.wrap}>
      <View style={styles.head}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.cards}
        decelerationRate="fast"
        snapToInterval={CARD_WIDTH + CARD_GAP}
        snapToAlignment="start"
      >
        {items.map((item, index) => (
          <View key={item.id} style={styles.card}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${item.name} details`}
              onPress={item.onOpen}
              style={({ pressed }) => [styles.cardMain, pressed && ui.pressed]}
            >
              <PopularTag rank={index} solid />
              <Text style={styles.name} numberOfLines={2}>
                {item.name}
              </Text>
              {item.meta ? (
                <Text style={styles.meta} numberOfLines={1}>
                  {item.meta}
                </Text>
              ) : null}
            </Pressable>
            <View style={styles.foot}>
              <Text style={styles.price} numberOfLines={1}>
                {item.priceLabel}
              </Text>
              <AddPill added={item.selected} label={item.name} onPress={item.onToggle} />
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  )
}

const CARD_WIDTH = 176
const CARD_GAP = 12

const styles = StyleSheet.create({
  wrap: {
    paddingTop: 20,
  },
  head: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 10,
  },
  title: {
    fontFamily: fontFamily.semibold,
    fontSize: 16,
    lineHeight: 21,
    color: sp.text,
  },
  subtitle: {
    fontFamily: fontFamily.regular,
    fontSize: 12,
    lineHeight: 16,
    color: sp.secondary,
  },
  // The list is padded by the gutter; let the cards bleed to the screen edge when swiped.
  cards: {
    gap: CARD_GAP,
    paddingRight: sp.gutter,
  },
  card: {
    width: CARD_WIDTH,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#f6e3dc",
    backgroundColor: "#fffaf8",
    padding: 12,
    justifyContent: "space-between",
    gap: 10,
  },
  cardMain: {
    gap: 6,
    alignItems: "flex-start",
  },
  name: {
    fontFamily: fontFamily.semibold,
    fontSize: 14,
    lineHeight: 19,
    color: sp.text,
    minHeight: 38,
  },
  meta: {
    fontFamily: fontFamily.regular,
    fontSize: 12,
    lineHeight: 16,
    color: sp.secondary,
  },
  foot: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  price: {
    flexShrink: 1,
    fontFamily: fontFamily.bold,
    fontSize: 14,
    lineHeight: 19,
    color: sp.text,
  },
})
