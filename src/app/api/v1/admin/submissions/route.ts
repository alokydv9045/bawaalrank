import { NextRequest } from "next/server";
import { z } from "zod";
import { requireAdminAccess } from "@/lib/admin-guard";
import { apiError, apiSuccess, NotFoundError } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { enforceRateLimit } from "@/lib/rate-limit";
import { hashValue } from "@/lib/visitor-token";

const moderateSchema = z.object({
  submissionId: z.string().min(1),
  decision: z.enum(["APPROVED", "REJECTED"]),
});

export async function GET(req: NextRequest) {
  try {
    const rawIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "127.0.0.1";
    enforceRateLimit(`admin:${hashValue(rawIp)}`, 20, 60_000);
    requireAdminAccess(req);

    if (!process.env.DATABASE_URL) {
      return apiSuccess([], "Database not connected (preview mode)");
    }

    const recent = await prisma.submission.findMany({
      where: { status: { in: ["PENDING", "APPROVED"] } },
      orderBy: [{ status: "desc" }, { createdAt: "desc" }],
      take: 50,
    });

    return apiSuccess(recent, "Submissions fetched");
  } catch (err) {
    return apiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const rawIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "127.0.0.1";
    enforceRateLimit(`admin:${hashValue(rawIp)}`, 20, 60_000);
    requireAdminAccess(req);
    const body = await req.json();
    const { submissionId, decision } = moderateSchema.parse(body);

    if (!process.env.DATABASE_URL) {
      return apiSuccess({ id: submissionId, status: decision }, `Marked ${decision} (preview)`);
    }

    const updated = await prisma.$transaction(async (tx) => {
      const sub = await tx.submission.findUnique({ where: { id: submissionId } });
      if (!sub) throw new NotFoundError("Submission not found");

      const next = await tx.submission.update({
        where: { id: submissionId },
        data: { status: decision },
      });

      if (sub.termId) {
        await tx.term.update({
          where: { id: sub.termId },
          data: { status: decision },
        });
      }

      await tx.auditLog.create({
        data: {
          actorLabel: "edge-moderator",
          action: `SUBMISSION_${decision}`,
          targetType: "Submission",
          targetId: submissionId,
        },
      });

      return next;
    });

    return apiSuccess(updated, `Submission ${decision.toLowerCase()}`);
  } catch (err) {
    return apiError(err);
  }
}
