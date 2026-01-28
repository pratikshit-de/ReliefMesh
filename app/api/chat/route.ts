import { NextResponse } from 'next/server';
import Groq from 'groq-sdk';

// Initialize Groq client
// In a real production app, use process.env.GROQ_API_KEY
// For this specific requested implementation, we use the provided key
const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

export async function POST(req: Request) {
    try {
        const { question, context } = await req.json();

        if (!question) {
            return NextResponse.json({ error: "Question is required" }, { status: 400 });
        }

        const completion = await groq.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: `You are a Crisis Response bot. Answer based ONLY on this data:\n${context}`
                },
                {
                    role: "user",
                    content: question
                }
            ],
            model: "llama-3.3-70b-versatile", // Using a reliable, high-performance model on Groq
        });

        return NextResponse.json({
            response: completion.choices[0]?.message?.content || "No response generated."
        });

    } catch (error: any) {
        console.error("Groq API Error Details:", error);
        return NextResponse.json({ error: error.message || "An error occurred with the Groq API" }, { status: 500 });
    }
}
