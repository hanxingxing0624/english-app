const TOPICS = [
  "technology", "science", "culture", "history", "nature",
  "health", "travel", "food", "business", "psychology",
  "environment", "sports",
];

export function pickTopic(): string {
  return TOPICS[Math.floor(Math.random() * TOPICS.length)];
}

export const ARTICLE_PROMPT = `Write an engaging English article for an intermediate English learner (~500 words). Use clear English with moderate complexity.

TOPIC: {TOPIC}

Return your response in this exact format:

TITLE: <catchy descriptive title>
SUMMARY: <2-3 sentence summary of the article>
DIFFICULTY: intermediate
VOCAB: <word1>, <word2>, <word3>, <word4>, <word5>
CONTENT:
<p>First paragraph of the article...</p>
<p>Second paragraph...</p>
<p>More paragraphs...</p>
<div class="questions"><p>Q1: First comprehension question?</p><p>Q2: Second question?</p><p>Q3: Third question?</p></div>

Important: Wrap 3-5 vocabulary words in <strong>word</strong> tags. End with exactly 3 comprehension questions in a <div class="questions"> block.`;

