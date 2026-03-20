// MOCK: replace with real OpenAI integration
// Requires: OPENAI_API_KEY in .env.local

export async function generatePersonaSummary(
  memories: { content: string; age: number; emotion?: string }[],
  targetAge: number
): Promise<string> {
  // MOCK: return a static persona summary
  return `You are a ${targetAge}-year-old reflecting on life. Based on ${memories.length} memories, you speak with warmth and authenticity about your experiences at this age.`;
}

export async function chatWithPersona(
  personaSummary: string,
  messages: { role: "user" | "assistant"; content: string }[]
): Promise<string> {
  // MOCK: return a placeholder response
  const lastMessage = messages[messages.length - 1];
  return `[Mock response] I hear you asking: "${lastMessage?.content}". As someone at this stage of life, I'd say this is something I think about often.`;
}
