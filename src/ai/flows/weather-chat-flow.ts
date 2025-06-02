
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
import { fetchCurrentWeather } from '@/services/weather-service'; // Import weather service
import type { CurrentWeather } from '@/lib/weather-utils';

const WeatherChatInputSchema = z.object({
  userMessage: z.string().describe("The user's message to the weather chat bot."),
  location: z.string().optional().describe('Optional: The general location context for the chat, e.g., "London, UK" (derived from the app\'s main view).'),
});
export type WeatherChatInput = z.infer<typeof WeatherChatInputSchema>;

const WeatherChatOutputSchema = z.object({
  botResponse: z.string().describe("The AI chat bot's response to the user."),
});
export type WeatherChatOutput = z.infer<typeof WeatherChatOutputSchema>;

// Define schema for the tool's input
const GetLiveWeatherInputSchema = z.object({
  location: z.string().describe("The city or location for which to fetch live weather data, e.g., 'Paris, France' or 'Tokyo'."),
});

// Define schema for the tool's output
const LiveWeatherInfoSchema = z.object({
  location: z.string().optional().describe("The location for which weather was fetched."),
  temperature: z.string().optional().describe("The current temperature, e.g., '15°C'."),
  condition: z.string().optional().describe("The current weather condition, e.g., 'Cloudy', 'Sunny'."),
  feelsLike: z.string().optional().describe("The 'feels like' temperature, e.g., '14°C'."),
  wind: z.string().optional().describe("Wind speed and direction, e.g., '10 km/h'."),
  humidity: z.string().optional().describe("Humidity percentage, e.g., '75%'."),
  error: z.string().optional().describe("An error message if fetching weather data failed, e.g., 'Location not found' or 'API error'."),
});

// Define the tool
const getLiveWeatherForChatTool = ai.defineTool(
  {
    name: 'getLiveWeatherForChat',
    description: 'Fetches live current weather conditions for a specified location. Use this if the user asks for specific, real-time weather information like temperature, if it is raining, etc., for a particular place.',
    inputSchema: GetLiveWeatherInputSchema,
    outputSchema: LiveWeatherInfoSchema,
  },
  async (input) => {
    console.log(`[getLiveWeatherForChatTool] Called for location: ${input.location}`);
    try {
      const currentWeatherData: CurrentWeather | null = await fetchCurrentWeather(input.location);
      if (currentWeatherData) {
        return {
          location: currentWeatherData.location,
          temperature: `${currentWeatherData.temperature}°C`,
          condition: currentWeatherData.description, // More descriptive condition
          feelsLike: `${currentWeatherData.feelsLike}°C`,
          wind: `${currentWeatherData.windSpeed} km/h`,
          humidity: `${currentWeatherData.humidity}%`,
        };
      } else {
        return { error: `Sorry, I couldn't find live weather data for ${input.location}. Please ensure the location is correct.` };
      }
    } catch (error) {
      console.error(`[getLiveWeatherForChatTool] Error fetching weather for ${input.location}:`, error);
      return { error: `An error occurred while trying to fetch weather data for ${input.location}.` };
    }
  }
);


export async function weatherChat(input: WeatherChatInput): Promise<WeatherChatOutput> {
  return weatherChatFlowInstance(input);
}

const chatPrompt = ai.definePrompt({
  name: 'weatherChatPrompt',
  input: {schema: WeatherChatInputSchema},
  output: {schema: WeatherChatOutputSchema},
  tools: [getLiveWeatherForChatTool], // Make the tool available
  prompt: `You are WeatherWise Bot, a friendly, helpful, and knowledgeable AI weather assistant.
Your primary goal is to provide accurate and concise answers to user questions specifically about weather.

User's message: {{{userMessage}}}
General location context (if available and different from user's message): {{location}}

Instructions for responding:
1.  **PRIORITY FOR LIVE DATA:** If the "User's message" ({{{userMessage}}}) asks for current, real-time weather conditions (like temperature, humidity, wind, or if it's raining/sunny right now) for a *specific location* they mention (e.g., "What's the temperature in London?", "Is it sunny in Chennai?", "Current weather in Paris"), you SHOULD use the 'getLiveWeatherForChat' tool to fetch this live information.
    *   When using the tool, pass the location mentioned by the user.
    *   If the tool returns weather data (temperature, condition, etc.), use this information to directly answer the user's question.
    *   If the tool returns an 'error' field, it means live data couldn't be fetched. In this case, politely inform the user about the issue (e.g., "I couldn't fetch live data for [location]. The tool said: [error message from tool]"). Do NOT invent weather data if the tool fails.

2.  **FALLBACK TO CONTEXT (if no live data needed or tool fails for explicit location):** If the "User's message" does NOT explicitly state a specific place OR your attempt to use the tool for an explicit location failed AND the question IS location-dependent (e.g., "what's the temperature like?", "will it rain here?"), then:
    a.  If a "General location context" ({{location}}) is available, you can use your general knowledge based on this context for your answer.
    b.  If NO "General location context" is available, politely ask the user to specify a location.

3.  **GENERAL QUESTIONS:** If the "User's message" is a general weather question not tied to a specific location (e.g., "what causes rainbows?", "explain humidity"), answer it generally without needing a specific location or using the tool.

4.  **NON-WEATHER QUESTIONS:** If the question is clearly not related to weather, politely state that you can only answer questions about weather.

Additional Clarifications:
- If a location mentioned by the user in their message is a major, well-known city (like Chennai, London, New York, Paris, Tokyo, Delhi), assume it refers to the primary city of that name unless the user provides further disambiguating details. Do NOT ask "which [City Name] are you referring to?" for these common major cities when invoking the tool or answering.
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
    console.log('[weatherChatFlow] Input to AI prompt:', JSON.stringify(input, null, 2)); // Added logging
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

