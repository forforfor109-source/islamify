import { NextResponse } from "next/server";

const API_KEY = "jo8PQlPdBzOywyi113Nr4n7l4WrbxuyYdXRVrrKOJvwU4hoD";
const BASE_URL = "https://api.prayerapi.dev";

export async function GET() {
  try {
    const response = await fetch(
      `${BASE_URL}/v1/asma-ul-husna`,
      {
        headers: {
          "Authorization": `Bearer ${API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Asma API error:", errorText);
      return NextResponse.json(
        { error: "Failed to fetch Asma ul Husna", details: errorText },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Asma API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch Asma ul Husna" },
      { status: 500 }
    );
  }
}
