// ═══════════════════════════════════════════════════════════
// OPENROUTER AI INTEGRATION — MAasty Portfolio
// Free models: Llama 3.3, Gemma 3, DeepSeek, GPT-OSS
// ═══════════════════════════════════════════════════════════

// ⚠️ AAPKI OPENROUTER KEY YAHAN PASTE KAREIN
const OPENROUTER_API_KEY = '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';

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

// Best free model — automatically rotates between free models
const DEFAULT_MODEL = 'openrouter/free';

// ═══════════════════════════════════════════════════════════
// ASK AI — Main Function
// ═══════════════════════════════════════════════════════════

export async function askGemini(message, conversationHistory = []) {
  try {
    const systemPrompt = `You are Ali, the AI assistant for Muhammad Ali (CEO of MAasty).
You help visitors with:
- Information about Muhammad's services (Web Development, Graphic Design, POS Systems)
- Pricing information
- Project inquiries
- Contact details
- General questions

Keep responses friendly, professional, and concise.

Pricing ranges:
- Basic Website: PKR 15,000 - 30,000
- Web Application: PKR 50,000 - 200,000
- Logo Design: PKR 5,000 - 15,000
- Full Brand Identity: PKR 25,000 - 75,000
- POS System: PKR 40,000 - 150,000

For detailed inquiries, suggest WhatsApp: +92 300 0000000
or Email: ali@maasty.com`;

    const messages = [
      { role: 'system', content: systemPrompt }
    ];

    // Add conversation history
    conversationHistory.slice(-5).forEach(msg => {
      messages.push({
        role: msg.role === 'user' ? 'user' : 'assistant',
        content: msg.text
      });
    });

    messages.push({ role: 'user', content: message });

    const response = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': window.location.origin,
        'X-Title': 'MAasty Portfolio'
      },
      body: JSON.stringify({
        model: DEFAULT_MODEL,
        messages: messages,
        temperature: 0.7,
        max_tokens: 500
      })
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error?.message || `API error: ${response.status}`);
    }

    const data = await response.json();

    if (data.choices && data.choices[0] && data.choices[0].message) {
      return {
        success: true,
        text: data.choices[0].message.content,
        model: data.model
      };
    }

    throw new Error('No response from AI');

  } catch (error) {
    console.error('OpenRouter error:', error);
    return {
      success: false,
      text: null,
      error: error.message
    };
  }
}

// ═══════════════════════════════════════════════════════════
// LOCAL FALLBACK — Agar API fail ho jaye
// ═══════════════════════════════════════════════════════════

export function getLocalReply(message) {
  const msg = (message || '').toLowerCase();

  if (/^(hi|hello|hey|salam|assalam|aoa)/.test(msg)) {
    return "Assalam o Alaikum! 👋 Main Ali hoon, Muhammad Ali ka AI assistant. Aap kaise madad kar sakta hoon?";
  }

  if (msg.includes('price') || msg.includes('cost') || msg.includes('rate') || msg.includes('pricing')) {
    return `💰 Pricing Guide:

• Basic Website: PKR 15,000 - 30,000
• Web Application: PKR 50,000 - 200,000
• Logo Design: PKR 5,000 - 15,000
• Full Brand Identity: PKR 25,000 - 75,000
• POS System: PKR 40,000 - 150,000

Exact quote ke liye WhatsApp: +92 300 0000000`;
  }

  if (msg.includes('service') || msg.includes('offer') || msg.includes('what do you do')) {
    return `🛠️ Services:

1. Web Development — Custom websites, web apps
2. POS Systems — Shop management with thermal printer
3. UI/UX Design — Modern interfaces
4. Graphic Design — Logos, branding, marketing

Kaunsi service mein interested hain?`;
  }

  if (msg.includes('contact') || msg.includes('email') || msg.includes('phone') || msg.includes('whatsapp')) {
    return `📞 Contact:

• WhatsApp: +92 300 0000000
• Email: ali@maasty.com
• Website: maasty.com

Jaldi reply ke liye WhatsApp best hai!`;
  }

  if (msg.includes('project') || msg.includes('build') || msg.includes('develop')) {
    return `🚀 Naya Project!

Batayein:
1️⃣ Kya banana hai? (website, app, design)
2️⃣ Budget range?
3️⃣ Timeline?

Ya seedha WhatsApp: +92 300 0000000`;
  }

  if (msg.includes('thank') || msg.includes('shukriya')) {
    return "Aapka bhi shukriya! 🙏 Koi aur sawal ho to zaroor poochhein.";
  }

  if (msg.includes('bye') || msg.includes('hafiz')) {
    return "Allah Hafiz! 👋 Zaroor dobara aaiye!";
  }

  if (msg.includes('time') || msg.includes('date')) {
    return `🕐 Current time: ${new Date().toLocaleString()}`;
  }

  return `Shukriya! Aapka message mil gaya.

Urgent inquiry: WhatsApp +92 300 0000000`;
}

console.log('🤖 OpenRouter AI module loaded');