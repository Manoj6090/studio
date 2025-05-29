import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import {nextPlugin} from '@genkit-ai/next'; // Import nextPlugin

export const ai = genkit({
  plugins: [
    nextPlugin(), // Add nextPlugin to the plugins array
    googleAI()
  ],
  model: 'googleai/gemini-2.0-flash',
});
