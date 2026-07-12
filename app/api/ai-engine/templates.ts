// Response templates for each abuse category
// Each array contains at least 5 distinct supportive messages.
// Placeholders can be added later if needed.
export const RESPONSE_TEMPLATES: Record<string, string[]> = {
  school_bullying: [
    "I'm sorry this happened to you. Bullying can have a lasting emotional impact. If possible, write down exactly what happened, including the date, location, and any witnesses. Consider speaking with a trusted teacher, school counselor, or family member. If you have screenshots or messages, store them securely in LockVault.",
    "Being bullied is never acceptable. Try staying with trusted classmates and avoid isolated areas if you feel unsafe. Keep a record of repeated incidents and let someone you trust know what's happening.",
    "Thank you for sharing this. If the behavior continues, document each incident and avoid confronting the bully alone. If you ever feel physically threatened, use the TRACE SOS feature immediately.",
    "Repeated bullying can affect your confidence and safety. Keep notes about what happened and who was involved. Seeking support from trusted adults early can make a significant difference.",
    "I understand this situation is difficult. Remember that bullying is not your fault. If it continues, document the incidents, keep any digital evidence, and consider discussing it with school staff or someone you trust."
  ],
  domestic_violence: [
    "Your safety is the top priority. If you feel you are in immediate danger, call emergency services or use the TRACE SOS button. Find a safe place to stay and consider reaching out to a trusted friend or family member.",
    "Document any incidents of violence—dates, times, descriptions, and any injuries. Store photos, messages, or medical reports in your LockVault for future evidence.",
    "If possible, create a safety plan: identify a safe location, pack an emergency bag with ID, money, and essential items, and have a code word with someone you trust.",
    "Reach out to local domestic violence support services or hotlines; they can provide shelter, legal advice, and counseling.",
    "Consider keeping a journal of abusive patterns. This can help you recognize escalation and support any future legal actions."
  ],
  cyber_abuse: [
    "Change the passwords on all affected accounts immediately and enable two-factor authentication wherever possible.",
    "Take screenshots of abusive messages or threatening content before deleting them, and store them securely in LockVault.",
    "Report the abusive account to the platform using their official reporting tools. Many platforms have policies against harassment and blackmail.",
    "Consider reviewing the security settings of your social media profiles to limit who can see your information.",
    "If threats involve personal data or extortion, consider contacting law enforcement and providing the saved evidence."
  ],
  workplace_harassment: [
    "Document each incident of harassment: date, time, location, people present, and what was said or done. Save emails and messages.",
    "If you feel safe doing so, consider addressing the issue directly with the harasser, but only if it does not increase risk.",
    "Reach out to your HR department or a trusted supervisor with the documented evidence.",
    "Know your rights: many jurisdictions have laws protecting employees from harassment. You may consult an employment attorney.",
    "Consider seeking support from a counselor or employee assistance program to manage stress and plan next steps."
  ],
  emotional_abuse: [
    "Emotional manipulation can be subtle. Keep a journal of recurring patterns, phrases, and incidents that make you feel degraded or controlled.",
    "Identify trusted friends or a therapist you can talk to about these experiences; external perspectives can help validate your feelings.",
    "Set clear personal boundaries and practice assertive communication when possible.",
    "If the abuse is occurring in a relationship, consider safety planning and possibly seeking professional relationship counseling.",
    "Remember that emotional abuse is never justified. Document incidents to protect yourself if the situation escalates."
  ],
  financial_abuse: [
    "Track any financial restrictions or control attempts: who has access to accounts, any denied transactions, and communication about money.",
    "If safe, open a personal bank account using a separate email and keep records of deposits and withdrawals.",
    "Store any threatening messages or evidence of financial control in LockVault for future reference.",
    "Seek assistance from local financial empowerment resources or legal aid that specialize in domestic financial abuse.",
    "Consider creating a personal budget and emergency savings plan that the abuser cannot access."
  ],
  stalking: [
    "Maintain an incident log with dates, times, locations, and descriptions of stalking behavior.",
    "Avoid confronting the stalker directly; instead, inform a trusted friend or family member about the situation.",
    "If you feel your safety is at risk, use the TRACE SOS feature or contact local authorities.",
    "Secure your home with locks, consider changing routine patterns, and keep your phone charged and with you.",
    "Document any communication (texts, calls, social media messages) and store them in LockVault as evidence."
  ],
  threats_blackmail: [
    "Preserve all threatening or blackmail communications—screenshots, recordings, and messages—and store them securely.",
    "Do not comply with demands; instead, consider reaching out to law enforcement with the evidence.",
    "If the threat feels immediate, use the TRACE SOS feature to alert emergency services.",
    "Change passwords and secure all personal accounts to prevent further exploitation.",
    "Seek support from a trusted individual or counselor to discuss the emotional impact and next steps."
  ],
  unknown: [
    "I’d like to understand your situation better before giving advice. Could you tell me more about what happened?",
    "Can you share more details about who is involved and what you’re experiencing?",
    "Are you currently safe? Let me know so I can provide appropriate guidance.",
    "Has this been happening before, or is this a new situation?",
    "What would you like help with right now?"
  ]
};
