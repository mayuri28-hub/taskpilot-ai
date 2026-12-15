import * as mock from './mock.provider.js';
import { geminiGenerate } from './gemini.provider.js';
export function providerName(){ return process.env.AI_PROVIDER==='gemini' && process.env.GEMINI_API_KEY ? 'gemini':'mock'; }
export async function generateDescription(title){
  if (providerName()==='gemini') {
    const text=await geminiGenerate(`Write a practical professional task description (2-3 sentences) for: ${title}`);
    return String(text).slice(0,5000);
  }
  return mock.mockDescription(title);
}
export async function generateBreakdown(title){
  if (providerName()==='gemini') {
    const text=await geminiGenerate(`Return exactly a JSON array of 4 to 7 short actionable subtasks for "${title}". No markdown.`);
    try { const parsed=JSON.parse(text.replace(/```json|```/g,'')); if(Array.isArray(parsed)) return parsed.slice(0,7).map(String).filter(Boolean); } catch {}
  }
  return mock.mockBreakdown(title);
}
