import "server-only";

import { prisma } from "@/lib/prisma";
import { digest } from "@/lib/session-token";

const MAX_ATTEMPTS = 10;
const WINDOW_MS = 15 * 60 * 1000;

function attemptKey(email: string) {
  return digest("taskflow-login:" + email);
}

// Atomic update in PostgreSQL, shared by all running app instances.
export async function takeLoginAttempt(email: string) {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + WINDOW_MS);
  const key = attemptKey(email);

  await prisma.loginAttempt.deleteMany({ where: { expiresAt: { lte: now } } });

  const [row] = await prisma.$queryRaw<{ attempts: number }[]>`
    INSERT INTO "LoginAttempt" ("key", "attempts", "expiresAt")
    VALUES (${key}, 1, ${expiresAt})
    ON CONFLICT ("key") DO UPDATE
    SET "attempts" = CASE
      WHEN "LoginAttempt"."expiresAt" <= ${now} THEN 1
      ELSE LEAST("LoginAttempt"."attempts" + 1, ${MAX_ATTEMPTS + 1})
    END,
    "expiresAt" = CASE
      WHEN "LoginAttempt"."expiresAt" <= ${now} THEN ${expiresAt}
      ELSE "LoginAttempt"."expiresAt"
    END
    RETURNING "attempts"
  `;

  return !!row && row.attempts <= MAX_ATTEMPTS;
}

export async function resetLoginAttempts(email: string) {
  await prisma.loginAttempt.deleteMany({ where: { key: attemptKey(email) } });
}
