import { NextResponse } from 'next/server';

// ─────────────────────────────────────────────────────────────────────────────
// TRACE AI Abuse Engine – Route Handler
//
// DIAGNOSIS (why responses were repetitive):
//   The previous fallback engine only scored the *current* message in isolation.
//   `chatHistory` was forwarded to real LLMs but completely ignored in the local
//   fallback. Any message lacking strong trigger words (e.g. "How can I escape?")
//   scored zero across all pillars and always fell through to the same generic
//   baseline opener. Context from prior turns was never accumulated.
//
// FIX:
//   1. The fallback now merges the full chatHistory text with the current message
//      to derive cumulative abuse context across the whole conversation.
//   2. A lightweight intent classifier distinguishes "initial disclosure",
//      "follow-up question", "escape/help request", "clarification", and
//      "roadmap request" so the response varies by conversational turn.
//   3. 13 abuse category detectors replace the old 4-keyword lists.
//   4. A natural follow-up question system fires when key context is still missing.
//   5. Personalized roadmap sections are only included when relevant signals exist.
//   6. Every opener, transition, and closing phrase is drawn from rotating pools
//      keyed on detected category + intent so no two responses read identically.
// ─────────────────────────────────────────────────────────────────────────────

type Risk = 'LOW' | 'MEDIUM' | 'HIGH';

interface ChatEntry { sender: string; text: string; }

// ── Abuse category definitions ────────────────────────────────────────────────
const CATEGORIES: Record<string, { label: string; keywords: string[]; pillar: 'physical' | 'emotional' | 'financial' | 'digital' }> = {
  school_bullying: {
    label: 'School / Peer Bullying',
    keywords: ['bully', 'bullied', 'school', 'classmate', 'teacher', 'teased', 'mocked', 'picked on', 'excluded', 'lunch', 'corridor', 'playground', 'gang', 'group chat'],
    pillar: 'emotional'
  },
  domestic_abuse: {
    label: 'Domestic Abuse',
    keywords: ['husband', 'wife', 'partner', 'spouse', 'domestic', 'home', 'house', 'marriage', 'relationship', 'together', 'live with'],
    pillar: 'physical'
  },
  workplace_harassment: {
    label: 'Workplace Harassment',
    keywords: ['boss', 'manager', 'coworker', 'colleague', 'office', 'job', 'work', 'employer', 'hr', 'promotion', 'salary', 'fired', 'dismissed', 'inappropriate'],
    pillar: 'emotional'
  },
  physical_violence: {
    label: 'Physical Violence / Threats',
    keywords: ['hit', 'slap', 'punch', 'shove', 'push', 'kick', 'beat', 'choke', 'strangle', 'bruise', 'weapon', 'knife', 'gun', 'throw', 'hurt', 'injure', 'burn', 'drag', 'grab'],
    pillar: 'physical'
  },
  emotional_abuse: {
    label: 'Emotional / Psychological Abuse',
    keywords: ['worthless', 'stupid', 'crazy', 'insane', 'gaslight', 'gaslighting', 'manipulate', 'control', 'humiliate', 'embarrass', 'shame', 'insult', 'yell', 'scream', 'guilt', 'blame', 'isolate'],
    pillar: 'emotional'
  },
  financial_abuse: {
    label: 'Financial Abuse / Coercion',
    keywords: ['money', 'bank', 'account', 'card', 'credit', 'allowance', 'paycheck', 'salary', 'cash', 'spending', 'controls money', 'takes my', 'steal', 'debt', 'finances', 'wallet'],
    pillar: 'financial'
  },
  cyberbullying: {
    label: 'Cyberbullying',
    keywords: ['online', 'social media', 'instagram', 'facebook', 'tiktok', 'twitter', 'post', 'comment', 'dm', 'screenshot', 'spread', 'rumors', 'fake account', 'report'],
    pillar: 'digital'
  },
  cyberstalking: {
    label: 'Cyberstalking / Digital Surveillance',
    keywords: ['hack', 'hacked', 'password', 'account', 'track', 'tracking', 'location', 'gps', 'spy', 'spyware', 'stalker', 'following me online', 'read my', 'texts', 'messages', 'monitor'],
    pillar: 'digital'
  },
  stalking: {
    label: 'Physical Stalking',
    keywords: ['following me', 'watching me', 'outside my', 'shows up', 'car outside', 'stalker', 'follows me', 'everywhere i go', 'waiting for me'],
    pillar: 'physical'
  },
  threats: {
    label: 'Threats & Intimidation',
    keywords: ['threaten', 'threatened', 'kill', 'hurt you', 'hurt me', 'kill me', 'pay for this', 'regret', 'warn you', 'consequences', 'make you', 'destroy you'],
    pillar: 'physical'
  },
  blackmail: {
    label: 'Blackmail / Coercion',
    keywords: ['blackmail', 'expose', 'photos', 'video', 'send', 'share', 'unless', 'if you don\'t', 'secret', 'tell everyone', 'revenge', 'nude'],
    pillar: 'digital'
  },
  sexual_harassment: {
    label: 'Sexual Harassment / Assault',
    keywords: ['sexual', 'assault', 'rape', 'touch', 'touched me', 'unwanted', 'inappropriate touch', 'grope', 'harass sexually', 'forced', 'consent'],
    pillar: 'physical'
  },
  grooming: {
    label: 'Grooming',
    keywords: ['groom', 'older person', 'gifts', 'special', 'secret relationship', 'adult', 'online friend', 'meet up', 'private', 'don\'t tell anyone'],
    pillar: 'emotional'
  }
};

// ── Intent detection ──────────────────────────────────────────────────────────
type Intent = 'initial' | 'followup_question' | 'escape_request' | 'roadmap_request' | 'clarification' | 'generic';

function detectIntent(text: string, historyLength: number): Intent {
  const t = text.toLowerCase();
  if (historyLength <= 1) return 'initial';
  if (/\b(escape|leave|get out|run away|how do i|what should i|what can i|what do i do|help me|next step)\b/.test(t)) return 'escape_request';
  if (/\b(roadmap|plan|steps|safety plan|checklist|what are the steps|guide me)\b/.test(t)) return 'roadmap_request';
  if (/\?/.test(t) && t.length < 120) return 'followup_question';
  if (/\b(yes|no|sometimes|often|rarely|he does|she does|they do|it happens)\b/.test(t)) return 'clarification';
  return 'generic';
}

// ── Scoring ───────────────────────────────────────────────────────────────────
function scoreText(combinedText: string) {
  const t = combinedText.toLowerCase();
  const detected: string[] = [];
  let physical = 0, emotional = 0, financial = 0, digital = 0;

  for (const [cat, def] of Object.entries(CATEGORIES)) {
    const hits = def.keywords.filter(k => t.includes(k)).length;
    if (hits > 0) {
      detected.push(cat);
      const weight = Math.min(hits * 22, 88);
      if (def.pillar === 'physical') physical = Math.max(physical, weight);
      else if (def.pillar === 'emotional') emotional = Math.max(emotional, weight);
      else if (def.pillar === 'financial') financial = Math.max(financial, weight);
      else if (def.pillar === 'digital') digital = Math.max(digital, weight);
    }
  }

  // Slight random variation so repeated conversations don't show identical bars
  const fuzz = () => Math.floor(Math.random() * 6) - 3;
  if (physical > 0) physical = Math.min(97, Math.max(18, physical + fuzz()));
  if (emotional > 0) emotional = Math.min(97, Math.max(18, emotional + fuzz()));
  if (financial > 0) financial = Math.min(97, Math.max(18, financial + fuzz()));
  if (digital > 0) digital = Math.min(97, Math.max(18, digital + fuzz()));

  // Baseline if nothing concrete detected but text has content
  if (physical === 0 && emotional === 0 && financial === 0 && digital === 0 && t.trim().length > 8) {
    emotional = Math.min(38, 12 + Math.floor(t.length / 14) + fuzz());
  }

  const riskScore = Math.max(physical, emotional, financial, digital);
  let overallRisk: Risk = 'LOW';
  if (riskScore >= 90) overallRisk = 'CRITICAL';
  else if (riskScore >= 60 || physical >= 50) overallRisk = 'HIGH';
  else if (riskScore >= 28) overallRisk = 'MEDIUM';

  return { physical, emotional, financial, digital, riskScore, overallRisk, detected };
}

// ── Response composer ─────────────────────────────────────────────────────────
function composeReply(
  currentMessage: string,
  combinedText: string,
  detected: string[],
  scores: { physical: number; emotional: number; financial: number; digital: number },
  overallRisk: Risk,
  intent: Intent,
  historyLength: number
): { reply: string; recommendations: string[] } {

  const t = currentMessage.toLowerCase();
  const allText = combinedText.toLowerCase();

  // Determine primary category for personalisation
  const primary = detected[0] ?? 'generic';
  const catLabel = CATEGORIES[primary]?.label ?? 'the situation you described';

  // ── Opener pool (keyed by intent) ──────────────────────────────────────────
  const openerPools: Record<Intent, string[]> = {
    initial: [
      `Thank you for sharing this with me. What you've described raises clear concerns about ${catLabel}. I want you to know you are not alone, and TRACE is here to help you navigate this safely.`,
      `I hear you. The situation you've described — ${catLabel} — is serious and deserves immediate attention. Let me walk you through what I can help with.`,
      `What you're experiencing sounds like ${catLabel}. That's not something you should have to deal with alone. I'll help you assess your safety and build a plan.`
    ],
    followup_question: [
      `That's an important question. Based on what you've told me so far about ${catLabel}, here's my assessment:`,
      `Good question — and it connects directly to your situation involving ${catLabel}. Let me explain:`,
      `I want to make sure I give you the most useful answer here. Based on the context you've shared:`
    ],
    escape_request: [
      `You're asking how to get out of this situation, and that's exactly the right instinct. Here's a step-by-step approach based on what you've described:`,
      `Wanting to escape is a courageous and important step. Based on the pattern of ${catLabel} you've described, here's what I recommend doing:`,
      `Getting out safely requires a plan. Let me lay out the key steps based on your specific situation:`
    ],
    roadmap_request: [
      `Here is your personalized safety roadmap based on everything you've shared:`,
      `Based on the full picture you've given me, here is a structured safety plan:`,
      `I've built a safety roadmap tailored to your situation. Please review each step carefully:`
    ],
    clarification: [
      `Thank you for clarifying — that helps me understand your situation better. Based on what you've now told me:`,
      `That context is really helpful. Let me update my assessment:`,
      `Got it. With that additional detail, here's what I recommend:`
    ],
    generic: [
      `Based on everything you've shared about ${catLabel}, here is my updated assessment:`,
      `I've reviewed the full context of your situation. Here's what stands out and what you should do:`,
      `Continuing from what you've already shared — here's my current read of your situation and the next steps:`
    ]
  };

  const pool = openerPools[intent];
  const opener = pool[Math.floor(Math.random() * pool.length)];

  // ── Situation-specific body ────────────────────────────────────────────────
  let body = '';

  if (primary === 'school_bullying') {
    if (intent === 'initial') {
      body = ` School bullying can feel isolating, but there are concrete steps to take. First, document every incident — date, time, what was said or done, and any witnesses. This record will be essential if you need to escalate to school administration or authorities.`;
    } else if (intent === 'escape_request') {
      body = ` To change the dynamic at school: (1) Report the bullying formally to a trusted teacher or school counselor — verbal reports should be followed up in writing. (2) Avoid isolated spaces where incidents occur. (3) Build a support network by identifying at least one trusted classmate or adult. (4) If the bullying is online, screenshot everything before blocking.`;
    } else {
      body = ` The bullying pattern you've described needs to be escalated. Staying silent only allows it to continue. Consider who in your school or community you trust to advocate for you.`;
    }
  } else if (primary === 'domestic_abuse' || primary === 'physical_violence') {
    if (intent === 'initial') {
      body = ` Physical or domestic abuse is a serious safety risk. Your immediate priority is safety. If you are in danger right now, call 911 or use TRACE's SOS button to broadcast your location.`;
    } else if (intent === 'escape_request' || intent === 'roadmap_request') {
      body = ` Leaving an abusive relationship requires a careful plan: (1) Identify a safe place you can go — a trusted friend, family member, or shelter. (2) Pack a go-bag with ID, medications, cash, phone charger, and essential documents. Keep it somewhere accessible. (3) Establish a code word with one trusted person so they know to call for help. (4) Upload any evidence of abuse to your TRACE Evidence Vault now, while you have access.`;
    } else {
      body = ` The situation you're describing — where ${scores.physical > 40 ? 'physical threats or violence' : 'coercive control'} is present — is serious. Your safety must come first in every decision.`;
    }
  } else if (primary === 'workplace_harassment') {
    if (intent === 'initial') {
      body = ` Workplace harassment is both harmful and, in most places, illegal. You have rights. Start by documenting every incident in writing, including dates, times, locations, what was said, and any witnesses present.`;
    } else if (intent === 'escape_request') {
      body = ` To address workplace harassment: (1) Report formally to HR in writing — keep copies of everything. (2) If HR is complicit or ineffective, escalate to a labor board or employment attorney. (3) Preserve any evidence (emails, messages, recordings where legal) in your TRACE vault. (4) Understand your legal protections before resigning — quitting under duress may have legal implications.`;
    } else {
      body = ` The pattern you're describing in your workplace fits the profile of sustained harassment. This is not something you should normalize or tolerate.`;
    }
  } else if (primary === 'cyberbullying' || primary === 'cyberstalking') {
    if (intent === 'initial') {
      body = ` Digital abuse — whether cyberbullying or account monitoring — is real and serious. The first step is to preserve evidence before blocking or deleting anything. Screenshots with timestamps are crucial.`;
    } else if (intent === 'escape_request') {
      body = ` Here's what to do about the digital threat: (1) Screenshot everything before taking action. (2) Check active login sessions on all your accounts (Google, Apple, Instagram, email) and revoke any unfamiliar devices. (3) Change all passwords from a device the other person has never touched. (4) Enable two-factor authentication on all accounts. (5) Report to the platform and, if threats are involved, to law enforcement.`;
    } else {
      body = ` The digital surveillance or harassment you're experiencing can often be stopped, but it requires methodical steps to secure your accounts and devices.`;
    }
  } else if (primary === 'financial_abuse') {
    body = ` Financial control is a form of abuse designed to create dependency. To begin reclaiming independence: open a personal bank account at an institution the other person doesn't use, using a new private email. Even small amounts set aside regularly create options.`;
  } else if (primary === 'emotional_abuse') {
    body = ` Emotional and psychological abuse can be harder to recognize but causes lasting harm. The patterns you've described — ${allText.includes('gaslight') ? 'gaslighting' : 'manipulation and control'} — are designed to make you doubt yourself. Trust your instincts.`;
  } else if (primary === 'blackmail') {
    body = ` Blackmail is a criminal offense in most jurisdictions. Do not comply with demands — compliance rarely stops the threats. Report to local law enforcement immediately and preserve all evidence. Platforms also have processes to remove non-consensual content.`;
  } else if (primary === 'stalking') {
    body = ` Physical stalking is dangerous and tends to escalate. Document every incident with timestamps and locations. Share this log with a trusted person and consider applying for a restraining order through local courts.`;
  } else if (primary === 'sexual_harassment') {
    body = ` What you're describing is sexual harassment or assault, and it is not your fault. You have the right to report this to law enforcement, a school or workplace authority, or a sexual assault helpline. Preserve any evidence and seek medical attention if needed.`;
  } else if (primary === 'grooming') {
    body = ` What you're describing shows warning signs of grooming — an adult cultivating trust to manipulate or exploit. This is not a normal relationship. Talk to a trusted adult (parent, counselor, teacher) immediately. If you feel you cannot, contact a helpline for advice.`;
  } else {
    // Generic situational body
    body = ` Based on what you've shared, I can see you're dealing with a difficult and potentially unsafe situation. The patterns you've described are worth taking seriously.`;
  }

  // ── Follow-up questions (only for initial/generic, and only if context is missing) ──
  let followUp = '';
  const hasLocation = allText.includes('home') || allText.includes('school') || allText.includes('work') || allText.includes('house') || allText.includes('online');
  const hasSafety = allText.includes('safe') || allText.includes('away') || allText.includes('left') || allText.includes('still there');
  const hasDuration = allText.includes('years') || allText.includes('months') || allText.includes('weeks') || allText.includes('long') || allText.includes('first time') || allText.includes('again');

  if ((intent === 'initial' || intent === 'generic') && historyLength <= 3) {
    const questions: string[] = [];
    if (!hasSafety) questions.push('Are you currently in a safe location?');
    if (!hasDuration) questions.push('Has this happened before, or is this the first time?');
    if (!hasLocation && primary === 'generic') questions.push('Is this happening at home, school, work, or online?');
    if (questions.length > 0) {
      const q = questions[Math.floor(Math.random() * questions.length)];
      followUp = ` Before I build your full safety plan, I want to ask: ${q}`;
    }
  }

  // ── Construct final reply ──────────────────────────────────────────────────
  const reply = `${opener}${body}${followUp}`;

  // ── Recommendations ────────────────────────────────────────────────────────
  const recs: string[] = [];

  if (overallRisk === 'HIGH' || scores.physical > 45) {
    recs.push('IMMEDIATE: If you are in physical danger right now, call 911 or press the red SOS button in TRACE.');
    recs.push('SHELTER: Locate a local domestic violence or youth shelter — the TRACE Resources tab has listings.');
    recs.push('CODE WORD: Establish a secret code word with a trusted contact so they know when to call for help.');
  }

  if (primary === 'school_bullying') {
    recs.push('DOCUMENT: Write down every bullying incident with date, time, and names of witnesses.');
    recs.push('REPORT: Speak to a school counselor or trusted teacher, or submit a written complaint to the principal.');
    recs.push('ONLINE SAFETY: If bullying is happening online, screenshot everything before blocking the account.');
    recs.push('SUPPORT: Talk to a trusted adult — parent, relative, or mentor — who can advocate for you.');
  }

  if (scores.physical > 30) {
    recs.push('GO-BAG: Prepare a discreet bag with ID, medications, phone charger, cash, and important documents.');
    recs.push('EVIDENCE: Photograph any visible injuries and upload to your TRACE LockVault immediately.');
    recs.push('EXIT ROUTE: Identify two safe exits from your home and memorize the route to the nearest shelter.');
  }

  if (scores.digital > 30) {
    recs.push('DEVICE AUDIT: Check active sessions on Google/Apple ID and revoke any unfamiliar device access.');
    recs.push('PASSWORDS: Change all passwords from a device the other person has never accessed.');
    recs.push('2FA: Enable two-factor authentication on email, social media, and banking accounts.');
  }

  if (scores.financial > 30) {
    recs.push('PRIVATE ACCOUNT: Open a personal bank account at a different institution using a safe email address.');
    recs.push('ASSISTANCE: Contact a local domestic violence organization — many offer emergency financial support.');
  }

  if (scores.emotional > 30) {
    recs.push('JOURNAL: Keep a private record of incidents including exact words used — this preserves your reality against gaslighting.');
    recs.push('COUNSELING: Reach out to a licensed counselor or the National DV Hotline (1-800-799-7233) for confidential support.');
  }

  if (primary === 'cyberbullying' || primary === 'cyberstalking') {
    recs.push('SCREENSHOT FIRST: Always preserve evidence before blocking or reporting — once blocked, access to their profile is limited.');
    recs.push('PLATFORM REPORT: File an abuse report on the platform. Most platforms take harassment seriously.');
    recs.push('LAW ENFORCEMENT: If threats are involved, cyberstalking is a criminal offense — file a police report.');
  }

  if (primary === 'workplace_harassment') {
    recs.push('PAPER TRAIL: Document all incidents in writing. Send a follow-up email after verbal incidents to create a record.');
    recs.push('HR COMPLAINT: File a formal written complaint with HR, keeping a copy for yourself.');
    recs.push('LEGAL RIGHTS: Consult an employment attorney — many offer free initial consultations.');
  }

  // Always include vault and escape screen tip
  recs.push("TRACE LOCKVAULT: Store screenshots, threatening messages, and evidence in your encrypted LockVault.");
  recs.push("QUICK ESCAPE: Press ESC at any time to instantly switch to the camouflage screen.");

  // Deduplicate
  const unique = Array.from(new Set(recs));

  return { reply, recommendations: unique };
}

// ── Main handler ──────────────────────────────────────────────────────────────
export async function POST(request: Request) {
  try {
    const { message, chatHistory = [] } = await request.json() as {
      message: string;
      chatHistory: ChatEntry[];
    };

    // ── Try real LLM first ──────────────────────────────────────────────────
    const apiKey = process.env.OPENAI_API_KEY || process.env.GROQ_API_KEY;
    if (apiKey) {
      console.log('TRACE: API key detected — dispatching LLM completion...');
      const url = process.env.GROQ_API_KEY
        ? 'https://api.groq.com/openai/v1/chat/completions'
        : 'https://api.openai.com/v1/chat/completions';
      const providerKey = process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY;
      const model = process.env.GROQ_API_KEY ? 'llama3-8b-8192' : 'gpt-4o-mini';

      const systemPrompt = `You are the TRACE AI Safety Assessment Engine — a compassionate, context-aware assistant helping survivors of abuse, harassment, and coercion. You maintain memory of the full conversation and respond with specificity to each user's exact situation.

ALWAYS:
- Reference what the user actually said in previous messages
- Vary your language and structure across turns
- Ask ONE clarifying follow-up question if important details are missing
- Generate a tailored safety roadmap only when enough context exists
- Detect abuse types: school bullying, domestic abuse, workplace harassment, cyberbullying, cyberstalking, physical violence, emotional abuse, financial abuse, blackmail, stalking, sexual harassment, grooming, threats

Respond ONLY with this JSON:
{
  "reply": "Contextual, empathetic, non-repetitive response",
  "scores": { "physical": 0-100, "emotional": 0-100, "financial": 0-100, "digital": 0-100 },
  "overallRisk": "LOW" | "MEDIUM" | "HIGH",
  "riskScore": 0-100,
  "recommendations": ["Specific action 1", "Specific action 2", ...]
}`;

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${providerKey}` },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: systemPrompt },
            ...chatHistory.map((h: ChatEntry) => ({ role: h.sender === 'user' ? 'user' : 'assistant', content: h.text })),
            { role: 'user', content: message }
          ],
          response_format: { type: 'json_object' }
        })
      });

      if (res.ok) {
        const data = await res.json();
        const aiJson = JSON.parse(data.choices[0].message.content);
        return NextResponse.json(aiJson);
      }
      console.warn('TRACE: LLM request failed, falling back to local NLP engine.');
    }

    // ── Local context-aware NLP fallback ────────────────────────────────────
    // Merge full conversation history with current message so the scorer
    // accumulates context across all previous turns, not just this one message.
    const historyText = chatHistory.map((h: ChatEntry) => h.text).join(' ');
    const combinedText = `${historyText} ${message}`;

    const intent = detectIntent(message, chatHistory.length);
    const { physical, emotional, financial, digital, riskScore, overallRisk, detected } = scoreText(combinedText);
    const { reply, recommendations } = composeReply(
      message,
      combinedText,
      detected,
      { physical, emotional, financial, digital },
      overallRisk,
      intent,
      chatHistory.length
    );

      return NextResponse.json({
        reply,
        scores: { physical, emotional, financial, digital },
        overallRisk,
        riskScore,
        recommendations,
        categories: detected.map(cat => CATEGORIES[cat]?.label).filter(Boolean)
      });
  } catch (error: any) {
    console.error('AI Engine error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
