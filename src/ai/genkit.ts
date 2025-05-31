
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
// Attempt to import the plugin as the default export from '@genkit-ai/next'
import nextPlugin from '@genkit-ai/next';

export const ai = genkit({
  plugins: [
    // Use the imported default export, assuming it's the plugin initializer function
    nextPlugin(),
    googleAI()
  ],
  model: 'googleai/gemini-2.0-flash',
});
