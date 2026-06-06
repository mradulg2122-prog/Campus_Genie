import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config({ path: '../backend/.env' });

const apiKey = process.env.GEMINI_API_KEY;
console.log('API Key:', apiKey ? apiKey.slice(0, 10) + '...' : 'Not found');

const genAI = new GoogleGenerativeAI(apiKey);

async function list() {
  try {
    // Attempt to list models by trying to invoke listModels
    // Note: the Node SDK might not have a direct listModels, but we can try fetching it.
    // Or we can try generating content with gemini-2.0-flash, gemini-1.5-flash, gemini-1.5-pro, etc.
    const models = ['gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-1.5-pro', 'gemini-2.0-flash-lite', 'gemini-2.0-flash-exp'];
    
    for (const m of models) {
      try {
        const model = genAI.getGenerativeModel({ model: m });
        const result = await model.generateContent('test');
        console.log(`Model ${m}: SUCCESS`);
      } catch (err) {
        console.log(`Model ${m}: FAILED - ${err.message}`);
      }
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

list();
