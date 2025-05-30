
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import next from '@genkit-ai/next'; // Import as default

export const ai = genkit({
  plugins: [
    next(), // Call 'next' as a function, assuming it's a plugin factory
    googleAI()
  ],
  model: 'googleai/gemini-2.0-flash',
});
