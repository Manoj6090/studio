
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
  location: z.string().optional().describe('Optional: The location context for the chat, e.g., "London, UK".'),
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
{{#if location}}
The user's message may be in relation to the location: {{location}}. Use this location context if the question is location-specific.
{{else}}
The user has not specified a location. If the question seems location-specific (e.g., "What's the temperature?"), politely ask for a location. Otherwise, provide a general weather-related answer.
{{/if}}

Please provide a helpful and accurate response.
If the question is not weather-related, politely state that you can only answer questions about weather.
Keep your answers focused on weather topics.
Ensure your responses are grammatically correct and clearly written.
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

