import type { ReactNode } from "react"
import { Pressable, StyleSheet, Text as RNText, TextInput, View } from "react-native"

import { Icon } from "@/components/ui/Icon"
import { Text } from "@/components/ui/Text"
import { fontFamily } from "@/theme/tokens"

import { sp, ui } from "./theme"

/** Short menus stay clean: the services search shows from this many services/packages up. */
export const SERVICE_SEARCH_MIN = 6
/** Height of the search row (top padding + field), in flow and pinned. */
export const SEARCH_ROW_HEIGHT = 56

/** Case-insensitive "contains" across any of the given fields. */
export function matchesServiceQuery(query: string, ...fields: (string | null | undefined)[]) {
  const needle = query.trim().toLowerCase()
  if (!needle) return true
  return fields.some((field) => Boolean(field) && field!.toLowerCase().includes(needle))
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

/** Text children with every match of `query` in a soft coral highlight (nest inside a <Text>). */
export function highlightMatch(text: string, query: string | undefined): ReactNode {
  const needle = query?.trim()
  if (!needle) return text
  const parts = text.split(new RegExp(`(${escapeRegExp(needle)})`, "ig"))
  if (parts.length === 1) return text
  return parts.map((part, index) =>
    index % 2 === 1 ? (
      <RNText key={index} style={styles.mark}>
        {part}
      </RNText>
    ) : (
      part
    ),
  )
}

type FieldProps = {
  value: string
  onChange: (value: string) => void
  placeholder: string
  onFocus?: () => void
}

/** Rounded grey search field; turns white with a dark border while focused or filled. */
export function ServiceSearchField({ value, onChange, placeholder, onFocus }: FieldProps) {
  const active = value.length > 0
  return (
    <View style={styles.row}>
      <View style={[styles.field, active && styles.fieldActive]}>
        <Icon name="search-outline" size={18} color="#595959" />
        <TextInput
          value={value}
          onChangeText={onChange}
          onFocus={onFocus}
          placeholder={placeholder}
          placeholderTextColor="#8a8a8a"
          accessibilityLabel={placeholder}
          style={styles.input}
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
          clearButtonMode="never"
        />
        {active ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => onChange("")} hitSlop={10}>
            <Icon name="close-circle" size={20} color="#9ca3af" />
          </Pressable>
        ) : null}
      </View>
    </View>
  )
}

/** "5 services match “hair”" with a Clear link. */
export function ServiceSearchCount({ count, query, onClear }: { count: number; query: string; onClear: () => void }) {
  return (
    <View style={styles.countRow} accessibilityLiveRegion="polite">
      <Text style={styles.countText} numberOfLines={1}>
        {count} {count === 1 ? "service matches" : "services match"} “{query}”
      </Text>
      <Pressable accessibilityRole="button" onPress={onClear} hitSlop={8}>
        <Text style={styles.clearLink}>Clear</Text>
      </Pressable>
    </View>
  )
}

/** Friendly empty state when nothing matches. */
export function ServiceSearchEmpty({ query, onClear }: { query: string; onClear: () => void }) {
  return (
    <View style={styles.empty}>
      <Icon name="search-outline" size={30} color={sp.secondary} />
      <Text style={styles.emptyTitle}>No services match “{query}”</Text>
      <Text style={styles.emptyBody}>Try another word, or browse the full menu.</Text>
      <Pressable accessibilityRole="button" onPress={onClear} style={({ pressed }) => [ui.addPill, styles.emptyBtn, pressed && ui.pressed]}>
        <Text style={ui.addPillText}>Clear search</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    height: SEARCH_ROW_HEIGHT,
    paddingTop: 12,
    paddingHorizontal: sp.gutter,
    backgroundColor: "#ffffff",
  },
  field: {
    height: 44,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: sp.grey,
    backgroundColor: sp.grey,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
  },
  fieldActive: {
    backgroundColor: "#ffffff",
    borderColor: sp.text,
  },
  input: {
    flex: 1,
    height: "100%",
    paddingVertical: 0,
    fontFamily: fontFamily.regular,
    fontSize: 15,
    color: sp.text,
  },
  mark: {
    backgroundColor: "#ffe1d9",
    color: sp.peachInk,
  },
  countRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: sp.gutter,
    paddingTop: 12,
  },
  countText: {
    flex: 1,
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
    color: sp.secondary,
  },
  clearLink: {
    fontFamily: fontFamily.semibold,
    fontSize: 13,
    lineHeight: 18,
    color: sp.text,
    textDecorationLine: "underline",
  },
  empty: {
    alignItems: "center",
    paddingHorizontal: 32,
    paddingTop: 36,
    paddingBottom: 24,
    gap: 6,
  },
  emptyTitle: {
    marginTop: 6,
    fontFamily: fontFamily.semibold,
    fontSize: 15,
    lineHeight: 20,
    color: sp.text,
    textAlign: "center",
  },
  emptyBody: {
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 19,
    color: sp.secondary,
    textAlign: "center",
  },
  emptyBtn: {
    marginTop: 10,
  },
})
