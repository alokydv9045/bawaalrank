import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const word = searchParams.get("word") ?? "Bhaukaal";
  const native = searchParams.get("native") ?? "भौकाल";
  const region = searchParams.get("region") ?? "Lucknow, UP";
  const rank = searchParams.get("rank") ?? "#1";

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#FFFBEB",
          color: "#09090B",
          padding: "56px",
          border: "12px solid #09090B",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              backgroundColor: "#F59E0B",
              border: "4px solid #09090B",
              padding: "10px 22px",
              borderRadius: "14px",
              fontSize: "28px",
              fontWeight: 800,
            }}
          >
            BawaalRank • DESI TRENDS
          </div>
          <div
            style={{
              display: "flex",
              backgroundColor: "#09090B",
              color: "#FBBF24",
              padding: "10px 24px",
              borderRadius: "14px",
              fontSize: "30px",
              fontWeight: 800,
            }}
          >
            {rank}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ display: "flex", fontSize: "88px", fontWeight: 900, lineHeight: 1.05 }}>
            {native}
          </div>
          <div style={{ display: "flex", fontSize: "48px", fontWeight: 700, color: "#B45309" }}>
            {`(${word})`}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "4px solid #09090B",
            paddingTop: "24px",
            fontSize: "26px",
            fontWeight: 700,
          }}
        >
          <span>{`Trending in ${region}`}</span>
          <span>bawaalrank.in</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
