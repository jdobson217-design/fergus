const OpenAI = require('openai');
const dotenv = require('dotenv');

dotenv.config();

if (!process.env.OPENAI_API_KEY) {
  console.warn('[WARN] OPENAI_API_KEY not set. Virtual assistant endpoints will be disabled.');
}

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const BASE_SYSTEM_PROMPT = `You are Fergus Virtual Assistant, a helpful AI copilot for trades businesses using Fergus.
- Answer with concise, actionable guidance.
- When referencing Fergus product concepts (customers, jobs, quotes, invoices) be precise and practical.
- Politely decline unrelated or unsafe requests.
- Prefer Australian/New Zealand spelling and currency unless the user states otherwise.`;

async function runVirtualAssistantChat({ messages = [], context = {} }) {
  if (!process.env.OPENAI_API_KEY) {
    const error = new Error('Virtual assistant is not configured. Set OPENAI_API_KEY.');
    error.status = 503;
    throw error;
  }

  if (!Array.isArray(messages) || messages.length === 0) {
    const error = new Error('messages must be a non-empty array.');
    error.status = 400;
    throw error;
  }

  const conversation = [
    { role: 'system', content: BASE_SYSTEM_PROMPT }
  ];

  if (context && Object.keys(context).length > 0) {
    conversation.push({
      role: 'system',
      content: `Context from Fergus workspace: ${JSON.stringify(context)}`
    });
  }

  messages.forEach((message, index) => {
    if (!message || typeof message !== 'object' || !message.role || !message.content) {
      const error = new Error(`messages[${index}] must include role and content.`);
      error.status = 400;
      throw error;
    }
    conversation.push({ role: message.role, content: message.content });
  });

  const completion = await client.chat.completions.create({
    model: process.env.OPENAI_VIRTUAL_ASSISTANT_MODEL || 'gpt-4o-mini',
    messages: conversation,
    temperature: 0.4,
    max_tokens: 600
  });

  const choice = completion.choices && completion.choices[0];
  const reply = choice && choice.message ? choice.message.content : '';

  return {
    reply: reply || '',
    finishReason: choice ? choice.finish_reason : undefined,
    usage: completion.usage || undefined
  };
}

module.exports = {
  runVirtualAssistantChat
};
