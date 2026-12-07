import { StyleSheet, View } from "react-native"

import { Text } from "@/components/ui/Text"
import { fontFamily } from "@/theme/tokens"

import { sp } from "./theme"

/** Small tag: "Most booked" for #1, "Popular" for the rest. `solid` is the card version. */
export function PopularTag({ rank, solid = false }: { rank: number; solid?: boolean }) {
  const dark = solid && rank === 0
  return (
    <View style={[styles.tag, dark && styles.tagDark]}>
      <Text style={[styles.tagText, dark && styles.tagTextDark]}>
        {rank === 0 ? (solid ? "#1 Most booked" : "Most booked") : "Popular"}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  tag: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: sp.peachBg,
  },
  tagDark: {
    backgroundColor: sp.text,
  },
  tagText: {
    fontFamily: fontFamily.semibold,
    fontSize: 11,
    lineHeight: 14,
    color: sp.peachInk,
  },
  tagTextDark: {
    color: "#ffffff",
  },
})
