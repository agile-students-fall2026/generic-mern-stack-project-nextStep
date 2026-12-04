import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
// injecting
dotenv.config({
  path: fileURLToPath(new URL('../../.env', import.meta.url)),
});

console.log('DSN loaded:', process.env.DSN);