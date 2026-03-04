module.exports = {
  verificationTypes: {
    registration: "registration",
  },

  transactionStatus: {
    Successful: "Successful",
    Failed: "Failed",
    Pending: "Pending",
  },
  paymentTypes: {
    credit: "credit",
    debit: "debit",
  },

  // QuestUnite Constants
  onboardingSteps: {
    profile: "profile",
    preferences: "preferences",
    goals: "goals",
    interests: "interests",
  },

  employmentStatus: {
    employed: "employed",
    unemployed: "unemployed",
    freelancer: "freelancer",
    student: "student",
    retired: "retired",
  },

  weeklyTimeCommitment: {
    "4-5h": "4-5h",
    "6-8h": "6-8h",
    "9-12h": "9-12h",
    "13-16h": "13-16h",
    "17-20h": "17-20h",
  },

  documentTypes: {
    resume: "resume",
    coverLetter: "cover_letter",
    portfolio: "portfolio",
  },

  activityTypes: {
    login: "login",
    onboardingStep: "onboarding_step",
    profileUpdate: "profile_update",
    preferenceUpdate: "preference_update",
  },

  progressStatus: {
    notStarted: "not_started",
    inProgress: "in_progress",
    completed: "completed",
  },

  socialProviders: {
    linkedin: "linkedin",
    facebook: "facebook",
    google: "google",
  },

  skillCategories: {
    technical: "technical",
    soft: "soft",
    industry: "industry",
  },

  skillSources: {
    resume: "resume",
    selfReported: "self_reported",
    assessment: "assessment",
  },

  // User Management Constants
  userRoles: {
    requester: "requester",
    renderer: "renderer",
    admin: "admin",
  },

  userStatus: {
    pending: "pending",
    active: "active",
    suspended: "suspended",
    deactivated: "deactivated",
    banned: "banned",
  },

  // Onboarding Constants
  onboardingSteps: {
    phoneVerification: "phone_verification",
    emailVerification: "email_verification",
    profileSetup: "profile_setup",
    serviceSelection: "service_selection",
    documentUpload: "document_upload",
    toolUpload: "tool_upload",
    verificationCall: "verification_call",
    completed: "completed",
  },

  facialVerificationStatus: {
    pending: "pending",
    verified: "verified",
    failed: "failed",
    notRequired: "not_required",
  },

  verificationCallStatus: {
    pending: "pending",
    scheduled: "scheduled",
    completed: "completed",
    cancelled: "cancelled",
    noShow: "no_show",
  },

  // Renderer Approval Constants
  approvalStatus: {
    pending: "pending",
    approved: "approved",
    rejected: "rejected",
    underReview: "under_review",
  },

  // Request Management Constants
  requestStatus: {
    draft: "draft",
    searching: "searching",
    matched: "matched",
    accepted: "accepted",
    inProgress: "in_progress",
    completed: "completed",
    cancelled: "cancelled",
    rejected: "rejected",
    expired: "expired",
  },

  requestEventTypes: {
    requestCreated: "REQUEST_CREATED",
    requestUpdated: "REQUEST_UPDATED",
    requestCancelled: "REQUEST_CANCELLED",
    requestMatched: "REQUEST_MATCHED",
    requestAccepted: "REQUEST_ACCEPTED",
    requestRejected: "REQUEST_REJECTED",
    requestStarted: "REQUEST_STARTED",
    requestCompleted: "REQUEST_COMPLETED",
    priceProposed: "PRICE_PROPOSED",
    reviewSubmitted: "REVIEW_SUBMITTED",
    requestExpired: "REQUEST_EXPIRED",
  },

  cancellationReasons: {
    requester: "requester",
    renderer: "renderer",
    system: "system",
  },

  paymentStatus: {
    pending: "pending",
    processing: "processing",
    completed: "completed",
    failed: "failed",
    refunded: "refunded",
    cancelled: "cancelled",
  },

  // Transaction Constants
  transactionTypes: {
    credit: "credit",
    debit: "debit",
  },

  transactionSources: {
    requestPayment: "request_payment",
    withdrawal: "withdrawal",
    bonus: "bonus",
    refund: "refund",
    fee: "fee",
    commission: "commission",
    topUp: "top_up",
  },

  // Withdrawal Request Constants
  withdrawalStatus: {
    pending: "pending",
    processing: "processing",
    paid: "paid",
    failed: "failed",
    cancelled: "cancelled",
  },

  // Notification Constants
  notificationTypes: {
    system: "system",
    transaction: "transaction",
    request: "request",
    safety: "safety",
    review: "review",
    payment: "payment",
    withdrawal: "withdrawal",
    chat: "chat",
    emergency: "emergency",
  },

  notificationPriority: {
    low: "low",
    normal: "normal",
    high: "high",
    urgent: "urgent",
  },

  // Safety Report Constants
  safetySeverity: {
    low: "low",
    medium: "medium",
    high: "high",
    critical: "critical",
  },

  safetyStatus: {
    pending: "pending",
    reviewed: "reviewed",
    resolved: "resolved",
    escalated: "escalated",
  },

  // Review Constants
  reviewRating: {
    one: 1,
    two: 2,
    three: 3,
    four: 4,
    five: 5,
  },

  // Service Constants
  serviceStatus: {
    active: "active",
    inactive: "inactive",
    suspended: "suspended",
  },

  // Currency Constants
  currencies: {
    NGN: "NGN",
    USD: "USD",
    EUR: "EUR",
    GBP: "GBP",
  },

  // Gender Constants
  gender: {
    male: "male",
    female: "female",
    other: "other",
    preferNotToSay: "prefer_not_to_say",
  },

  // Chat Constants
  chatStatus: {
    active: "active",
    archived: "archived",
    blocked: "blocked",
  },

  messageTypes: {
    text: "text",
    image: "image",
    audio: "audio",
  },

  // Search Constants
  searchTypes: {
    service: "service",
    provider: "provider",
    location: "location",
  },

  // Emergency Contact Constants
  emergencyContactTypes: {
    family: "family",
    friend: "friend",
    colleague: "colleague",
    other: "other",
  },

  // Document Constants
  documentStatus: {
    pending: "pending",
    approved: "approved",
    rejected: "rejected",
    expired: "expired",
  },

  documentTypes: {
    nin: "nin",
    passport: "passport",
    driversLicense: "drivers_license",
    votersCard: "voters_card",
    codeOfConduct: "code_of_conduct",
    certification: "certification",
    portfolio: "portfolio",
  },

  // Service Constants
  serviceStatus: {
    active: "active",
    inactive: "inactive",
    pending: "pending",
    suspended: "suspended",
  },

  serviceCategories: {
    cleaning: "cleaning",
    cooking: "cooking",
    gardening: "gardening",
    maintenance: "maintenance",
    delivery: "delivery",
    tutoring: "tutoring",
    beauty: "beauty",
    fitness: "fitness",
    petCare: "pet_care",
    childcare: "childcare",
    elderlyCare: "elderly_care",
    other: "other",
  },

  approvalStatus: {
    pending: "pending",
    approved: "approved",
    rejected: "rejected",
  },

  // Tool Constants
  toolStatus: {
    active: "active",
    inactive: "inactive",
    rented: "rented",
    maintenance: "maintenance",
  },

  toolCondition: {
    new: "new",
    likeNew: "like_new",
    good: "good",
    fair: "fair",
    poor: "poor",
  },

  toolCategories: {
    cleaning: "cleaning",
    gardening: "gardening",
    construction: "construction",
    electrical: "electrical",
    plumbing: "plumbing",
    automotive: "automotive",
    kitchen: "kitchen",
    office: "office",
    fitness: "fitness",
    beauty: "beauty",
    other: "other",
  },

  // Program Constants
  programStatus: {
    active: "active",
    inactive: "inactive",
    completed: "completed",
  },

  // Tool Constants
  toolStatus: {
    available: "available",
    unavailable: "unavailable",
    maintenance: "maintenance",
  },

  // Trusted Contact Constants
  trustedContactStatus: {
    active: "active",
    inactive: "inactive",
    verified: "verified",
  },

  // Time Constants (in minutes)
  timeSlots: {
    thirtyMinutes: 30,
    oneHour: 60,
    twoHours: 120,
    threeHours: 180,
    fourHours: 240,
    sixHours: 360,
    eightHours: 480,
    twelveHours: 720,
    twentyFourHours: 1440,
  },

  // Distance Constants (in meters)
  distance: {
    nearby: 5000, // 5km
    local: 10000, // 10km
    regional: 50000, // 50km
    cityWide: 100000, // 100km
  },

  // Rating Constants
  ratingThresholds: {
    excellent: 4.5,
    good: 4.0,
    average: 3.0,
    poor: 2.0,
  },

  // Commission Constants (percentage)
  commissionRates: {
    platform: 10, // 10% platform fee
    renderer: 90, // 90% to renderer
  },

  // Safety Constants
  safetyCodeLength: 6,
  maxEmergencyContacts: 3,
  maxTrustedContacts: 5,

  // Pagination Constants
  pagination: {
    defaultPage: 1,
    defaultLimit: 10,
    maxLimit: 100,
  },

  // File Upload Constants
  fileUpload: {
    maxSize: 5 * 1024 * 1024, // 5MB
    allowedTypes: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
    maxFiles: 5,
  },

  // Notification Expiry (in days)
  notificationExpiry: {
    normal: 30,
    urgent: 7,
    system: 90,
  },

  // Request Timeout Constants (in minutes)
  requestTimeout: {
    acceptance: 30, // Provider has 30 minutes to accept
    start: 15, // Provider has 15 minutes to start after acceptance
    completion: 1440, // 24 hours to complete after starting
  },

  // Verification Constants
  verificationMethods: {
    email: "email",
    phone: "phone",
    bvn: "bvn",
    nin: "nin",
  },

  // Payment Methods
  paymentMethods: {
    wallet: "wallet",
    card: "card",
    bankTransfer: "bank_transfer",
    cash: "cash",
  },

  // Service Categories
  serviceCategories: {
    cleaning: "cleaning",
    maintenance: "maintenance",
    delivery: "delivery",
    transportation: "transportation",
    beauty: "beauty",
    health: "health",
    education: "education",
    technology: "technology",
    legal: "legal",
    financial: "financial",
    other: "other",
  },

  // Request Types
  requestTypes: {
    immediate: "immediate",
    scheduled: "scheduled",
    recurring: "recurring",
  },

  // Cancellation Reasons
  cancellationReasons: {
    providerUnavailable: "provider_unavailable",
    requesterCancelled: "requester_cancelled",
    weather: "weather",
    emergency: "emergency",
    technicalIssue: "technical_issue",
    other: "other",
  },

  // Rejection Reasons
  rejectionReasons: {
    unavailable: "unavailable",
    tooFar: "too_far",
    unsafe: "unsafe",
    inappropriate: "inappropriate",
    other: "other",
  },
};
