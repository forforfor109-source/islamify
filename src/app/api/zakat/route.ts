import { NextRequest, NextResponse } from "next/server";

const API_KEY = process.env.NEXT_PUBLIC_PRAYER_API_KEY || "pk_live_DfzpKjgqXGvjvThGwGscKlQszMZJpSqK";
const BASE_URL = "https://islamicapi.com/api/v1";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const standard = searchParams.get("standard") || "classical";
    const currency = searchParams.get("currency") || "usd";
    const unit = searchParams.get("unit") || "g";

    const response = await fetch(
      `${BASE_URL}/zakat-nisab/?standard=${standard}&currency=${currency}&unit=${unit}&api_key=${API_KEY}`,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Zakat API error:", errorText);
      return NextResponse.json(
        { code: response.status, status: "error", message: "Failed to fetch zakat nisab", details: errorText },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Zakat API error:", error);
    return NextResponse.json(
      { code: 500, status: "error", message: "Failed to fetch zakat nisab" },
      { status: 500 }
    );
  }
}
