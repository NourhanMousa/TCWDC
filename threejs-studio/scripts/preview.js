import { serve } from './server.js';

const scene = process.argv[2] || 'dna';
const { url } = await serve(Number(process.env.PORT) || 5173);
console.log(`Open ${url}/?scene=${scene}  (Ctrl+C to stop)`);
