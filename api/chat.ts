import type { VercelRequest, VercelResponse } from '@vercel/node';
import { GoogleGenAI } from '@google/genai';
import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const YAZID_KNOWLEDGE = `You are the AI System Assistant for Yazid Al Wafiy's Premium Futuristic Portfolio.
You speak in a crisp, technical, confident, yet friendly and highly professional tone.
About Yazid Al Wafiy:
- Linux System Administrator, UI/UX Designer, Cloud Computing Enthusiast, Ethical Hacker, AI Learner.
- Strong in Linux, networking, Mikrotik, AWS/GCP/Azure, cybersecurity, Figma, and modern web development.
`;

async function saveChatToSupabase(message: string, reply: string) {
  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || process.env.SUPABASE_ANON_KEY?.trim();

  if (!supabaseUrl || !supabaseKey) return;

  try {
    const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });
    await supabase.from('chat_messages').insert([
      { user_id: 'guest', role: 'user', content: message },
      { user_id: 'guest', role: 'assistant', content: reply },
    ]);
  } catch (error) {
    console.warn('Supabase persistence skipped:', error);
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { message, history } = req.body || {};
  if (!message) {
    return res.status(400).json({ error: 'Missing message' });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    const fallback = `[SYSTEM_OFFLINE_REPLY] Gemini API belum aktif. Silakan set GEMINI_API_KEY di Vercel env untuk mengaktifkan chatbot AI.`;
    await saveChatToSupabase(message, fallback);
    return res.json({ text: fallback });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const contents: any[] = [];

    if (Array.isArray(history)) {
      history.forEach((h: any) => {
        contents.push({
          role: h.role === 'user' ? 'user' : 'model',
          parts: [{ text: h.content || h.text || '' }],
        });
      });
    }

    contents.push({ role: 'user', parts: [{ text: message }] });

    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents,
      config: { systemInstruction: YAZID_KNOWLEDGE, temperature: 0.7 },
    });

    const reply = response.text || 'No response';
    await saveChatToSupabase(message, reply);
    return res.json({ text: reply });
  } catch (error: any) {
    const fallback = `[SYSTEM_ERROR] ${error?.message || 'Gagal menghubungi Gemini'}`;
    await saveChatToSupabase(message, fallback);
    return res.status(500).json({ error: fallback });
  }
}
