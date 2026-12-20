/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { BookOpen, Compass, Sparkles, Send, ChevronDown, ChevronUp, BookMarked, MessageSquare, Shield, HelpCircle, RefreshCw, ExternalLink, Info } from 'lucide-react';
import { AdminConsole } from './components/AdminConsole';
import { WebSource, PRINCIPLES_GUIDE } from './utils/ramayanaData';
import { cleanAssistantReply } from './utils/replySanitizer';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: { title: string; url: string; book: string; fetchNote?: string }[];
  timestamp: string;
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(window.location.pathname);
  const [customSources, setCustomSources] = useState<WebSource[]>([]);
  
  // App state
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: cleanAssistantReply(`Namaste. I am **Vachaspati**, your guide to Valmiki's Rámáyan and the timeless wisdom of the *Principles Guide* (*Samatva*, *Satyam*, *Dhairya*, *Kshama*, and right action).\n\nSelect a Book filter or response style above, explore our starter prompts for epic lore or life dilemmas, or ask any question regarding Ráma, Sítá, Lakshmana, Hanuman, and the eternal journey of dharma.`),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputQuery, setInputQuery] = useState<string>("");
  const [bookFilter, setBookFilter] = useState<string>("ALL");
  const [responseStyle, setResponseStyle] = useState<"structured" | "conversational">("structured");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'qa' | 'dilemmas' | 'principles'>('qa');
  const [expandedSources, setExpandedSources] = useState<Record<string, boolean>>({});

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        window.history.pushState({}, '', '/studio-admin');
        setCurrentPath('/studio-admin');
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    if (window.location.hash === '#/studio-admin' || window.location.pathname === '/studio-admin') {
      setCurrentPath('/studio-admin');
    }

    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  const handleSendMessage = async (queryText?: string) => {
    const q = queryText || inputQuery;
    if (!q.trim() || isGenerating) return;

    const userMsg: Message = {
      id: `user_${Date.now()}`,
      role: 'user',
      content: q,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!queryText) setInputQuery("");
    setIsGenerating(true);

    const assistantMsgId = `assistant_${Date.now()}`;
    const initialAssistantMsg: Message = {
      id: assistantMsgId,
      role: 'assistant',
      content: "",
      sources: [],
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, initialAssistantMsg]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: q,
          bookFilter,
          responseStyle,
          customSources
        })
      });

      const sourcesHeader = response.headers.get("X-Vachaspati-Sources");
      let parsedSources = [];
      if (sourcesHeader) {
        try {
          parsedSources = JSON.parse(sourcesHeader);
        } catch (e) {
          console.error("Failed to parse sources header", e);
        }
      }

      if (!response.ok) {
        const errData = await response.json().catch(() => ({ error: "Failed to generate response" }));
        throw new Error(errData.error || "Failed to generate response");
      }

      const contentType = response.headers.get("Content-Type") || "";

      if (contentType.includes("application/json")) {
        const data = await response.json();
        setMessages(prev => prev.map(m => m.id === assistantMsgId ? {
          ...m,
          content: cleanAssistantReply(data.text || data.error || "No response received."),
          sources: data.sources || parsedSources
        } : m));
      } else if (response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let accumulatedText = "";
        let buffer = "";

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed.startsWith("data:")) {
              const jsonStr = trimmed.replace("data:", "").trim();
              if (jsonStr === "[DONE]") continue;
              try {
                const parsed = JSON.parse(jsonStr);
                if (parsed.error) {
                  accumulatedText += parsed.error;
                } else {
                  const delta = parsed.choices?.[0]?.delta;
                  const contentDelta = delta?.content || "";
                  if (contentDelta) {
                    accumulatedText += contentDelta;
                  }
                }
                const sanitized = cleanAssistantReply(accumulatedText);
                setMessages(prev => prev.map(m => m.id === assistantMsgId ? {
                  ...m,
                  content: sanitized,
                  sources: parsedSources
                } : m));
              } catch (e) {
                if (jsonStr && jsonStr !== "[DONE]") {
                  accumulatedText += jsonStr;
                  const sanitized = cleanAssistantReply(accumulatedText);
                  setMessages(prev => prev.map(m => m.id === assistantMsgId ? {
                    ...m,
                    content: sanitized,
                    sources: parsedSources
                  } : m));
                }
              }
            }
          }
        }
      }

    } catch (err: any) {
      setMessages(prev => prev.map(m => m.id === assistantMsgId ? {
        ...m,
        content: cleanAssistantReply(`Vachaspati is currently unable to reach the AI gateway. Please verify your Cloudflare API token or try again shortly. (${err.message})`)
      } : m));
    } finally {
      setIsGenerating(false);
    }
  };

  const renderMarkdown = (content: string) => {
    const cleaned = cleanAssistantReply(content);
    const lines = cleaned.split("\n");
    return lines.map((line, idx) => {
      if (line.startsWith("### ")) {
        return <h3 key={idx} className="font-serif font-bold text-base mt-3 mb-1 text-[#2c241d]">{line.replace("### ", "")}</h3>;
      }
      if (line.startsWith("## ")) {
        return <h2 key={idx} className="font-serif font-bold text-lg mt-4 mb-2 text-[#2c241d]">{line.replace("## ", "")}</h2>;
      }
      if (line.startsWith("- ")) {
        return <li key={idx} className="ml-4 list-disc my-1 text-[#5a5046]">{line.replace("- ", "")}</li>;
      }
      const parts = line.split(/(\*\*.*?\*\*|\*.*?\*)/g);
      return (
        <p key={idx} className="my-1.5 leading-relaxed text-[#2c241d]">
          {parts.map((part, pIdx) => {
            if (part.startsWith("**") && part.endsWith("**")) {
              return <strong key={pIdx} className="font-semibold">{part.slice(2, -2)}</strong>;
            }
            if (part.startsWith("*") && part.endsWith("*")) {
              return <em key={pIdx} className="italic">{part.slice(1, -1)}</em>;
            }
            return part;
          })}
        </p>
      );
    });
  };

  if (currentPath === '/studio-admin' || window.location.hash === '#/studio-admin') {
    return (
      <AdminConsole
        onBack={() => {
          window.history.pushState({}, '', '/');
          setCurrentPath('/');
        }}
        customSources={customSources}
        setCustomSources={setCustomSources}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#faf8f5] text-[#2c241d] flex flex-col font-sans">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-[#faf8f5]/90 backdrop-blur-md border-b border-[#e6dfd5] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-8">
          <div className="flex items-center gap-3 whitespace-nowrap shrink-0">
            <div className="w-9 h-9 rounded-xl bg-[#2c241d] text-[#f7f5f0] flex items-center justify-center font-serif font-bold text-lg shadow-sm">
              व
            </div>
            <div>
              <span className="text-lg font-bold font-serif tracking-tight text-[#2c241d] block">
                Vachaspati
              </span>
              <span className="text-[10px] text-[#786d61] uppercase tracking-wider block -mt-0.5">
                Valmiki Rámáyan Guide
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#5a5046]">
            <button onClick={() => setActiveTab('qa')} className={`hover:text-[#2c241d] transition-colors whitespace-nowrap shrink-0 ${activeTab === 'qa' ? 'text-[#2c241d] font-semibold underline underline-offset-4' : ''}`}>
              Explore Epic
            </button>
            <button onClick={() => setActiveTab('dilemmas')} className={`hover:text-[#2c241d] transition-colors whitespace-nowrap shrink-0 ${activeTab === 'dilemmas' ? 'text-[#2c241d] font-semibold underline underline-offset-4' : ''}`}>
              Dharmic Guidance
            </button>
            <button onClick={() => setActiveTab('principles')} className={`hover:text-[#2c241d] transition-colors whitespace-nowrap shrink-0 ${activeTab === 'principles' ? 'text-[#2c241d] font-semibold underline underline-offset-4' : ''}`}>
              Principles Guide
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <select
              value={bookFilter}
              onChange={(e) => setBookFilter(e.target.value)}
              className="px-3 py-1.5 bg-white border border-[#e6dfd5] rounded-xl text-xs font-medium text-[#2c241d] focus:outline-none focus:ring-1 focus:ring-[#8b5cf6]"
            >
              <option value="ALL">All Books (I–VI)</option>
              <option value="Invocation">Invocation & Overview</option>
              <option value="Book I">Book I: Bala Kanda</option>
              <option value="Book II">Book II: Ayodhya Kanda</option>
              <option value="Book III">Book III: Aranya Kanda</option>
              <option value="Book IV">Book IV: Kishkindha Kanda</option>
              <option value="Book V">Book V: Sundara Kanda</option>
              <option value="Book VI">Book VI: Yuddha Kanda</option>
              <option value="Appendix">Appendix</option>
            </select>

            <div className="hidden sm:flex items-center bg-[#f0eae1] p-1 rounded-xl">
              <button
                onClick={() => setResponseStyle("structured")}
                className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${responseStyle === "structured" ? 'bg-white text-[#2c241d] shadow-sm' : 'text-[#786d61] hover:text-[#2c241d]'}`}
              >
                Structured
              </button>
              <button
                onClick={() => setResponseStyle("conversational")}
                className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${responseStyle === "conversational" ? 'bg-white text-[#2c241d] shadow-sm' : 'text-[#786d61] hover:text-[#2c241d]'}`}
              >
                Conversational
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8 flex flex-col gap-6">
        {activeTab === 'principles' ? (
          <div className="space-y-6">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-[#e6dfd5] space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-amber-100 text-amber-800 rounded-2xl">
                  <BookMarked className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold font-serif">Principles Guide Routing Framework</h1>
                  <p className="text-sm text-[#786d61]">Core ethical pillars anchoring Vachaspati's wisdom and guidance.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                {PRINCIPLES_GUIDE.map((item) => (
                  <div key={item.id} className="p-6 bg-[#faf8f5] border border-[#e6dfd5] rounded-2xl space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold font-serif text-[#2c241d]">{item.title}</h3>
                      <span className="text-xs px-2.5 py-1 bg-amber-100 text-amber-800 rounded-full font-semibold">{item.sanskritTerm}</span>
                    </div>
                    <p className="text-sm text-[#5a5046]">{item.description}</p>
                    <div className="p-3 bg-white rounded-xl border border-[#e6dfd5]/80 text-xs text-[#786d61] italic">
                      "{item.ramayanaExample}" — {item.cantoRef}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col space-y-6">
            {messages.length <= 1 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-[#e6dfd5] space-y-4 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-violet-50 text-violet-700 rounded-full text-xs font-semibold">
                      <Compass className="w-3.5 h-3.5" /> Explore the Epic (Q&A)
                    </div>
                    <h2 className="text-xl font-bold font-serif">Unravel Valmiki's Lore</h2>
                    <p className="text-xs text-[#786d61]">
                      Ask about characters, cantos, vows, celestial weapons, or key narrative turns across all six books.
                    </p>
                  </div>
                  <div className="space-y-2 pt-2">
                    {[
                      "What led to Daśaratha's fateful oath and Ráma's exile?",
                      "How did Hanuman discover Sítá in Áśoka grove?",
                      "Describe the meeting between Ráma and Viśvámitra in Book I."
                    ].map((prompt, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSendMessage(prompt)}
                        className="w-full text-left p-3 bg-[#faf8f5] hover:bg-[#f0eae1] rounded-xl text-xs font-medium text-[#2c241d] transition-colors border border-[#e6dfd5]/60 flex items-center justify-between group"
                      >
                        <span>{prompt}</span>
                        <Sparkles className="w-3.5 h-3.5 text-[#8b5cf6] opacity-0 group-hover:opacity-100 transition-opacity" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-white p-6 rounded-3xl shadow-sm border border-[#e6dfd5] space-y-4 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-50 text-amber-800 rounded-full text-xs font-semibold">
                      <Sparkles className="w-3.5 h-3.5" /> Seek Dharmic Guidance
                    </div>
                    <h2 className="text-xl font-bold font-serif">Life Dilemmas & Reflection</h2>
                    <p className="text-xs text-[#786d61]">
                      Receive compassionate perspective rooted in *Samatva*, *Dhairya*, and *Tyaga* for modern challenges.
                    </p>
                  </div>
                  <div className="space-y-2 pt-2">
                    {[
                      "How do I maintain equanimity (Samatva) amidst sudden betrayal or career loss?",
                      "How can I summon inner strength when facing seemingly insurmountable obstacles?",
                      "What does Valmiki teach about duty versus personal desire?"
                    ].map((prompt, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSendMessage(prompt)}
                        className="w-full text-left p-3 bg-[#faf8f5] hover:bg-[#f0eae1] rounded-xl text-xs font-medium text-[#2c241d] transition-colors border border-[#e6dfd5]/60 flex items-center justify-between group"
                      >
                        <span>{prompt}</span>
                        <Sparkles className="w-3.5 h-3.5 text-amber-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Chat Messages Stream */}
            <div className="space-y-6">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div className={`max-w-3xl w-full p-6 rounded-3xl shadow-sm border ${
                    msg.role === 'user'
                      ? 'bg-[#2c241d] text-[#f7f5f0] border-[#2c241d] ml-auto'
                      : 'bg-white text-[#2c241d] border-[#e6dfd5]'
                  }`}>
                    <div className="flex items-center justify-between mb-3 pb-2 border-b border-current/10">
                      <div className="flex items-center gap-2 font-serif font-bold text-sm">
                        {msg.role === 'user' ? (
                          <><span>Seeker</span></>
                        ) : (
                          <>
                            <span className="w-6 h-6 rounded-full bg-[#8b5cf6]/10 text-[#8b5cf6] flex items-center justify-center text-xs">व</span>
                            <span>Vachaspati Guide</span>
                          </>
                        )}
                      </div>
                      <span className="text-[10px] opacity-70">{msg.timestamp}</span>
                    </div>

                    <div className="prose prose-sm max-w-none text-sm leading-relaxed font-sans">
                      {msg.role === 'assistant' ? renderMarkdown(msg.content) : <p>{msg.content}</p>}
                    </div>

                    {/* Fetched Web Sources & Citations Drawer */}
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-[#e6dfd5]">
                        <button
                          onClick={() => setExpandedSources(prev => ({ ...prev, [msg.id]: !prev[msg.id] }))}
                          className="flex items-center justify-between w-full text-xs font-semibold text-[#5a5046] hover:text-[#2c241d] transition-colors"
                        >
                          <span className="flex items-center gap-1.5">
                            <Info className="w-4 h-4 text-[#8b5cf6]" /> Fetched Web Sources & Citations ({msg.sources.length})
                          </span>
                          {expandedSources[msg.id] ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>

                        {expandedSources[msg.id] && (
                          <div className="mt-3 space-y-2">
                            {msg.sources.map((src, idx) => (
                              <div key={idx} className="p-3 bg-[#faf8f5] rounded-xl border border-[#e6dfd5] text-xs space-y-1">
                                <div className="flex items-center justify-between">
                                  <span className="font-bold text-[#2c241d]">{src.title}</span>
                                  <span className="px-2 py-0.5 bg-violet-100 text-violet-800 rounded font-medium text-[10px]">{src.book}</span>
                                </div>
                                <a href={src.url} target="_blank" rel="noopener noreferrer" className="text-[#8b5cf6] hover:underline flex items-center gap-1 truncate">
                                  {src.url} <ExternalLink className="w-3 h-3 shrink-0" />
                                </a>
                                {src.fetchNote && <p className="text-[11px] text-[#786d61] italic">{src.fetchNote}</p>}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          </div>
        )}
      </main>

      {/* Input Footer Bar */}
      <footer className="sticky bottom-0 z-30 bg-[#faf8f5]/90 backdrop-blur-md border-t border-[#e6dfd5] p-4">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            placeholder="Ask Vachaspati about Valmiki's Rámáyan or seek dharmic guidance..."
            disabled={isGenerating}
            className="flex-1 px-5 py-3.5 bg-white border border-[#e6dfd5] rounded-2xl text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-[#8b5cf6]/30 focus:border-[#8b5cf6] disabled:opacity-50"
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={isGenerating || !inputQuery.trim()}
            className="px-6 py-3.5 bg-[#2c241d] text-white rounded-2xl font-medium text-sm hover:bg-[#3d332a] transition-colors shadow-md disabled:opacity-50 flex items-center gap-2 shrink-0"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Searching...</span>
              </>
            ) : (
              <>
                <span>Ask Vachaspati</span>
                <Send className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </footer>
    </div>
  );
}
