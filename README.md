# ChatGPT Clone

A responsive AI chat application built with Next.js and the OpenAI API.

## Features
- ChatGPT-inspired responsive interface
- Conversation history saved in the browser
- Create and delete conversations
- OpenAI-powered chat responses through a server-side API route
- API key kept on the server (never expose it in client-side code)

## Run locally
1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Create a `.env.local` file:
   ```
   OPENAI_API_KEY=your_api_key_here
   OPENAI_MODEL=gpt-4o-mini
   ```
4. Run `npm run dev` and open http://localhost:3000.

## Deploy to Vercel
Import this repository into Vercel, then add `OPENAI_API_KEY` in Project Settings → Environment Variables. Optionally set `OPENAI_MODEL`. Redeploy after adding environment variables.

The app will show a setup message until a valid API key is configured. Never commit API keys to GitHub.
