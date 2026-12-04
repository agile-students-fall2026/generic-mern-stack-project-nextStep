import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

// Load environment variables from the project-level .env file.
dotenv.config({
  path: fileURLToPath(new URL('../../.env', import.meta.url)),
});