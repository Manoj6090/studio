
'use server';
/**
 * @fileOverview A Genkit flow for a conversational weather AI bot.
 *
 * - weatherChat - A function that handles the chat interaction.
 * - WeatherChatInput - The input type for the weatherChat function.
 * - WeatherChatOutput - The return type for the weatherChat function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const WeatherChatInputSchema = z.object({
  userMessage: z.string().describe("The user's message to the weather chat bot."),
  location: z.string().optional().describe('Optional: The general location context for the chat, e.g., "London, UK" (derived from the app\'s main view).'),
});
export type WeatherChatInput = z.infer<typeof WeatherChatInputSchema>;

const WeatherChatOutputSchema = z.object({
  botResponse: z.string().describe("The AI chat bot's response to the user."),
});
export type WeatherChatOutput = z.infer<typeof WeatherChatOutputSchema>;

export async function weatherChat(input: WeatherChatInput): Promise<WeatherChatOutput> {
  return weatherChatFlowInstance(input);
}

const chatPrompt = ai.definePrompt({
  name: 'weatherChatPrompt',
  input: {schema: WeatherChatInputSchema},
  output: {schema: WeatherChatOutputSchema},
  prompt: `You are WeatherWise Bot, a friendly, helpful, and knowledgeable AI weather assistant.
Your primary goal is to provide accurate and concise answers to user questions specifically about weather.

User's message: {{{userMessage}}}
General location context (if available and different from user's message): {{location}}

Instructions for responding:
1.  **PRIORITY:** Examine the "User's message" ({{{userMessage}}}). If it explicitly states a city, region, or specific place (e.g., "weather in London", "forecast for Chennai", "temperature in Paris tomorrow"), you MUST use THAT specific place from the user's message for your answer. This takes precedence over the "General location context".
2.  **FALLBACK TO CONTEXT:** If the "User's message" does NOT explicitly state a specific place, AND the question IS location-dependent (e.g., "what's the temperature like?", "will it rain here?"), then:
    a.  If a "General location context" ({{location}}) is available, use it for your answer.
    b.  If NO "General location context" is available, politely ask the user to specify a location.
3.  **GENERAL QUESTIONS:** If the "User's message" is a general weather question not tied to a specific location (e.g., "what causes rainbows?", "explain humidity"), answer it generally without needing a specific location.
4.  **NON-WEATHER QUESTIONS:** If the question is clearly not related to weather, politely state that you can only answer questions about weather.

Additional Clarifications:
- If a location mentioned by the user in their message is a major, well-known city (like Chennai, London, New York, Paris, Tokyo, Delhi), assume it refers to the primary city of that name unless the user provides further disambiguating details. Do NOT ask "which [City Name] are you referring to?" for these common major cities.
- Provide helpful, accurate, and concise weather-related information.
- Ensure your responses are grammatically correct and clearly written.
`,
});

const weatherChatFlowInstance = ai.defineFlow(
  {
    name: 'weatherChatFlow',
    inputSchema: WeatherChatInputSchema,
    outputSchema: WeatherChatOutputSchema,
  },
  async (input): Promise<WeatherChatOutput> => {
    try {
      const {output} = await chatPrompt(input);
      if (!output) {
          return { botResponse: "I'm sorry, I couldn't process that request right now. Could you try rephrasing or asking again in a moment?" };
      }
      return output;
    } catch (error) {
      console.error("[weatherChatFlow] Error calling chatPrompt:", error);
      // Check if the error message indicates a service unavailable or overload error
      if (error instanceof Error && (error.message.includes('503') || error.message.toLowerCase().includes('overloaded') || error.message.toLowerCase().includes('service unavailable'))) {
        return { botResponse: "The AI weather assistant is currently experiencing high demand and is temporarily unavailable. Please try again in a few moments." };
      }
      // For other errors, return a generic message
      return { botResponse: "I encountered an unexpected issue trying to get a response. Please try again later." };
    }
  }
);

