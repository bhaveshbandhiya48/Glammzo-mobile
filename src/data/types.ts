export type ServicePriceOption = {
  id: string
  name: string
  price: number
}

export type SalonService = {
  id: string
  name: string
  durationMin: number
  price: number
  compareAtPrice?: number
  category: string
  imageUrl: string
  description?: string
  includes: string[]
  /** Nail Art Studio unit pricing: both hands, per hand, or per finger. */
  pricingUnit?: "both_hands" | "per_hand" | "per_finger"
  /** Unisex salon catalogs: men or women. Null/undefined = show in both tabs. */
  genderAudience?: "men" | "women" | null
  /** Named prices (Regular / Rica). Empty/undefined = single flat price. */
  priceOptions?: ServicePriceOption[]
  /** Completed Glammzo bookings in the last 90 days, for the "Popular here" row. */
  completedBookingCount?: number
}

export type SalonPackage = {
  id: string
  name: string
  shortDescription: string
  imageUrl: string
  packagePrice: number
  comparePrice: number
  totalDurationMin: number
  /**
   * Included services. Extra (package-only) services from the CRM have an empty
   * `serviceId` and `isCustom: true`: shown to customers, never sent as booking service ids.
   */
  items: { serviceId: string; serviceName: string; quantity: number; isCustom?: boolean }[]
  badge?: string | null
  isFeatured?: boolean
  showComparePrice?: boolean
  /** Unisex salon catalogs: men, women, or unisex (both). Null/undefined = infer from included services. */
  genderAudience?: "men" | "women" | "unisex" | null
}

export type SalonOffer = {
  id: string
  code: string
  title: string
  description?: string | null
  discountType: "percent" | "fixed"
  discountValue: number
  appliesTo?: "all_services_and_packages" | "all_services" | "selected_services"
  serviceIds?: string[]
  /** Packages a selected_services offer also covers. */
  packageIds?: string[]
  startsAt?: string | null
  endsAt?: string | null
  isActive: boolean
  minOrderRupees?: number | null
  customerEligibility?: "all_customers" | "new_customers_only"
  terms?: string | null
  ctaLabel?: string
}

export type SalonAmenityCategory = {
  icon: string
  name: string
  visible?: boolean
  items?: string[]
}

export type SalonAmenities = {
  categories: SalonAmenityCategory[]
}

export type SalonTaxInfo = {
  enabled: boolean
  ratePercent: number
  gstNumber: string
}

export type SalonReview = {
  id: string
  authorName: string
  reviewType: string
  rating: number
  date: string
  serviceName: string
  staffMember: { name: string; role: string }
  comment: string
  verified?: boolean
  ownerReply?: string | null
  ownerReplyDate?: string | null
  photoUrls?: string[]
}

export type Salon = {
  id: string
  name: string
  area: string
  city: string
  imageUrl: string
  coverImageUrl: string
  rating: number
  reviews: number
  distanceKm: number
  latitude?: number
  longitude?: number
  isFeatured?: boolean
  businessType?: string
  /** Who the salon serves, chosen at CRM onboarding. Undefined = not set yet. */
  salonAudience?: "men" | "women" | "unisex"
  isOpenNow: boolean
  priceFrom: number
  shortDescription: string
  description: string
  address: string
  phone: string
  whatsappPhone?: string
  /** Optional landline / front-desk number from CRM. */
  telephone?: string
  hours: string
  services: SalonService[]
  packages: SalonPackage[]
  offers: SalonOffer[]
  gallery: string[]
  amenities?: SalonAmenities
  customerReviews?: SalonReview[]
  team: { id: string; name: string; role: string; bio?: string; imageUrl?: string }[]
  /** Present when salon GST is enabled with a GSTIN. */
  tax?: SalonTaxInfo | null
}

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "upcoming"
  | "completed"
  | "cancelled"
  | "declined"
  | "expired"
  | "payment_failed"

/** Customer's verified review for a completed visit (when already submitted). */
export type BookingReview = {
  rating: number
  comment: string
  reviewType: string
}

export type Booking = {
  id: string
  salonId: string
  salonName: string
  salonArea: string
  /** Salon list photo, or the solo artist's profile photo. */
  salonImageUrl?: string
  /** CRM appointment id when booked via Supabase. */
  crmAppointmentId?: string
  /** True only when CRM appointment status is `completed`. */
  isCrmCompleted?: boolean
  services: { id: string; name: string; price: number; durationMin: number }[]
  date: string
  time: string
  price: number
  durationMin: number
  notes?: string
  status: BookingStatus
  createdAt: string
  /** When it last changed: booked, updated or cancelled. */
  updatedAt?: string
  /** Hours before start the customer must cancel; salon policy or platform default. */
  startsAt?: string
  cancelNoticeHours?: number
  /** Solo artist travel fee, included in `price`. */
  travelFee?: number
  /** Solo artist advance amount, and whether it has been paid. */
  advanceAmount?: number
  advancePaid?: boolean
  /** Released because the advance wasn't paid in time (the server still says "cancelled"). */
  paymentFailed?: boolean
  /** Cancelled solo artist booking with a paid advance: amount refunded (rupees) and Razorpay state. */
  refundAmount?: number
  refundStatus?: "none" | "pending" | "processed" | "failed"
  /** Set while a solo artist booking waits for its advance: when the held slot is released. */
  paymentDeadline?: string
  /** Pro salon booking waiting for its advance: the signed token for the pay screen. */
  advanceToken?: string
  /** Solo artist moved this booking to a new time: when they last did. */
  rescheduledAt?: string
  /** Solo artist booking: the client can ask the artist for a new time (the artist approves). */
  artistRescheduleEnabled?: boolean
  /** Solo artist booking: the client's latest ask to move it. */
  rescheduleRequest?: {
    status: "pending" | "approved" | "declined" | "withdrawn" | "expired"
    previousStartsAt: string
    requestedStartsAt: string
    declineReason?: string
  }
  /** Paid advance on an active artist booking: refund if cancelled now, and when it next drops. */
  cancelRefund?: {
    advance: number
    refund: number
    percent: number
    policy: string
    nextChangeAt?: string
    nextRefund?: number
  }
  /** Solo artist with a paid advance: what the client gets back if they cancel now. */
  cancelRefundNote?: string
  staffName?: string
  /** CRM staff member (salon bookings), for Book again. */
  staffId?: string
  /** Solo artist service booked (for Book again). */
  artistServiceId?: string
  declineReason?: string
  hasVerifiedReview?: boolean
  /** Submitted review details when `hasVerifiedReview` is true. */
  review?: BookingReview
  confirmationDeadline?: string
  /** Glammzo offer cashback (₹) credited to the wallet after the visit. */
  glammzoCashbackRupees?: number
  /** Glammzo offer instant discount (₹) already taken off this booking. */
  glammzoDiscountRupees?: number
  /** salon (default) or solo artist booking. */
  kind?: "salon" | "artist"
  artistSlug?: string
  artistPublicToken?: string
}

