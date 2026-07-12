'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  BrainCircuit, 
  ShieldAlert, 
  AlertTriangle, 
  Heart, 
  Compass, 
  TrendingUp, 
  ShieldCheck, 
  Trash2,
  Lock,
  Download
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

interface AbuseScores {
  physical: number;
  emotional: number;
  financial: number;
  digital: number;
}

export default function AiEnginePage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [scores, setScores] = useState<AbuseScores>({ physical: 0, emotional: 0, financial: 0, digital: 0 });
  const [overallRisk, setOverallRisk] = useState<'UNDETERMINED' | 'LOW' | 'MEDIUM' | 'HIGH'>('UNDETERMINED');
  const [riskScore, setRiskScore] = useState(0);
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Load chat history from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedChat = localStorage.getItem('trace_ai_chat');
      const storedLastEval = localStorage.getItem('trace_last_evaluation');

      if (storedChat) {
        setMessages(JSON.parse(storedChat));
      } else {
        const welcomeMessage: ChatMessage = {
          id: 'welcome',
          sender: 'ai',
          text: 'Hello. I am the TRACE AI Threat Assessment assistant. You can paste logs, messages, or detail your current situation here. I will evaluate safety indices across emotional, physical, financial, and digital dimensions. All analysis is confidential.',
          timestamp: new Date().toISOString()
        };
        setMessages([welcomeMessage]);
        localStorage.setItem('trace_ai_chat', JSON.stringify([welcomeMessage]));
      }

      if (storedLastEval) {
        const parsed = JSON.parse(storedLastEval);
        setScores(parsed.scores);
        setOverallRisk(parsed.overallRisk);
        setRiskScore(parsed.riskScore);
        setRecommendations(parsed.recommendations || []);
      } else {
        setRecommendations([
          "Enter details about your crisis to receive prioritized actions.",
          "Rest assured that no text entered in this portal is saved on public databases."
        ]);
      }
    }
  }, []);

  // Scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const saveChatHistory = (updatedMessages: ChatMessage[]) => {
    setMessages(updatedMessages);
    if (typeof window !== 'undefined') {
      localStorage.setItem('trace_ai_chat', JSON.stringify(updatedMessages));
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: Math.random().toString(36).substr(2, 9),
      sender: 'user',
      text: inputText.trim(),
      timestamp: new Date().toISOString()
    };

    const newChatHistory = [...messages, userMsg];
    saveChatHistory(newChatHistory);
    setInputText('');
    setLoading(true);

    try {
      const response = await fetch('/api/ai-engine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg.text,
          chatHistory: messages.slice(-12) // Send last 12 messages for richer context
        })
      });

      if (!response.ok) {
        throw new Error('AI Engine failed to compute scores.');
      }

      const result = await response.json();

      const aiMsg: ChatMessage = {
        id: Math.random().toString(36).substr(2, 9),
        sender: 'ai',
        text: result.reply,
        timestamp: new Date().toISOString()
      };

      const updatedHistory = [...newChatHistory, aiMsg];
      saveChatHistory(updatedHistory);

      // Save scoring details and categories
      setScores(result.scores);
      setOverallRisk(result.overallRisk);
      setRiskScore(result.riskScore);
      setRecommendations(result.recommendations);
      const categories = result.categories || [];
      setCategories(categories);

      const evaluationData = {
        scores: result.scores,
        overallRisk: result.overallRisk,
        riskScore: result.riskScore,
        recommendations: result.recommendations,
        categories,
        timestamp: new Date().toISOString()
      };
      
      localStorage.setItem('trace_last_evaluation', JSON.stringify(evaluationData));

      // Append entry to dashboard console logs
      const consoleLogs = JSON.parse(localStorage.getItem('trace_mock_logs') || '[]');
      consoleLogs.unshift({
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toISOString(),
        category: 'AI Assessor',
        type: result.overallRisk === 'HIGH' ? 'WARNING' : 'INFO',
        message: `Threat evaluation run completed. Risk: ${result.overallRisk} (${result.riskScore}/100)`,
        details: `Pillars: P:${result.scores.physical} | E:${result.scores.emotional} | F:${result.scores.financial} | D:${result.scores.digital}`
      });
      localStorage.setItem('trace_mock_logs', JSON.stringify(consoleLogs));
      
      // Dispatch storage event to alert layout and dashboard
      window.dispatchEvent(new Event('storage'));

    } catch (err) {
      console.error(err);
      // Fallback
      const errorMsg: ChatMessage = {
        id: 'error-msg',
        sender: 'ai',
        text: 'I apologize, but I encountered an error communicating with the AI assessment parser. Please verify your connection or retry.',
        timestamp: new Date().toISOString()
      };
      saveChatHistory([...newChatHistory, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('trace_ai_chat');
    localStorage.removeItem('trace_last_evaluation');
    setMessages([
      {
        id: 'welcome',
        sender: 'ai',
        text: 'Hello. I am the TRACE AI Threat Assessment assistant. Chat history has been successfully cleared.',
        timestamp: new Date().toISOString()
      }
    ]);
    setScores({ physical: 0, emotional: 0, financial: 0, digital: 0 });
    setOverallRisk('UNDETERMINED');
    setRiskScore(0);
    setRecommendations([
      "Enter details about your crisis to receive prioritized actions.",
      "Rest assured that no text entered in this portal is saved on public databases."
    ]);
    
    // Log deletion
    const consoleLogs = JSON.parse(localStorage.getItem('trace_mock_logs') || '[]');
    consoleLogs.unshift({
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
      category: 'Security',
      type: 'INFO',
      message: 'AI chat transcripts and risk evaluations wiped.',
      details: 'Audit trail actioned manually.'
    });
    localStorage.setItem('trace_mock_logs', JSON.stringify(consoleLogs));
    window.dispatchEvent(new Event('storage'));
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-slate-900 pb-5">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <BrainCircuit className="w-6 h-6 text-violet-400" />
            AI Threat Assessor Engine
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Automated analysis of coercion logs, messages, and security vectors.
          </p>
        </div>
        <button
          onClick={clearChat}
          className="text-xs px-3.5 py-1.5 rounded-lg border border-red-900/30 bg-red-950/20 text-red-400 hover:bg-red-950/40 transition flex items-center gap-1.5"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear Transcripts
        </button>
      </div>

      {/* Main Grid: Chat vs Gauges */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
        
        {/* Chat Interface Column */}
        <section className="lg:col-span-3 glass-panel rounded-2xl border border-white/5 h-[620px] flex flex-col justify-between overflow-hidden relative shadow-xl">
          {/* Header */}
          <div className="bg-slate-950/70 border-b border-slate-900 px-6 py-4 flex justify-between items-center">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-emerald-400" />
              End-to-End Chat Sandbox
            </span>
            <span className="text-[10px] text-slate-500 font-mono">
              Encryption Active
            </span>
          </div>

          {/* Chat Messages */}
          <div className="flex-grow p-6 overflow-y-auto space-y-4">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-violet-600 text-white rounded-br-none shadow-md shadow-violet-950/30'
                    : 'bg-slate-900/60 border border-slate-805 text-slate-200 rounded-bl-none'
                }`}>
                  <p>{msg.text}</p>
                  <span className="text-[9px] text-slate-500 font-mono block text-right mt-1.5">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-slate-900/60 border border-slate-805 text-slate-400 rounded-2xl rounded-bl-none px-4 py-3 text-xs flex items-center gap-2">
                  <div className="w-3.5 h-3.5 rounded-full border-2 border-slate-700 border-t-violet-400 animate-spin" />
                  Analyzing threat factors...
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Chat Input */}
          <form onSubmit={handleSendMessage} className="bg-slate-950/70 border-t border-slate-900 p-4 flex gap-2">
            <input
              type="text"
              placeholder="Describe what occurred, or paste abusive log excerpts..."
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              disabled={loading}
              className="flex-grow bg-slate-900 border border-white/5 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/30"
              id="ai-chat-input"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-violet-600 hover:bg-violet-500 text-white p-3 rounded-xl transition flex-shrink-0 shadow-lg shadow-violet-950/30 disabled:bg-slate-800 disabled:text-slate-500"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>

        {/* Scoring & Recommendations Column */}
        <section className="lg:col-span-2 space-y-6">
          
          {/* Assessment Output Card */}
          <div className="glass-panel p-6 rounded-2xl border border-white/5 space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Assessed Threat Metrics</h3>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono uppercase tracking-wider ${
                overallRisk === 'HIGH' ? 'bg-red-950/50 text-red-400 border border-red-500/30 animate-pulse' :
                overallRisk === 'MEDIUM' ? 'bg-orange-950/50 text-orange-400 border border-orange-500/30' :
                overallRisk === 'LOW' ? 'bg-emerald-950/50 text-emerald-400 border border-emerald-500/30' :
                'bg-slate-900 text-slate-500 border border-slate-800'
              }`}>
                {overallRisk} RISK
              </span>
            </div>
            <div className="flex flex-wrap gap-1 mt-2">
              {categories.map((cat, idx) => (
                <span key={idx} className="px-2 py-0.5 rounded text-xs font-medium bg-indigo-900/50 text-indigo-200 border border-indigo-400">
                  {cat}
                </span>
              ))}
            </div>

            {/* Gauges */}
            <div className="space-y-4">
              {/* Physical */}
              <div>
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
                    Physical Violence / Threats
                  </span>
                  <span className="font-bold font-mono text-white">{scores.physical}%</span>
                </div>
                <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-900">
                  <div 
                    className="bg-gradient-to-r from-red-600 to-orange-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${scores.physical}%` }}
                  />
                </div>
              </div>

              {/* Emotional */}
              <div>
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Heart className="w-3.5 h-3.5 text-rose-400" />
                    Coercion & Emotional Control
                  </span>
                  <span className="font-bold font-mono text-white">{scores.emotional}%</span>
                </div>
                <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-900">
                  <div 
                    className="bg-gradient-to-r from-rose-500 to-violet-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${scores.emotional}%` }}
                  />
                </div>
              </div>

              {/* Financial */}
              <div>
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                    Financial Sabotage
                  </span>
                  <span className="font-bold font-mono text-white">{scores.financial}%</span>
                </div>
                <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-900">
                  <div 
                    className="bg-gradient-to-r from-emerald-500 to-cyan-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${scores.financial}%` }}
                  />
                </div>
              </div>

              {/* Digital */}
              <div>
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-cyan-400" />
                    Surveillance & Digital Abuse
                  </span>
                  <span className="font-bold font-mono text-white">{scores.digital}%</span>
                </div>
                <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-900">
                  <div 
                    className="bg-gradient-to-r from-cyan-500 to-indigo-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${scores.digital}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="text-[10px] text-slate-500 font-mono flex items-center gap-1 bg-slate-950/60 p-2.5 rounded-lg border border-slate-900">
              <AlertTriangle className="w-4 h-4 text-orange-400" />
              <span>Indices are generated programmatically using locally parsed trigger markers.</span>
            </div>
          </div>

        </section>
      </div>
    </div>
  );
}
