import { z } from "zod";

export type FieldErrors<T extends string = string> = Partial<Record<T, string>>;

export function extractZodErrors<T extends z.ZodTypeAny>(
  schema: T,
  data: unknown
): { success: boolean; data: z.infer<T>; firstError: string; fieldErrors: Record<string, string> } {
  const result = schema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data, firstError: "", fieldErrors: {} };
  }

  const fieldErrors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = String(issue.path[0] || "form");
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }

  return {
    success: false,
    data: data as z.infer<T>,
    firstError: result.error.issues[0]?.message || "Please check your inputs.",
    fieldErrors,
  };
}

export const signInSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const signUpSchema = z.object({
  name: z.string().trim().min(2, "Full name must be at least 2 characters."),
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  role: z.enum(["Tenant", "Owner"]),
});

export const ownerLeadSchema = z.object({
  ownerName: z.string().trim().min(2, "Owner name is required (min 2 chars)."),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: z.string().trim().min(6, "Please enter a valid phone number."),
  propertyType: z.string().trim().min(1, "Property type is required."),
  location: z.string().trim().min(2, "City or street address is required."),
  unitsCount: z.coerce.number().int().min(1, "Must have at least 1 unit."),
  monthlyRental: z.union([z.literal(""), z.coerce.number().nonnegative("Rent cannot be negative.")]).optional(),
  askingPrice: z.union([z.literal(""), z.coerce.number().nonnegative("Price cannot be negative.")]).optional(),
  notes: z.string().trim().max(2000, "Notes must be under 2000 characters.").optional(),
});

export const bookingFormSchema = z.object({
  userName: z.string().trim().min(2, "Full name must be at least 2 characters."),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: z.string().trim().min(6, "Please enter a valid phone number."),
  bookingDate: z.string().trim().min(1, "Please select an appointment date."),
  additionalNotes: z.string().trim().max(2000, "Notes must be under 2000 characters.").optional(),
});

export const propertyFormSchema = z.object({
  title: z.string().trim().min(3, "Property title must be at least 3 characters."),
  location: z.string().trim().min(2, "Location in Germany is required."),
  propertyType: z.string().trim().min(1, "Select a property type."),
  rentType: z.string().trim().min(1, "Select a rental term."),
  monthlyRent: z.coerce.number().positive("Monthly rent must be greater than €0."),
  propertySize: z.coerce.number().positive("Property size must be greater than 0 sqm."),
  bedroom: z.coerce.number().int().min(1, "At least 1 bedroom is required."),
  bathroom: z.coerce.number().int().min(1, "At least 1 bathroom is required."),
  extraFeatures: z.string().trim().optional(),
  description: z.string().trim().min(10, "Description must be at least 10 characters."),
});

export const profileFormSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters."),
  phone: z.string().trim().optional(),
  address: z.string().trim().optional(),
  bio: z.string().trim().max(1000, "Bio must be under 1000 characters.").optional(),
});

export const reviewFormSchema = z.object({
  propertyId: z.string().trim().min(1, "Property is required."),
  rating: z.coerce.number().int().min(1, "Minimum rating is 1 star.").max(5, "Maximum rating is 5 stars."),
  reviewText: z.string().trim().min(5, "Please write at least 5 characters for your review."),
});
