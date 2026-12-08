import { z } from "zod";
import {
  MAX_SAFE_ACTIVITY_QUANTITY,
  MAX_SAFE_EMISSION_FACTOR,
  isValidIsoDate,
  isValidUnitForCategory,
} from "@/lib/domain/emissions";
import type { ActivityCategory, ActivityUnit } from "@/types/ecotracker";

export const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]{4,64}$/;

export const IdSchema = z
  .string()
  .trim()
  .regex(SAFE_ID_REGEX, "Invalid identifier format.");

export const ScopeEnum = z.enum(["Scope 1", "Scope 2", "Scope 3"]);

export const CategoryEnum = z.enum([
  "Electricity",
  "Diesel",
  "Natural Gas & Fuels",
  "Business Travel",
  "Freight & Logistics",
  "Waste Generation",
  "Purchased Materials",
]);

export const UnitEnum = z.enum([
  "kWh",
  "Litres",
  "km",
  "kg",
  "tonnes",
  "SCM",
]);

export const FactorTierEnum = z.enum([
  "officially_sourced",
  "org_defined",
  "illustrative",
  "custom",
]);

export const VerificationStatusEnum = z.enum([
  "Unverified",
  "Under review",
  "Verified",
  "Rejected",
]);

export const ReportingPeriodIdEnum = z.enum([
  "FY26_27_YTD",
  "Q3_FY26_27",
  "Q2_FY26_27",
  "FY25_26",
]);

export const MembershipRoleEnum = z.enum([
  "OWNER",
  "ADMIN",
  "ANALYST",
  "VIEWER",
]);

export const InitiativeStatusEnum = z.enum(["Planned", "Active", "Completed"]);

export const IsoDateSchema = z
  .string()
  .trim()
  .refine(isValidIsoDate, "Date must be a valid YYYY-MM-DD calendar date.")
  .refine(
    (d) => d >= "2020-01-01" && d <= "2030-12-31",
    "Date must be between 2020-01-01 and 2030-12-31."
  );

export const LoginSchema = z
  .object({
    email: z.string().trim().email("Enter a valid email address.").max(160),
    password: z.string().min(8, "Password must be at least 8 characters.").max(128),
  })
  .strict();

export const SwitchOrganizationSchema = z
  .object({
    organizationId: IdSchema,
  })
  .strict();

export const CreateActivitySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Activity name must be at least 3 characters.")
      .max(160, "Activity name cannot exceed 160 characters."),
    facility: z.string().trim().min(2).max(160).optional(),
    category: CategoryEnum,
    unit: UnitEnum,
    quantity: z
      .number({ error: "Quantity must be a valid number." })
      .finite()
      .positive("Quantity must be greater than 0.")
      .max(
        MAX_SAFE_ACTIVITY_QUANTITY,
        `Quantity cannot exceed ${MAX_SAFE_ACTIVITY_QUANTITY}.`
      ),
    date: IsoDateSchema,
    notes: z.string().trim().max(500).optional().nullable(),
    factorTier: FactorTierEnum.default("illustrative"),
    emissionFactorId: IdSchema.optional().nullable(),
    customFactorValue: z
      .number()
      .finite()
      .positive()
      .max(MAX_SAFE_EMISSION_FACTOR)
      .optional()
      .nullable(),
    factorSource: z.string().trim().min(2).max(200).optional().nullable(),
    factorVersion: z.string().trim().min(1).max(40).optional(),
    factorYear: z.string().trim().min(2).max(40).optional(),
    geographicApplicability: z.string().trim().min(2).max(120).optional(),
    idempotencyKey: z
      .string()
      .trim()
      .regex(/^[a-zA-Z0-9_-]{8,80}$/)
      .optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (
      !isValidUnitForCategory(
        data.category as ActivityCategory,
        data.unit as ActivityUnit
      )
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["unit"],
        message: `Unit "${data.unit}" is not permitted for category "${data.category}".`,
      });
    }
    if (
      (data.factorTier === "custom" ||
        data.factorTier === "officially_sourced") &&
      !data.emissionFactorId
    ) {
      if (!data.customFactorValue || data.customFactorValue <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["customFactorValue"],
          message:
            "Provide a positive emission factor value or select an existing catalog factor.",
        });
      }
      if (!data.factorSource?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["factorSource"],
          message: "Provide an emission factor source citation.",
        });
      }
    }
  });

export const UpdateActivitySchema = z
  .object({
    name: z.string().trim().min(3).max(160).optional(),
    facility: z.string().trim().min(2).max(160).optional(),
    category: CategoryEnum.optional(),
    unit: UnitEnum.optional(),
    quantity: z
      .number()
      .finite()
      .positive()
      .max(MAX_SAFE_ACTIVITY_QUANTITY)
      .optional(),
    date: IsoDateSchema.optional(),
    notes: z.string().trim().max(500).optional().nullable(),
    factorTier: FactorTierEnum.optional(),
    emissionFactorId: IdSchema.optional().nullable(),
    customFactorValue: z
      .number()
      .finite()
      .positive()
      .max(MAX_SAFE_EMISSION_FACTOR)
      .optional()
      .nullable(),
    factorSource: z.string().trim().min(2).max(200).optional().nullable(),
    factorVersion: z.string().trim().min(1).max(40).optional(),
    factorYear: z.string().trim().min(2).max(40).optional(),
    geographicApplicability: z.string().trim().min(2).max(120).optional(),
  })
  .strict();

export const VerifyActivitySchema = z
  .object({
    verificationStatus: VerificationStatusEnum,
    verificationNotes: z.string().trim().max(500).optional().nullable(),
  })
  .strict();

export const ActivityQuerySchema = z.object({
  periodId: ReportingPeriodIdEnum.default("FY26_27_YTD"),
  scope: z.enum(["All", "Scope 1", "Scope 2", "Scope 3"]).default("All"),
  category: z
    .enum([
      "All",
      "Electricity",
      "Diesel",
      "Natural Gas & Fuels",
      "Business Travel",
      "Freight & Logistics",
      "Waste Generation",
      "Purchased Materials",
    ])
    .default("All"),
  verificationStatus: z
    .enum(["All", "Unverified", "Under review", "Verified", "Rejected"])
    .default("All"),
  q: z.string().trim().max(120).default(""),
  sortBy: z
    .enum(["date-desc", "date-asc", "co2e-desc", "qty-desc"])
    .default("date-desc"),
  page: z.coerce.number().int().min(1).max(500).default(1),
  pageSize: z.coerce.number().int().min(1).max(250).default(100),
});

export const CreateEmissionFactorSchema = z
  .object({
    code: z
      .string()
      .trim()
      .regex(/^[A-Z0-9_]{3,40}$/, "Code must be uppercase alphanumeric/underscore.")
      .optional(),
    name: z.string().trim().min(3).max(160),
    category: CategoryEnum,
    unit: UnitEnum,
    factorValue: z
      .number()
      .finite()
      .positive()
      .max(MAX_SAFE_EMISSION_FACTOR),
    tier: z.enum(["officially_sourced", "org_defined", "custom"]),
    source: z.string().trim().min(3).max(200),
    version: z.string().trim().min(1).max(40).default("1.0"),
    yearLabel: z.string().trim().min(2).max(40),
    geographicScope: z.string().trim().min(2).max(120),
    effectiveFrom: IsoDateSchema,
    effectiveTo: IsoDateSchema.optional().nullable(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (
      !isValidUnitForCategory(
        data.category as ActivityCategory,
        data.unit as ActivityUnit
      )
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["unit"],
        message: `Unit "${data.unit}" is not permitted for category "${data.category}".`,
      });
    }
    if (data.effectiveTo && data.effectiveTo < data.effectiveFrom) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["effectiveTo"],
        message: "effectiveTo must be on or after effectiveFrom.",
      });
    }
  });

export const UpdateEmissionFactorSchema = z
  .object({
    name: z.string().trim().min(3).max(160).optional(),
    factorValue: z
      .number()
      .finite()
      .positive()
      .max(MAX_SAFE_EMISSION_FACTOR)
      .optional(),
    source: z.string().trim().min(3).max(200).optional(),
    version: z.string().trim().min(1).max(40).optional(),
    effectiveTo: IsoDateSchema.optional().nullable(),
    isActive: z.boolean().optional(),
  })
  .strict();

export const UpdateOrganizationSchema = z
  .object({
    name: z.string().trim().min(2).max(160).optional(),
    plantLocation: z.string().trim().min(2).max(160).optional(),
    state: z.string().trim().min(2).max(80).optional(),
    sector: z.string().trim().min(2).max(160).optional(),
    annualRevenueCr: z.number().finite().positive().max(1_000_000).optional(),
    productionTonnesPerMonth: z
      .number()
      .finite()
      .positive()
      .max(10_000_000)
      .optional(),
    employees: z.number().int().min(1).max(1_000_000).optional(),
    gridRegion: z.string().trim().min(2).max(120).optional(),
    baselineAnnualTco2e: z
      .number()
      .finite()
      .positive()
      .max(100_000_000)
      .optional(),
  })
  .strict();

export const UpdateSettingsSchema = z
  .object({
    alertThresholdPct: z.number().int().min(1).max(50).optional(),
    intensityTargetPerTonne: z.number().finite().min(0.01).max(1000).optional(),
    defaultUnitSystem: z.enum(["metric-tonnes", "kilograms"]).optional(),
    notifyWeeklyDigest: z.boolean().optional(),
    notifySpikeAlerts: z.boolean().optional(),
  })
  .strict();

export const CreateInitiativeSchema = z
  .object({
    title: z.string().trim().min(3).max(160),
    category: CategoryEnum,
    targetScope: ScopeEnum,
    status: InitiativeStatusEnum.default("Planned"),
    adoptionPct: z.number().int().min(0).max(100).default(50),
    maxAnnualAbatementTco2e: z
      .number()
      .finite()
      .positive()
      .max(10_000_000),
    owner: z.string().trim().min(2).max(120),
    timeline: z.string().trim().min(2).max(80).default("Q4 FY26 – Q2 FY27"),
    description: z.string().trim().min(3).max(500),
  })
  .strict();

export const UpdateInitiativeSchema = z
  .object({
    title: z.string().trim().min(3).max(160).optional(),
    status: InitiativeStatusEnum.optional(),
    adoptionPct: z.number().int().min(0).max(100).optional(),
    maxAnnualAbatementTco2e: z
      .number()
      .finite()
      .positive()
      .max(10_000_000)
      .optional(),
    owner: z.string().trim().min(2).max(120).optional(),
    timeline: z.string().trim().min(2).max(80).optional(),
    description: z.string().trim().min(3).max(500).optional(),
  })
  .strict();

export const UpdateScenarioSchema = z
  .object({
    electricityReductionPct: z.number().int().min(0).max(100).optional(),
    dieselReductionPct: z.number().int().min(0).max(100).optional(),
    travelReductionPct: z.number().int().min(0).max(100).optional(),
    wasteReductionPct: z.number().int().min(0).max(100).optional(),
    renewableElectricityPct: z.number().int().min(0).max(100).optional(),
  })
  .strict();

export const CreateMemberSchema = z
  .object({
    email: z.string().trim().email().max(160),
    name: z.string().trim().min(2).max(120),
    password: z.string().min(8).max(128).optional(),
    role: MembershipRoleEnum,
  })
  .strict();

export const UpdateMemberRoleSchema = z
  .object({
    role: MembershipRoleEnum,
  })
  .strict();

export const PaginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(500).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(25),
});

export const ReportQuerySchema = z.object({
  periodId: ReportingPeriodIdEnum.default("FY26_27_YTD"),
  format: z.enum(["json", "csv"]).default("json"),
  scope: z.enum(["All", "Scope 1", "Scope 2", "Scope 3"]).default("All"),
  category: z
    .enum([
      "All",
      "Electricity",
      "Diesel",
      "Natural Gas & Fuels",
      "Business Travel",
      "Freight & Logistics",
      "Waste Generation",
      "Purchased Materials",
    ])
    .default("All"),
  verificationStatus: z
    .enum(["All", "Unverified", "Under review", "Verified", "Rejected"])
    .default("All"),
  q: z.string().trim().max(120).default(""),
});

export const MarkNotificationsReadSchema = z
  .object({
    id: IdSchema.optional(),
    all: z.boolean().optional(),
  })
  .strict()
  .refine(
    (data) => data.all === true || Boolean(data.id),
    "Provide a notification id or set all to true."
  );
