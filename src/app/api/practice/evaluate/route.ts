import { NextResponse } from "next/server";
import { chat } from "@/lib/ai/client";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const audio = formData.get("audio") as Blob | null;
    const targetText = formData.get("targetText") as string;
    const transcript = formData.get("transcript") as string;
    const type = (formData.get("type") as string) || "pronunciation";

    let userTranscript = transcript || "";

    // If audio provided but no transcript, STT is needed
    if (audio && audio.size > 0 && !userTranscript) {
      return NextResponse.json({
        transcript: "",
        score: 0,
        feedback: "语音识别需要 Chrome 浏览器（内置免费语音识别），或用文字输入作为替代。请在 Chrome 中打开此页面，或使用下方的文字输入框。",
      });
    }

    if (!userTranscript || userTranscript.trim().length === 0) {
      return NextResponse.json({
        transcript: "",
        score: 0,
        feedback: "No speech detected. Please try again and speak clearly.",
      });
    }

    const prompt = `You are an English pronunciation evaluator. Analyze the user's speech.
Target text: "${targetText}"
User's transcript: "${userTranscript}"
Type: ${type}

Return valid JSON only:
{
  "score": <0-100 number>,
  "feedback": "<2-3 sentence encouraging feedback in Chinese with specific tips>",
  "accuracy": <0-100 how close the transcript matches target>,
  "fluency": <0-100 natural flow estimate>,
  "corrections": ["<word1 correction>", "<word2 correction>"]
}

If type is "pronunciation", focus on word accuracy and phonemes.
If type is "response", focus on content quality, grammar, and relevance.
Be generous but honest. Write feedback in Chinese.`;

    const content = await chat(
      [{ role: "user", content: prompt }],
      { maxTokens: 1024, temperature: 0.7, json: true }
    );

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    const evaluation = jsonMatch ? JSON.parse(jsonMatch[0]) : { score: 0, feedback: "Evaluation failed" };

    return NextResponse.json({
      transcript: userTranscript,
      ...evaluation,
    });
  } catch (err) {
    console.error("Evaluate error:", err);
    return NextResponse.json(
      { error: "Evaluation failed", transcript: "", score: 0, feedback: "Server error, please try again." },
      { status: 500 }
    );
  }
}
