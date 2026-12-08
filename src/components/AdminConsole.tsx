import React, { useState, useEffect } from 'react';
import { normalizeSanskritText } from '../utils/sanskrit';
import { DEFAULT_WEB_SOURCES, PRINCIPLES_GUIDE, WebSource } from '../utils/ramayanaData';
import { Shield, Key, Search, Database, BookOpen, Plus, Trash2, ArrowLeft, CheckCircle2 } from 'lucide-react';

interface AdminConsoleProps {
  onBack: () => void;
  customSources: WebSource[];
  setCustomSources: React.Dispatch<React.SetStateAction<WebSource[]>>;
}

export function AdminConsole({ onBack, customSources, setCustomSources }: AdminConsoleProps) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [passkeyInput, setPasskeyInput] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");

  // Sanskrit inspector state
  const [inspectorInput, setInspectorInput] = useState<string>("Ráma & Viśvámitra's Journey [1]");
  
  // New source form state
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [newBook, setNewBook] = useState("Book I");
  const [newDesc, setNewDesc] = useState("");
  const [newContent, setNewContent] = useState("");
  const [successNotice, setSuccessNotice] = useState("");

  useEffect(() => {
    const unlocked = sessionStorage.getItem("vachaspati_admin_unlocked");
    if (unlocked === "true") {
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const correctPasskey = "vachaspati-admin-2026";
    if (passkeyInput === correctPasskey) {
      setIsAuthenticated(true);
      sessionStorage.setItem("vachaspati_admin_unlocked", "true");
      setErrorMsg("");
    } else {
      setErrorMsg("Incorrect passkey. Default preview passkey is vachaspati-admin-2026");
    }
  };

  const handleAddSource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newContent) return;
    const newSrc: WebSource = {
      id: `custom_${Date.now()}`,
      title: newTitle,
      url: newUrl || "https://example.com/ramayana-source",
      book: newBook,
      description: newDesc,
      content: newContent,
    };
    const updated = [...customSources, newSrc];
    setCustomSources(updated);
    setNewTitle("");
    setNewUrl("");
    setNewDesc("");
    setNewContent("");
    setSuccessNotice("Custom web source added successfully.");
    setTimeout(() => setSuccessNotice(""), 3000);
  };

  const handleDeleteSource = (id: string) => {
    setCustomSources(customSources.filter(s => s.id !== id));
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#f7f5f0] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-[#e6dfd5] p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-[#8b5cf6]/10 text-[#8b5cf6] rounded-xl">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold font-serif text-[#2c241d]">Vachaspati Studio Admin</h1>
              <p className="text-xs text-[#786d61]">Secured Editorial & Configuration Console</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#5a5046] uppercase tracking-wider mb-2">
                Admin Passkey
              </label>
              <div className="relative">
                <Key className="absolute left-3.5 top-3.5 w-4 h-4 text-[#786d61]" />
                <input
                  type="password"
                  value={passkeyInput}
                  onChange={(e) => setPasskeyInput(e.target.value)}
                  placeholder="Enter passkey (vachaspati-admin-2026)"
                  className="w-full pl-10 pr-4 py-3 bg-[#faf8f5] border border-[#e6dfd5] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#8b5cf6]/30 focus:border-[#8b5cf6]"
                />
              </div>
              {errorMsg && <p className="mt-2 text-xs text-red-600 font-medium">{errorMsg}</p>}
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#2c241d] text-white rounded-xl font-medium text-sm hover:bg-[#3d332a] transition-colors shadow-md"
            >
              Unlock Console
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-[#e6dfd5] text-center">
            <button
              onClick={onBack}
              className="inline-flex items-center gap-2 text-xs text-[#786d61] hover:text-[#2c241d] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Return to Public Guide
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f5f0] text-[#2c241d] p-6 lg:p-12">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-[#e6dfd5]">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-[#8b5cf6]/10 text-[#8b5cf6] rounded-xl">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold font-serif">Vachaspati Studio Admin Console</h1>
              <p className="text-xs text-[#786d61]">Manage Sanskrit Normalization, Custom Web Sources, and Principles Guide</p>
            </div>
          </div>
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#f0eae1] text-[#2c241d] rounded-xl text-xs font-medium hover:bg-[#e6dfd5] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Exit Admin to Guide
          </button>
        </div>

        {successNotice && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> {successNotice}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Column 1: Sanskrit Normalization Inspector */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#e6dfd5] space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-[#e6dfd5]">
              <Search className="w-5 h-5 text-[#8b5cf6]" />
              <h2 className="text-lg font-bold font-serif">Sanskrit Normalization Inspector</h2>
            </div>
            <p className="text-xs text-[#786d61]">
              Test how `normalizeSanskritText` strips diacritics, punctuation, and footnotes for robust matching.
            </p>

            <div>
              <label className="block text-xs font-semibold text-[#5a5046] mb-1">Input Raw Query / Text</label>
              <textarea
                rows={3}
                value={inspectorInput}
                onChange={(e) => setInspectorInput(e.target.value)}
                className="w-full p-3 bg-[#faf8f5] border border-[#e6dfd5] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#8b5cf6]/30"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5a5046] mb-1">Normalized Output</label>
              <div className="p-3 bg-[#f7f5f0] border border-[#e6dfd5] rounded-xl font-mono text-xs text-[#2c241d] break-all">
                {normalizeSanskritText(inspectorInput) || "(empty)"}
              </div>
            </div>
          </div>

          {/* Column 2: Custom Web Sources Manager */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#e6dfd5] space-y-4 lg:col-span-2">
            <div className="flex items-center justify-between pb-3 border-b border-[#e6dfd5]">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-[#8b5cf6]" />
                <h2 className="text-lg font-bold font-serif">Custom Web Sources Manager</h2>
              </div>
              <span className="text-xs px-2.5 py-1 bg-[#f0eae1] rounded-full font-medium text-[#5a5046]">
                {DEFAULT_WEB_SOURCES.length + customSources.length} Total Sources
              </span>
            </div>

            <form onSubmit={handleAddSource} className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#faf8f5] p-4 rounded-xl border border-[#e6dfd5]">
              <div className="md:col-span-2 font-semibold text-xs text-[#5a5046] uppercase tracking-wider">Add New Web Source</div>
              <div>
                <input
                  type="text"
                  placeholder="Source Title"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full p-2.5 bg-white border border-[#e6dfd5] rounded-lg text-xs"
                  required
                />
              </div>
              <div>
                <input
                  type="url"
                  placeholder="Source URL (https://...)"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  className="w-full p-2.5 bg-white border border-[#e6dfd5] rounded-lg text-xs"
                />
              </div>
              <div>
                <select
                  value={newBook}
                  onChange={(e) => setNewBook(e.target.value)}
                  className="w-full p-2.5 bg-white border border-[#e6dfd5] rounded-lg text-xs"
                >
                  <option value="ALL">All Books / Invocation</option>
                  <option value="Book I">Book I (Bala Kanda)</option>
                  <option value="Book II">Book II (Ayodhya Kanda)</option>
                  <option value="Book III">Book III (Aranya Kanda)</option>
                  <option value="Book IV">Book IV (Kishkindha Kanda)</option>
                  <option value="Book V">Book V (Sundara Kanda)</option>
                  <option value="Book VI">Book VI (Yuddha Kanda)</option>
                  <option value="Appendix">Appendix / Uttara</option>
                </select>
              </div>
              <div>
                <input
                  type="text"
                  placeholder="Short Description"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full p-2.5 bg-white border border-[#e6dfd5] rounded-lg text-xs"
                />
              </div>
              <div className="md:col-span-2">
                <textarea
                  rows={2}
                  placeholder="Passage text / verse excerpt..."
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  className="w-full p-2.5 bg-white border border-[#e6dfd5] rounded-lg text-xs"
                  required
                />
              </div>
              <div className="md:col-span-2 flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#2c241d] text-white rounded-lg text-xs font-medium hover:bg-[#3d332a]"
                >
                  <Plus className="w-3.5 h-3.5" /> Save Custom Source
                </button>
              </div>
            </form>

            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {[...DEFAULT_WEB_SOURCES, ...customSources].map((src) => (
                <div key={src.id} className="p-3 bg-[#faf8f5] border border-[#e6dfd5] rounded-xl flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-xs text-[#2c241d]">{src.title}</h3>
                      <span className="text-[10px] px-2 py-0.5 bg-[#8b5cf6]/10 text-[#8b5cf6] rounded-md font-medium">{src.book}</span>
                    </div>
                    <p className="text-[11px] text-[#786d61] mt-1">{src.description || src.content.slice(0, 100) + "..."}</p>
                    <a href={src.url} target="_blank" rel="noopener noreferrer" className="text-[10px] text-[#8b5cf6] hover:underline mt-1 block truncate max-w-md">
                      {src.url}
                    </a>
                  </div>
                  {src.id.startsWith("custom_") && (
                    <button
                      onClick={() => handleDeleteSource(src.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors shrink-0"
                      title="Delete custom source"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Column 3: Principles Guide Viewer */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#e6dfd5] space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-[#e6dfd5]">
            <BookOpen className="w-5 h-5 text-[#8b5cf6]" />
            <h2 className="text-lg font-bold font-serif">Principles Guide Routing Framework</h2>
          </div>
          <p className="text-xs text-[#786d61]">
            Core ethical and spiritual principles embedded in Vachaspati's reasoning framework.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {PRINCIPLES_GUIDE.map((item) => (
              <div key={item.id} className="p-4 bg-[#faf8f5] border border-[#e6dfd5] rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-xs text-[#2c241d]">{item.title}</h3>
                  <span className="text-[10px] px-2 py-0.5 bg-amber-100 text-amber-800 rounded font-medium">{item.sanskritTerm}</span>
                </div>
                <p className="text-xs text-[#5a5046]">{item.description}</p>
                <div className="text-[11px] text-[#786d61] pt-2 border-t border-[#e6dfd5]/60 italic">
                  "{item.ramayanaExample}" — {item.cantoRef}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
