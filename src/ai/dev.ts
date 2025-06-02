import { config } from 'dotenv';
config();

import '@/ai/flows/generate-weather-summary.ts';
import '@/ai/flows/weather-chat-flow.ts'; // Added new weather chat flow
