import "server-only";
import { z } from "zod";

// bcrypt only uses the first 72 bytes; reject longer passwords instead of truncating.
export const currentPasswordSchema = z.string().min(1).max(72).refine(
  (value) => Buffer.byteLength(value, "utf8") <= 72,
  "Пароль має містити не більше 72 байтів.",
);

export const newPasswordSchema = z.string()
  .min(12, "Пароль має містити щонайменше 12 символів.")
  .max(72, "Пароль має містити не більше 72 байтів.")
  .refine(
    (value) => Buffer.byteLength(value, "utf8") <= 72,
    "Пароль має містити не більше 72 байтів.",
  );
