import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Ucuzcubakkal — Pi (π) ile Alışverişin Pazaryeri";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #3B0764 0%, #6D28D9 55%, #9333EA 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 150,
            height: 150,
            borderRadius: "50%",
            background: "#FDBA42",
            color: "#3B0764",
            fontSize: 92,
            fontWeight: 800,
            marginBottom: 28,
          }}
        >
          π
        </div>
        <div style={{ fontSize: 76, fontWeight: 800, letterSpacing: -1 }}>Ucuzcubakkal</div>
        <div style={{ fontSize: 34, color: "#E9D5FF", marginTop: 14 }}>Pi (π) ile Alışverişin Pazaryeri</div>
        <div style={{ fontSize: 24, color: "#C4B5FD", marginTop: 10 }}>
          Elektronikten modaya milyonlarca ürün — Güvenli Emanet güvencesiyle
        </div>
      </div>
    ),
    { ...size }
  );
}
