const env = require('./env');
const logger = require('../utils/logger');

/**
 * Lightweight Groq API client adapter using native Node.js fetch.
 * Provides a .messages.create() interface compatible with existing categorization
 * and recommendation service callers.
 */
class GroqClient {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.baseUrl = 'https://api.groq.com/openai/v1';

    this.messages = {
      create: async ({ model, max_tokens, system, messages = [] }) => {
        const groqModel = model || env.GROQ_MODEL || 'qwen/qwen3.6-27b';
        const formattedMessages = [];

        if (system) {
          formattedMessages.push({ role: 'system', content: system });
        }

        for (const msg of messages) {
          formattedMessages.push({
            role: msg.role,
            content: typeof msg.content === 'string' ? msg.content : JSON.stringify(msg.content)
          });
        }

        const payload = {
          model: groqModel,
          messages: formattedMessages,
          max_tokens: max_tokens || 1000
        };

        const response = await fetch(`${this.baseUrl}/chat/completions`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          const errorBody = await response.text();
          throw new Error(`Groq API returned HTTP ${response.status}: ${errorBody}`);
        }

        const data = await response.json();
        const text = data.choices?.[0]?.message?.content || '';

        // Return unified structure compatible with Anthropic and OpenAI readers
        return {
          content: [{ type: 'text', text }],
          choices: data.choices,
          text
        };
      }
    };
  }
}

let groqClient = null;

if (env.GROQ_API_KEY && env.GROQ_API_KEY !== 'your-anthropic-api-key-here') {
  groqClient = new GroqClient(env.GROQ_API_KEY);
  logger.info(`✅ Groq AI client initialized with model: ${env.GROQ_MODEL}`);
} else {
  logger.warn('⚠️ GROQ_API_KEY is not configured. Smart categorization and recommendations will operate in fallback mode.');
}

module.exports = {
  groq: groqClient,
  anthropic: groqClient, // Maintained for seamless drop-in compatibility
  model: env.GROQ_MODEL
};
