import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  let apiKey = process.env.NEXT_PUBLIC_API_KEY;
  let provider = process.env.NEXT_PUBLIC_PROVIDER ?? "Anthropic";

  if (!apiKey) {
    return NextResponse.json(
      {
        error: "Missing environment variable",
        details: "NEXT_PUBLIC_API_KEY must be set",
      },
      { status: 500 }
    );
  }

  let response = NextResponse.json({
    apiKey,
    provider,
  });

  response.headers.set("Access-Control-Allow-Origin", "*");
  response.headers.set("Access-Control-Allow-Methods", "GET, OPTIONS");
  response.headers.set("Access-Control-Allow-Headers", "Content-Type");

  return response;
}

export async function OPTIONS(request: NextRequest) {
  let response = new NextResponse(null, { status: 204 });

  response.headers.set("Access-Control-Allow-Origin", "*");
  response.headers.set("Access-Control-Allow-Methods", "GET, OPTIONS");
  response.headers.set("Access-Control-Allow-Headers", "Content-Type");

  return response;
}
