
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
// // Attempt to import the plugin as the default export from '@genkit-ai/next'
// import { nextjsPlugin } from '@genkit-ai/nextjs'; // ✅ Correct


export const ai = genkit({
  plugins: [
    // nextjsPlugin(), // Use the imported default export, assuming it's the plugin initializer function
    googleAI()
  ],
  model: 'googleai/gemini-2.0-flash',
});
