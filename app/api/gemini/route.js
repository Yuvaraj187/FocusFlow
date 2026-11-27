import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Server-side Gemini call so the API key is never exposed to the browser.
export async function POST(req) {
    const { userId } = await auth();
    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        return NextResponse.json({ error: "GEMINI_API_KEY is not set" }, { status: 500 });
    }

    let prompt;
    try {
        ({ prompt } = await req.json());
    } catch {
        return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }
    if (typeof prompt !== "string" || !prompt.trim()) {
        return NextResponse.json({ error: "prompt is required" }, { status: 400 });
    }

    try {
        const model = new GoogleGenerativeAI(apiKey).getGenerativeModel({
            model: "gemini-3.5-flash-lite",
        });
        const result = await model.generateContent({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: {
                temperature: 1,
                topP: 0.95,
                topK: 40,
                maxOutputTokens: 8192,
                responseMimeType: "text/plain",
            },
        });
        return NextResponse.json({ text: result.response.text() });
    } catch (err) {
        console.error("Gemini error:", err);
        return NextResponse.json({ error: "Gemini request failed" }, { status: 500 });
    }
}