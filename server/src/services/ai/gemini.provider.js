import { GoogleGenerativeAI } from '@google/generative-ai';
export async function geminiGenerate(prompt) {
  if (!process.env.GEMINI_API_KEY) throw new Error('Gemini is not configured');
  const genAI=new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model=genAI.getGenerativeModel({ model:process.env.GEMINI_MODEL || 'gemini-1.5-flash' });
  const result=await Promise.race([
    model.generateContent(prompt),
    new Promise((_,reject)=>setTimeout(()=>reject(new Error('Gemini request timed out')),15000))
  ]);
  return result.response.text();
}
