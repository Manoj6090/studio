'use server';

/**
 * @fileOverview Generates a concise and engaging AI-generated summary of the current weather conditions and forecast.
 *
 * - generateWeatherSummary - A function that generates the weather summary.
 * - GenerateWeatherSummaryInput - The input type for the generateWeatherSummary function.
 * - GenerateWeatherSummaryOutput - The return type for the generateWeatherSummary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const WeatherConditionsSchema = z.object({
  temperature: z.number().describe('The current temperature in Celsius.'),
  condition: z.string().describe('The current weather condition (e.g., sunny, cloudy, rainy).'),
  feelsLike: z.number().describe('The current "feels like" temperature in Celsius.'),
  windSpeed: z.number().describe('The current wind speed in km/h.'),
  humidity: z.number().describe('The current humidity percentage.'),
  rainChance: z.number().describe('The chance of rain as a percentage.'),
});

const ForecastSchema = z.object({
  day: z.string().describe('The day of the week.'),
  minTemperature: z.number().describe('The minimum temperature in Celsius for the day.'),
  maxTemperature: z.number().describe('The maximum temperature in Celsius for the day.'),
  condition: z.string().describe('The weather condition for the day (e.g., sunny, cloudy, rainy).'),
});

const GenerateWeatherSummaryInputSchema = z.object({
  currentConditions: WeatherConditionsSchema.describe('The current weather conditions.'),
  forecast: z.array(ForecastSchema).describe('The weather forecast for the next 7 days.'),
  location: z.string().describe('The location for which the weather summary is being generated (e.g., city name).'),
});
export type GenerateWeatherSummaryInput = z.infer<typeof GenerateWeatherSummaryInputSchema>;

const GenerateWeatherSummaryOutputSchema = z.object({
  summary: z.string().describe('A concise, engaging, factually accurate, and well-written AI-generated summary of the current weather conditions and forecast, with correct spelling and grammar.'),
  umbrellaEmojiNeeded: z.boolean().describe('If an umbrella emoji is warranted in the weather summary based on rain chance and current conditions.'),
});
export type GenerateWeatherSummaryOutput = z.infer<typeof GenerateWeatherSummaryOutputSchema>;

export async function generateWeatherSummary(input: GenerateWeatherSummaryInput): Promise<GenerateWeatherSummaryOutput> {
  return generateWeatherSummaryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateWeatherSummaryPrompt',
  input: {schema: GenerateWeatherSummaryInputSchema},
  output: {schema: GenerateWeatherSummaryOutputSchema},
  prompt: `You are a helpful and meticulous weather assistant. You generate concise, engaging, and factually accurate weather summaries for users.

  Current Conditions for {{location}}:
  Temperature: {{currentConditions.temperature}}°C
  Condition: {{currentConditions.condition}}
  Feels Like: {{currentConditions.feelsLike}}°C
  Wind Speed: {{currentConditions.windSpeed}} km/h
  Humidity: {{currentConditions.humidity}}%
  Chance of Rain: {{currentConditions.rainChance}}%

  7-Day Forecast:
  {{#each forecast}}
  {{day}}: Min {{minTemperature}}°C, Max {{maxTemperature}}°C, {{condition}}
  {{/each}}

  Based on this information, generate a short, engaging, helpful, and **factually accurate** weather summary for the user. **Please ensure the summary is well-written, with correct spelling and grammar.** 
  
  Also, carefully determine if an umbrella emoji is warranted based on the chance of rain and current conditions (e.g., if it's currently raining or has a high chance of rain soon). Set \`umbrellaEmojiNeeded\` to true if so.`,
});

const generateWeatherSummaryFlow = ai.defineFlow(
  {
    name: 'generateWeatherSummaryFlow',
    inputSchema: GenerateWeatherSummaryInputSchema,
    outputSchema: GenerateWeatherSummaryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
