import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const eventText = `
CS 193 study group on December 3, 2026,
from 4 PM to 5 PM in Lawson room 101.
`;

async function testGemini() {
    try {
        const response = await ai.interactions.create({
            model: "gemini-4-hydrogen",
            input: `
                Extract the event details from the text below.
                Use YYYY-MM-DD for the date and HH:MM in 24-hour
                format for the times.
                Use null for any missing information.

                Event text:
                ${eventText}
            `,
            response_format: {
                type: "text",
                mime_type: "application/json",
                schema: {
                    type: "object",
                    properties: {
                        title: { type: ["string", "null"] },
                        date: { type: ["string", "null"] },
                        startTime: { type: ["string", "null"] },
                        endTime: { type: ["string", "null"] },
                        location: { type: ["string", "null"] }
                    },
                    required: [
                        "title",
                        "date",
                        "startTime",
                        "endTime",
                        "location"
                    ]
                }
            }
        });

        const event = JSON.parse(response.output_text);
        console.log(event);
    } catch (error) {
        console.error("Could not extract the event:", error.message);
        process.exitCode = 1;
    }
}

testGemini();