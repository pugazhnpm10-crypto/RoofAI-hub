import { z } from "zod";

export const jobFormSchema = z.object({
  // Property Information
  property_address: z
    .string()
    .min(5, "Address must be at least 5 characters")
    .max(500, "Address must be under 500 characters"),
  property_type: z.enum([
    "residential",
    "commercial",
    "industrial",
  ]),
  lot_size_sqft: z
    .union([z.coerce.number().int().positive().max(10_000_000), z.literal("")])
    .optional(),

  // Customer Information
  client_name: z.string().max(255).optional().or(z.literal("")),
  customer_email: z
    .string()
    .email("Invalid email address")
    .optional()
    .or(z.literal("")),
  customer_phone: z
    .string()
    .regex(/^\+?[0-9\s\-()]{7,20}$/, "Invalid phone number")
    .optional()
    .or(z.literal("")),

  // Roof Information
  roof_type: z.enum([
    "shingle",
    "tile",
    "metal",
    "flat",
    "slate",
    "other",
  ]),
  roof_age_years: z
    .union([z.coerce.number().int().min(0).max(150), z.literal("")])
    .optional(),
  stories: z
    .union([z.coerce.number().int().min(1).max(50), z.literal("")])
    .optional(),
  difficulty: z.enum(["standard", "complex", "difficult"]),

  // Sales Rep / Priority / Status
  sales_rep_id: z
    .union([z.coerce.number().int().positive(), z.literal("")])
    .optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  job_status: z.enum(["new", "scheduled", "in_progress", "completed", "cancelled"]),

  notes: z.string().max(5000).optional().or(z.literal("")),
  tags: z.string().max(500).optional().or(z.literal("")),
});

export type JobFormValues = z.infer<typeof jobFormSchema>;