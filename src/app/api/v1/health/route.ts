import { apiError, apiSuccess } from "@/lib/api-response";

export async function GET() {
  try {
    return apiSuccess(
      {
        service: "bawaalrank",
        status: "healthy",
        authMode: "no-auth-anonymous",
        timestamp: new Date().toISOString(),
      },
      "BawaalRank API is running"
    );
  } catch (err) {
    return apiError(err);
  }
}
