
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import next from '@genkit-ai/next'; // Import as default

export const ai = genkit({
  plugins: [
    next, // Use the default export directly as the plugin object
    googleAI()
  ],
  model: 'googleai/gemini-2.0-flash',
});

