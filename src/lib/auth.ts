import "server-only";

import { connection } from "next/server";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  newSessionToken,
  sessionTokenHash,
  SESSION_COOKIE,
  SESSION_LIFETIME_SECONDS,
} from "@/lib/session-token";

const userSelect = { id: true, name: true, email: true, role: true } as const;

// Only the hash of the randomly generated token is persisted in PostgreSQL.
export async function createSession(userId: string, verifiedPasswordHash: string, verifiedEmail: string) {
  const cookieStore = await cookies();
  const oldHash = sessionTokenHash(cookieStore.get(SESSION_COOKIE)?.value);
  const token = newSessionToken();
  const expiresAt = new Date(Date.now() + SESSION_LIFETIME_SECONDS * 1000);

  const created = await prisma.$transaction(async (tx) => {
    // Lock the user while issuing a session, so a concurrent password change
    // cannot leave a valid session issued using the old password.
    const users = await tx.$queryRaw<{ id: string }[]>`
      SELECT "id" FROM "User"
      WHERE "id" = ${userId} AND "passwordHash" = ${verifiedPasswordHash}
        AND "email" = ${verifiedEmail}
      FOR UPDATE
    `;
    if (!users.length) return false;

    await tx.session.deleteMany({
      where: {
        OR: [
          { expiresAt: { lte: new Date() } },
          ...(oldHash ? [{ tokenHash: oldHash }] : []),
        ],
      },
    });
    await tx.session.create({
      data: { tokenHash: sessionTokenHash(token)!, userId, expiresAt },
    });
    return true;
  });
  if (!created) return false;

  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
    maxAge: SESSION_LIFETIME_SECONDS,
  });
  return true;
}

// Request-scoped memoization only; no cross-request session caching.
export const getCurrentUser = cache(async () => {
  await connection();
  const tokenHash = sessionTokenHash(
    (await cookies()).get(SESSION_COOKIE)?.value,
  );

  if (!tokenHash) return null;

  const session = await prisma.session.findUnique({
    where: { tokenHash },
    select: {
      expiresAt: true,
      user: { select: userSelect },
    },
  });

  if (!session || session.expiresAt <= new Date()) return null;

  return session.user;
});

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function destroySession() {
  const cookieStore = await cookies();
  const tokenHash = sessionTokenHash(cookieStore.get(SESSION_COOKIE)?.value);

  if (tokenHash) {
    await prisma.session.deleteMany({ where: { tokenHash } });
  }

  cookieStore.delete(SESSION_COOKIE);
}
