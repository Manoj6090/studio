// use server'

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
  summary: z.string().describe('A concise and engaging AI-generated summary of the current weather conditions and forecast.'),
  umbrellaEmojiNeeded: z.boolean().describe('If an umbrella emoji is warranted in the weather summary'),
});
export type GenerateWeatherSummaryOutput = z.infer<typeof GenerateWeatherSummaryOutputSchema>;

export async function generateWeatherSummary(input: GenerateWeatherSummaryInput): Promise<GenerateWeatherSummaryOutput> {
  return generateWeatherSummaryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateWeatherSummaryPrompt',
  input: {schema: GenerateWeatherSummaryInputSchema},
  output: {schema: GenerateWeatherSummaryOutputSchema},
  prompt: `You are a helpful weather assistant. You generate concise and engaging summaries of the weather for users.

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

  Based on this information, generate a short, engaging, and helpful weather summary for the user. Also, determine if an umbrella emoji should be shown to the user (set umbrellaEmojiNeeded to true if so).`,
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
