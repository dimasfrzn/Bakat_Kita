
import "server-only";

import { z } from "zod";

export const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(120, "Nama maksimal 120 karakter."),

  email: z
    .string()
    .trim()
    .email("Format email tidak valid.")
    .max(190, "Email maksimal 190 karakter.")
    .transform((value) => value.toLowerCase()),

  password: z
    .string()
    .min(12, "Password minimal 12 karakter.")
    .max(72, "Password maksimal 72 karakter.")
    .regex(/[a-z]/, "Password harus mengandung huruf kecil.")
    .regex(/[A-Z]/, "Password harus mengandung huruf besar.")
    .regex(/[0-9]/, "Password harus mengandung angka."),

  confirmPassword: z
    .string()
    .min(1, "Konfirmasi password wajib diisi."),

  acceptTerms: z.boolean().refine(
    (value) => value === true,
    "Syarat dan ketentuan wajib disetujui."
  ),

  acceptPrivacy: z.boolean().refine(
    (value) => value === true,
    "Kebijakan privasi wajib disetujui."
  ),
}).refine((value) => value.password === value.confirmPassword, {
  message: "Konfirmasi password belum sama.",
  path: ["confirmPassword"],
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Format email tidak valid.")
    .max(190, "Email maksimal 190 karakter.")
    .transform((value) => value.toLowerCase()),

  password: z
    .string()
    .min(1, "Password wajib diisi.")
    .max(72, "Password tidak valid."),
});
