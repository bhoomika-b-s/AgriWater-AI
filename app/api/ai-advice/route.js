import { NextResponse } from "next/server";

export async function POST(request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    return NextResponse.json(
      { error: "Gemini is not configured yet. Add your API key to .env.local and restart the development server." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const question = String(body.question || "").trim();
    if (!question) return NextResponse.json({ error: "Please enter a question." }, { status: 400 });
    if (question.length > 1200) return NextResponse.json({ error: "Please keep your question under 1,200 characters." }, { status: 400 });

    const farm = body.farm || {};
    const estimate = body.estimate || {};
    const weather = body.weather || {};
    const model = process.env.GEMINI_MODEL || "gemini-3.6-flash";

    const input = `You are AgriWater AI, a careful irrigation information assistant for smallholder farmers.

IMPORTANT RULES:
- Use the farm details and calculated estimate below as context. Do not invent soil moisture readings or sensor measurements.
- The water figure is an educational estimate, not a guaranteed prescription. Encourage the farmer to check actual soil moisture and local agricultural guidance.
- Give practical, simple, concise advice. Avoid claiming certainty about crop health or yield.
- If the weather suggests rainfall, explain that the farmer should check whether enough rain actually reaches the root zone before skipping irrigation.
- Never recommend wasting water or overwatering.

FARM DETAILS:
${JSON.stringify(farm, null, 2)}

CALCULATED WATER ESTIMATE:
${JSON.stringify(estimate, null, 2)}

WEATHER DETAILS:
${JSON.stringify(weather, null, 2)}

FARMER QUESTION:
${question}

Respond in simple language. Use short paragraphs and, when useful, 2-4 clear action steps.`;

    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({ model, input, store: false }),
    });

    const result = await response.json();
    if (!response.ok) {
      const providerMessage = result?.error?.message || "Gemini could not process the request.";
      const friendlyMessage = response.status === 429
        ? "The free Gemini request limit may have been reached. Wait for the quota to reset, or check usage in Google AI Studio."
        : response.status === 403
          ? "This Google AI Studio project may not have free-tier access. Check the project and API key in Google AI Studio."
          : providerMessage;
      return NextResponse.json({ error: friendlyMessage }, { status: response.status });
    }

    const textParts = (result.steps || [])
      .filter((step) => step.type === "model_output")
      .flatMap((step) => step.content || [])
      .filter((part) => part.type === "text" && part.text)
      .map((part) => part.text);
    const reply = textParts.join("\n\n").trim() || result.output_text || "I could not create a response. Please try asking in a different way.";

    return NextResponse.json({ reply, model });
  } catch (error) {
    console.error("Gemini API error:", error);
    return NextResponse.json({ error: "Something went wrong while contacting Gemini. Please try again." }, { status: 500 });
  }
}
