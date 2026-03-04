const Joi = require("joi");
const careerNavRegisterValidation = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string()
    .min(8)
    .regex(/^(?=.*[A-Z])(?=.*[!@#$%^&*?]).{8,}$/)
    .message(
      "Password must contain at least one uppercase character, one unique character (e.g. !@#$%^&*?), and be at least 8 characters long"
    )
    .required(),
  confirmPassword: Joi.string().valid(Joi.ref("password")).required(),
  fullName: Joi.string().min(2).max(255).required(),
  firstName: Joi.string().min(1).max(100).optional(),
  lastName: Joi.string().min(1).max(100).optional(),
});

const careerNavLoginValidation = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
});

const resendOTPValidation = Joi.object({
  email: Joi.string().email().required(),
});

const updateCareerNavProfileValidation = Joi.object({
  firstName: Joi.string().min(1).max(100).optional(),
  lastName: Joi.string().min(1).max(100).optional(),
  companyName: Joi.string().max(255).optional(),
  workEmail: Joi.string().email().optional(),
  phone: Joi.string().max(50).optional(),
  linkedinUrl: Joi.string().uri().optional(),
  bio: Joi.string().max(1000).optional(),
  location: Joi.string().max(255).optional(),
  jobTitle: Joi.string().max(255).optional(),
  profilePictureUrl: Joi.string().uri().optional(),
});
const onboardingStepValidation = Joi.object({
  stepName: Joi.string()
    .valid("resume", "motivations", "goals", "profile")
    .required(),
  stepData: Joi.object().optional(),
});

const userProfileValidation = Joi.object({
  employmentStatus: Joi.string()
    .valid("employed", "unemployed", "freelancer", "student", "retired")
    .optional(),
  additionalExperience: Joi.string().max(2000).optional(),
  careerValues: Joi.string().max(2000).optional(),
  peakMoments: Joi.string().max(2000).optional(),
  skillsToKeep: Joi.string().max(2000).optional(),
  specificGoals: Joi.string().max(2000).optional(),
  weeklyTimeCommitment: Joi.string()
    .valid("4-5h", "6-8h", "9-12h", "13-16h", "17-20h")
    .optional(),
  timeCommitmentHours: Joi.number().integer().min(1).max(40).optional(),
});

const onboardingProfileValidation = Joi.object({
  resumeText: Joi.string().allow("").optional(),
  additionalExperience: Joi.string().allow("").optional(),
  employmentStatus: Joi.string()
    .valid("employed", "unemployed", "freelancer", "student", "retired")
    .optional(),
  careerValues: Joi.string().allow("").optional(),
  peakMoments: Joi.string().allow("").optional(),
  skillsToKeep: Joi.string().allow("").optional(),
  specificGoals: Joi.string().allow("").optional(),
  weeklyTimeCommitment: Joi.string()
    .valid("4-5h", "6-8h", "9-12h", "12+h")
    .optional(),
  timeCommitmentHours: Joi.number().integer().min(1).max(40).optional(),
  isCompleted: Joi.boolean().optional(),
});
const documentUploadValidation = Joi.object({
  documentType: Joi.string()
    .valid("resume", "cover_letter", "portfolio")
    .required(),
  fileName: Joi.string().max(255).required(),
  fileUrl: Joi.string().uri().required(),
  fileSize: Joi.number().integer().positive().optional(),
  mimeType: Joi.string().max(100).optional(),
});
const skillValidation = Joi.object({
  name: Joi.string().min(1).max(255).required(),
  category: Joi.string().valid("technical", "soft", "industry").optional(),
  description: Joi.string().max(1000).optional(),
});

const userSkillValidation = Joi.object({
  skillId: Joi.number().integer().positive().required(),
  proficiencyLevel: Joi.number().integer().min(1).max(5).default(1),
  source: Joi.string()
    .valid("resume", "self_reported", "assessment")
    .optional(),
});
const learningPlanValidation = Joi.object({
  title: Joi.string().min(1).max(255).required(),
  description: Joi.string().max(2000).optional(),
  totalWeeks: Joi.number().integer().positive().optional(),
  hoursPerWeek: Joi.number().integer().positive().optional(),
});

const learningWeekValidation = Joi.object({
  weekNumber: Joi.number().integer().positive().required(),
  title: Joi.string().min(1).max(255).required(),
  description: Joi.string().max(2000).optional(),
  learningObjectives: Joi.array().items(Joi.string()).optional(),
});

const learningTaskValidation = Joi.object({
  title: Joi.string().min(1).max(255).required(),
  description: Joi.string().max(2000).optional(),
  taskType: Joi.string()
    .valid("reading", "video", "practice", "project", "assessment")
    .optional(),
  contentUrl: Joi.string().uri().optional(),
  estimatedHours: Joi.number().integer().positive().optional(),
  orderIndex: Joi.number().integer().positive().optional(),
});
const userProgressValidation = Joi.object({
  learningTaskId: Joi.number().integer().positive().required(),
  status: Joi.string()
    .valid("not_started", "in_progress", "completed")
    .default("not_started"),
  progressPercentage: Joi.number().integer().min(0).max(100).default(0),
  timeSpentMinutes: Joi.number().integer().min(0).default(0),
  notes: Joi.string().max(1000).optional(),
});
const careerHealthScoreValidation = Joi.object({
  overallScore: Joi.number().integer().min(0).max(100).required(),
  automationRiskScore: Joi.number().integer().min(0).max(100).required(),
  skillTransferabilityScore: Joi.number().integer().min(0).max(100).required(),
  adaptabilityScore: Joi.number().integer().min(0).max(100).required(),
  summary: Joi.string().max(2000).optional(),
  automationRiskDescription: Joi.string().max(2000).optional(),
  transferabilityDescription: Joi.string().max(2000).optional(),
  adaptabilityDescription: Joi.string().max(2000).optional(),
});
const subscriptionPlanValidation = Joi.object({
  name: Joi.string().min(1).max(100).required(),
  description: Joi.string().max(2000).optional(),
  priceMonthly: Joi.number().positive().precision(2).optional(),
  priceYearly: Joi.number().positive().precision(2).optional(),
  features: Joi.array().items(Joi.string()).optional(),
});

const userSubscriptionValidation = Joi.object({
  planId: Joi.number().integer().positive().required(),
  billingCycle: Joi.string().valid("monthly", "yearly").required(),
  stripeCustomerId: Joi.string().optional(),
  stripeSubscriptionId: Joi.string().optional(),
});
const paymentValidation = Joi.object({
  subscriptionId: Joi.number().integer().positive().optional(),
  amount: Joi.number().positive().precision(2).required(),
  currency: Joi.string().length(3).default("USD"),
  stripePaymentId: Joi.string().optional(),
  paymentMethod: Joi.string().optional(),
});
const paginationValidation = Joi.object({
  page: Joi.number().integer().positive().default(1),
  limit: Joi.number().integer().positive().max(100).default(10),
});

const userProgressQueryValidation = Joi.object({
  page: Joi.number().integer().positive().default(1),
  limit: Joi.number().integer().positive().max(100).default(10),
  status: Joi.string()
    .valid("not_started", "in_progress", "completed")
    .optional(),
  learningPlanId: Joi.number().integer().positive().optional(),
});
const socialLoginValidation = Joi.object({
  provider: Joi.string().valid("linkedin", "facebook", "google").required(),
  providerUserId: Joi.string().required(),
  providerEmail: Joi.string().email().optional(),
  providerData: Joi.object().optional(),
});

const profileFullValidation = Joi.object({
  resumeText: Joi.string().allow("").optional(),
  additionalExperience: Joi.string().allow("").optional(),
  employmentStatus: Joi.string()
    .valid("employed", "unemployed", "freelancer", "student", "retired")
    .optional(),
  careerValues: Joi.string().allow("").optional(),
  peakMoments: Joi.string().allow("").optional(),
  skillsToKeep: Joi.string().allow("").optional(),
  specificGoals: Joi.string().allow("").optional(),
  weeklyTimeCommitment: Joi.string()
    .valid("4-5h", "6-8h", "9-12h", "12+h")
    .optional(),
  timeCommitmentHours: Joi.number().integer().min(1).max(40).optional(),
  isCompleted: Joi.boolean().optional(),
});

module.exports = {
  
  careerNavRegisterValidation,
  careerNavLoginValidation,
  resendOTPValidation,
  updateCareerNavProfileValidation,

  
  onboardingStepValidation,
  userProfileValidation,
  onboardingProfileValidation,

  
  documentUploadValidation,

  
  skillValidation,
  userSkillValidation,

  
  learningPlanValidation,
  learningWeekValidation,
  learningTaskValidation,

  
  userProgressValidation,

  
  careerHealthScoreValidation,

  
  subscriptionPlanValidation,
  userSubscriptionValidation,

  
  paymentValidation,

  
  paginationValidation,
  userProgressQueryValidation,

  
  socialLoginValidation,

  profileFullValidation,
};
