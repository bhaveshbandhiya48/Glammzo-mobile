import { useEffect, useState } from "react"
import { ActivityIndicator, StyleSheet, View } from "react-native"
import { useLocalSearchParams, useRouter, type Href } from "expo-router"

import { Button } from "@/components/ui/Button"
import { Text } from "@/components/ui/Text"
import { apiFetch } from "@/lib/api"

type QrResponse = {
  outcome: "salon" | "unassigned" | "retired" | "salon_missing" | "unknown"
  salonId: string | null
}

/**
 * glammzo.com/q/<CODE>: the link on every salon QR standee, opened in the app.
 * Asks the website where the standee points, then opens that salon. A standee that isn't linked
 * yet (or anything else) lands on Salons, never on an error.
 */
export default function QrStandeeScreen() {
  const { code } = useLocalSearchParams<{ code: string }>()
  const router = useRouter()
  const [notLinked, setNotLinked] = useState(false)

  useEffect(() => {
    let cancelled = false
    const salons = "/salons" as Href
    void (async () => {
      try {
        const result = await apiFetch<QrResponse>(`/api/mobile/qr/${encodeURIComponent(code ?? "")}`, {
          auth: false,
          timeoutMs: 12_000,
        })
        if (cancelled) return
        if (result.outcome === "salon" && result.salonId) {
          router.replace(`/salon/${encodeURIComponent(result.salonId)}` as Href)
        } else if (result.outcome === "unassigned") {
          setNotLinked(true)
        } else {
          router.replace(salons)
        }
      } catch {
        if (!cancelled) router.replace(salons)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [code, router])

  if (notLinked) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>This standee isn&apos;t linked yet</Text>
        <Text style={styles.body}>It will open the salon&apos;s page soon. Meanwhile, find salons near you.</Text>
        <Button label="Find salons" onPress={() => router.replace("/salons" as Href)} />
      </View>
    )
  }

  return (
    <View style={styles.center}>
      <ActivityIndicator />
    </View>
  )
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12, padding: 24 },
  title: { fontSize: 20, fontWeight: "700", textAlign: "center" },
  body: { fontSize: 15, textAlign: "center", opacity: 0.7, marginBottom: 8 },
})
