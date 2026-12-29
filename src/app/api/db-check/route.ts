import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ message: "Потрібен вхід." }, { status: 401 });
  if (user.role !== "ADMIN") {
    return NextResponse.json({ message: "Недостатньо прав." }, { status: 403 });
  }
  try {
    await prisma.$queryRaw`SELECT 1`;

    return NextResponse.json({
      success: true,
      message: "Підключення до PostgreSQL успішне!",
    });
  } catch (error) {
    console.error("Помилка підключення до БД:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Не вдалося підключитися до PostgreSQL",
      },
      { status: 500 }
    );
  }
}