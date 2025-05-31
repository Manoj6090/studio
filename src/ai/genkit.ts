
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import { nextPlugin } from '@genkit-ai/next/plugin'; // Updated import

export const ai = genkit({
  plugins: [
    nextPlugin(), // Correctly initialize the Next.js plugin
    googleAI()
  ],
  model: 'googleai/gemini-2.0-flash',
});

