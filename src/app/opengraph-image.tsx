import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#FFFFFF",
          padding: "64px",
          borderBottom: "16px solid #EA580C",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "16px",
              backgroundColor: "#FFF7ED",
              border: "2px solid #FFEDD5",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#EA580C",
              fontSize: "28px",
              fontWeight: 700,
            }}
          >
            LC
          </div>
          <div style={{ display: "flex", fontSize: "36px", fontWeight: 700, color: "#111827" }}>
            Lapy<span style={{ color: "#EA580C" }}>Care</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "56px",
              fontWeight: 700,
              lineHeight: 1.15,
              color: "#111827",
              maxWidth: "960px",
            }}
          >
            Laptop repair with free pickup. Pay only on delivery.
          </div>
          <div style={{ fontSize: "28px", color: "#4B5563" }}>
            Written diagnosis report before repair &bull; Mumbai, Thane &amp; Navi Mumbai
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "24px",
            fontSize: "22px",
            fontWeight: 600,
            color: "#C2410C",
          }}
        >
          <span>10+ Years Experience</span>
          <span>&bull;</span>
          <span>No Advance Payment</span>
          <span>&bull;</span>
          <span>Warranty on Repairs</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
