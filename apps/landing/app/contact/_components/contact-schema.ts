import { z } from "zod";

// Converts Persian (۰-۹) and Arabic-Indic (٠-٩) digits to English digits
export const normalizeDigits = (value: string) =>
  value
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));

export const contactSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, "نام و نام خانوادگی را وارد کنید")
    .max(80, "نام وارد شده بیش از حد طولانی است"),
  mobile: z
    .string()
    .trim()
    .refine(
      (v) => /^09\d{9}$/.test(normalizeDigits(v)),
      "شماره موبایل معتبر نیست"
    ),
  message: z
    .string()
    .trim()
    .min(10, "متن پیام باید حداقل ۱۰ کاراکتر باشد")
    .max(1000, "متن پیام نباید بیشتر از ۱۰۰۰ کاراکتر باشد"),
});

export type ContactFormValues = z.infer<typeof contactSchema>;
