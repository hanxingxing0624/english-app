import { chat } from "@/lib/ai/client";

const DICT_API = "https://api.dictionaryapi.dev/api/v2/entries/en";

export interface DictResult {
  word: string;
  phonetic?: string;
  definition?: string;
  partOfSpeech?: string;
  translation: string;
  examples: string[];
}

const TRANSLATIONS: Record<string, string> = {
  hello: "你好", world: "世界", example: "例子", practice: "练习",
  conversation: "对话", vocabulary: "词汇", pronunciation: "发音",
  language: "语言", learn: "学习", speak: "说话", listen: "听",
  read: "阅读", write: "写", grammar: "语法", sentence: "句子",
  word: "单词", phrase: "短语", meaning: "意思", understand: "理解",
  communicate: "沟通",
};

async function translateViaAI(word: string): Promise<string> {
  try {
    const result = await chat(
      [
        { role: "system", content: "You are a translator. Translate the English word to Chinese. Reply with ONLY the Chinese translation, nothing else." },
        { role: "user", content: word },
      ],
      { maxTokens: 200, temperature: 0 }
    );
    return result.trim();
  } catch {
    return "";
  }
}

export async function lookupWord(word: string): Promise<DictResult | null> {
  const w = word.toLowerCase().trim();
  if (!w) return null;

  try {
    const res = await fetch(`${DICT_API}/${encodeURIComponent(w)}`);
    if (!res.ok) throw new Error("Dict API failed");
    const data = await res.json();
    const entry = data[0];
    if (!entry) throw new Error("No entry");

    const phonetic = entry.phonetic || entry.phonetics?.find((p: { text?: string }) => p.text)?.text || "";
    const meaning = entry.meanings?.[0];
    const partOfSpeech = meaning?.partOfSpeech || "";
    const definition = meaning?.definitions?.[0]?.definition || "";
    const examples: string[] = meaning?.definitions?.slice(0, 3).map((d: { example?: string }) => d.example).filter(Boolean) || [];

    const translation = TRANSLATIONS[w] || (await translateViaAI(w));
    return { word: w, phonetic, definition, partOfSpeech, translation, examples };
  } catch {
    const translation = TRANSLATIONS[w] || (await translateViaAI(w));
    if (!translation) return null;
    return { word: w, translation, examples: [] };
  }
}
