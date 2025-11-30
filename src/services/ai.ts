import dotenv from 'dotenv';
import OpenAI from 'openai';

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

console.log(process.env.OPENAI_API_KEY)

const personalityFromEnv = process.env.BRUNO_PERSONALITY;
if (!personalityFromEnv) {
  throw new Error('BRUNO_PERSONALITY environment variable is not set.');
}

const BRUNO_PERSONALITY = personalityFromEnv.replace(/\\n/g, '\n');

let messageHistory: Array<{ role: 'user' | 'assistant', content: string }> = [];

export function addToHistory(username: string, message: string) {
  messageHistory.push({ role: 'user', content: `${username}: ${message}` });
  if (messageHistory.length > 100) messageHistory.shift(); // dropa msg antig
}

export function addBrunoResponse(response: string) {
  messageHistory.push({ role: 'assistant', content: response });
  if (messageHistory.length > 100) messageHistory.shift();
}

export async function askBruno(userMessage: string, username: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4.1-mini',
      messages: [
        { role: 'system', content: BRUNO_PERSONALITY },
        ...messageHistory,
        { role: 'user', content: `${username}: ${userMessage}` }
      ],
      max_tokens: 250,
      temperature: 1.3,
      top_p: 0.95,
      frequency_penalty: 0.5,
      presence_penalty: 0.7,
    });

    const content = response.choices[0]?.message?.content || 'Entendi foi nada.';
    addBrunoResponse(content); // Adiciona resposta ao histórico (ta uma merda isso)
    return content;
  } catch (error) {
    console.error('Erro ao chamar OpenAI:', error);
    throw new Error('Erro ao processar resposta da IA');
  }
}
