import { NextRequest, NextResponse } from "next/server";

const API_KEY = process.env.NEXT_PUBLIC_PRAYER_API_KEY || "pk_live_DfzpKjgqXGvjvThGwGscKlQszMZJpSqK";
const BASE_URL = "https://islamicapi.com/api/v1";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const latitude = searchParams.get("lat") || searchParams.get("latitude");
    const longitude = searchParams.get("lon") || searchParams.get("longitude");
    const method = searchParams.get("method") || "3";
    const date = searchParams.get("date"); // Optional: YYYY-MM-DD or YYYY-MM for full month

    if (!latitude || !longitude) {
      return NextResponse.json(
        { code: 400, status: "error", message: "Latitude and longitude are required" },
        { status: 400 }
      );
    }

    // Build URL for fasting API
    let url = `${BASE_URL}/fasting/?lat=${latitude}&lon=${longitude}&api_key=${API_KEY}&method=${method}`;
    
    if (date) {
      url += `&date=${date}`;
    }

    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Fasting API error:", errorText);
      return NextResponse.json(
        { code: response.status, status: "error", message: "Failed to fetch fasting times", details: errorText },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Fasting times API error:", error);
    return NextResponse.json(
      { code: 500, status: "error", message: "Failed to fetch fasting times" },
      { status: 500 }
    );
  }
}
