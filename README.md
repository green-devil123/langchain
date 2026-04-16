# LangChain TypeScript Setup

This project was converted to TypeScript with a minimal setup.

Usage:

1. Install dependencies:

   ```bash
   npm install
   ```

2. Set your Google API key:

   ```bash
   export GOOGLE_API_KEY=your_api_key_here
   ```

3. Run in development (uses ts-node + nodemon):

   ```bash
   npm run dev
   ```

4. Build and run the compiled output:

   ```bash
   npm run build
   npm start
   ```

Notes:
- The original API key was removed from source and should be provided via `GOOGLE_API_KEY`.
- Type definitions for Node are included in devDependencies.
