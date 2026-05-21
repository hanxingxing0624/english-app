import { NextResponse } from "next/server";

const PRONUNCIATION_PROMPTS = [
  "The weather is beautiful today",
  "I enjoy learning new languages",
  "Could you please repeat that?",
  "What time does the meeting start?",
  "I would like a cup of coffee please",
  "She lives in a small town near the mountains",
  "Technology changes our lives every day",
  "It's important to practice every day",
  "The restaurant is on the left side of the street",
  "I've been studying English for three years",
];

const RESPONSE_PROMPTS = [
  { question: "What do you like to do in your free time?", hint: "Talk about your hobbies" },
  { question: "Can you describe your hometown?", hint: "Talk about where you're from" },
  { question: "What's your favorite food and why?", hint: "Describe a dish you love" },
  { question: "Tell me about your last vacation.", hint: "Where did you go? What did you do?" },
  { question: "What kind of music do you enjoy listening to?", hint: "Share your music taste" },
  { question: "Do you prefer working alone or in a team?", hint: "Explain your preference" },
  { question: "What's a skill you'd like to learn?", hint: "Talk about something new you want to try" },
  { question: "How do you usually spend your weekends?", hint: "Describe your typical weekend" },
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") || "pronunciation";

  if (type === "response") {
    const p = RESPONSE_PROMPTS[Math.floor(Math.random() * RESPONSE_PROMPTS.length)];
    return NextResponse.json({ type: "response", prompt: p.question, hint: p.hint });
  }

  const text = PRONUNCIATION_PROMPTS[Math.floor(Math.random() * PRONUNCIATION_PROMPTS.length)];
  return NextResponse.json({ type: "pronunciation", prompt: text });
}
