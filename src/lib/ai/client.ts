import OpenAI from "openai";

export const ai = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY || "sk-xxx",
  baseURL: process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com/v1",
});

export const CHAT_MODEL = process.env.DEEPSEEK_MODEL || "deepseek-chat";

export async function chat(
  messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[],
  options?: { maxTokens?: number; temperature?: number; json?: boolean }
) {
  const res = await ai.chat.completions.create({
    model: CHAT_MODEL,
    messages,
    max_tokens: options?.maxTokens || 1024,
    temperature: options?.temperature ?? 0.7,
    response_format: options?.json ? { type: "json_object" } : undefined,
  });
  const content = res.choices[0]?.message?.content || "";
  const finishReason = res.choices[0]?.finish_reason;
  if (!content) {
    console.warn("[chat] Empty response. finish_reason:", finishReason, "usage:", res.usage);
  }
  return content;
}
