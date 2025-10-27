import React, { useState, useRef, useEffect } from "react";
import { Building2, Send, X, Maximize2, Minimize2, Image, Trash2, RotateCcw, Sparkles } from "lucide-react";

export default function ChatBot() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    { role: "assistant", content: "¡Hola! 👋 Soy tu asistente IA. ¿En qué puedo ayudarte hoy?" }
  ]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  const [sessionId] = useState(() => `session_${Math.random().toString(36).substring(2, 12)}`);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  async function sendMessage(userText) {
    if (!userText.trim()) return;
    setMessages(m => [...m, { role: "user", content: userText }]);
    setInput("");
    setLoading(true);
    setIsTyping(true);

    try {
      const res = await fetch("https://francovg124.app.n8n.cloud/webhook/80d66185-d276-40ae-810a-42e97b249d42/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatInput: userText, sessionId }),
      });

      if (res.ok) {
        const data = await res.json();
        const reply = data.output || data.reply || data.message || "Respuesta recibida";
        await new Promise(r => setTimeout(r, 400));
        setMessages(m => [...m, { role: "assistant", content: reply }]);
      } else {
        throw new Error("Servidor no disponible");
      }
    } catch (err) {
      console.warn("⚠️ Error:", err.message);
      setMessages(m => [...m, { 
        role: "assistant", 
        content: "Lo siento, estoy teniendo problemas de conexión. Por favor, intenta nuevamente." 
      }]);
    } finally {
      setLoading(false);
      setIsTyping(false);
    }
  }

  async function generarImagen() {
    if (!input.trim()) return alert("Escribe una descripción primero.");
    setMessages(m => [...m, { role: "user", content: `🖼️ Generar imagen: ${input}` }]);
    const prompt = input;
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("http://127.0.0.1:5000/generar_imagen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      if (res.ok && data.image_url) {
        setMessages(m => [...m, { role: "assistant", content: "✨ Aquí está tu imagen:", image: data.image_url }]);
      } else {
        throw new Error(data.error || "Error");
      }
    } catch (err) {
      console.error("⚠️ Error imagen:", err.message);
      setMessages(m => [...m, { role: "assistant", content: "❌ No pude generar la imagen." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <style>{`
        @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
        @keyframes pulse-glow { 0%, 100% { box-shadow: 0 0 20px rgba(6,182,212,0.4); } 50% { box-shadow: 0 0 40px rgba(6,182,212,0.7); } }
        @keyframes gradient-shift { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }
        @keyframes slide-up { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes shimmer { 0% { background-position: -200% center; } 100% { background-position: 200% center; } }
        .animate-float { animation: float 3s ease-in-out infinite; }
        .animate-pulse-glow { animation: pulse-glow 2s ease-in-out infinite; }
        .animate-gradient { background-size: 200% 200%; animation: gradient-shift 3s ease infinite; }
        .animate-slide-up { animation: slide-up 0.4s ease-out; }
        .message-bubble { transition: all 0.3s ease; }
        .message-bubble:hover { transform: scale(1.02); }
        .glass-effect { backdrop-filter: blur(12px); background: rgba(255,255,255,0.95); }
        .gradient-border { border: 2px solid transparent; background: linear-gradient(white,white) padding-box, linear-gradient(135deg,#06b6d4,#3b82f6,#8b5cf6) border-box; }
        .shimmer { background: linear-gradient(90deg,transparent,rgba(255,255,255,0.3),transparent); background-size: 200% 100%; animation: shimmer 2s infinite; }
      `}</style>

      <div className="fixed bottom-6 right-6 z-50">
        {!isOpen && (
          <button
            onClick={() => setIsOpen(true)}
            className="group relative bg-gradient-to-br from-cyan-500 via-blue-500 to-purple-600 text-white rounded-full shadow-2xl hover:shadow-cyan-500/50 transition-all duration-500 hover:scale-110 p-5 flex items-center gap-3 animate-float animate-pulse-glow overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 opacity-0 group-hover:opacity-100 animate-gradient transition-opacity duration-500"></div>
            <Building2 className="w-7 h-7 relative z-10 drop-shadow-lg" />
            <span className="font-bold text-lg pr-2 relative z-10 drop-shadow-md">Chat IA</span>
            <Sparkles className="w-5 h-5 absolute -top-1 -right-1 text-yellow-300 animate-pulse" />
          </button>
        )}

        {isOpen && (
          <div className={`glass-effect rounded-3xl shadow-2xl transition-all duration-500 flex flex-col overflow-hidden border-2 border-cyan-200/50 animate-slide-up ${isExpanded ? "w-[550px] h-[700px]" : "w-[420px] h-[600px]"}`}>
            <div className="relative bg-gradient-to-br from-cyan-500 via-blue-600 to-purple-600 animate-gradient p-5 flex items-center justify-between text-white overflow-hidden">
              <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(255,255,255,0.2) 0%, transparent 50%)' }}></div>
              
              <div className="flex items-center gap-3 relative z-10">
                <div className="bg-white/20 backdrop-blur-sm p-2 rounded-xl shadow-lg">
                  <Building2 className="w-7 h-7 drop-shadow-lg" />
                </div>
                <div>
                  <h3 className="font-bold text-xl tracking-tight">Astra IA</h3>
                  <p className="text-xs text-cyan-100 font-medium">Asistente Virtual</p>
                </div>
              </div>
              
              <div className="flex gap-2 relative z-10">
                <button onClick={() => { setMessages([{ role: "assistant", content: "Nueva sesión. ¡Hola! 👋" }]); }} className="hover:bg-white/20 p-2.5 rounded-xl transition-all duration-300 hover:scale-110 group" title="Nueva sesión">
                  <RotateCcw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
                </button>
                <button onClick={() => setMessages([{ role: "assistant", content: "Chat limpiado. ¿En qué puedo ayudarte? 😊" }])} className="hover:bg-white/20 p-2.5 rounded-xl transition-all duration-300 hover:scale-110 group" title="Limpiar">
                  <Trash2 className="w-5 h-5 group-hover:rotate-12 transition-transform duration-300" />
                </button>
                <button onClick={() => setIsExpanded(!isExpanded)} className="hover:bg-white/20 p-2.5 rounded-xl transition-all duration-300 hover:scale-110">
                  {isExpanded ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
                </button>
                <button onClick={() => setIsOpen(false)} className="hover:bg-red-500/30 p-2.5 rounded-xl transition-all duration-300 hover:scale-110 hover:rotate-90">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-gradient-to-b from-cyan-50/30 via-blue-50/20 to-purple-50/30">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"} animate-slide-up`}>
                  {m.role === "assistant" && (
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-500 flex items-center justify-center mr-3 flex-shrink-0 shadow-xl transform hover:scale-110 transition-transform duration-300">
                      <Building2 className="w-5 h-5 text-white drop-shadow-lg" />
                    </div>
                  )}
                  
                  <div className={`message-bubble max-w-[80%] p-4 rounded-3xl shadow-lg ${
                    m.role === "user"
                      ? "bg-gradient-to-br from-cyan-600 via-blue-600 to-purple-600 text-white rounded-br-md shadow-cyan-500/30"
                      : "glass-effect text-gray-800 rounded-bl-md border-2 border-cyan-100/50 shadow-blue-200/50"
                  }`}>
                    <div className="text-sm leading-relaxed whitespace-pre-line font-medium">{m.content}</div>
                    {m.image && (
                      <div className="mt-3 rounded-2xl overflow-hidden shadow-xl border-2 border-white/50 transform hover:scale-105 transition-transform duration-300">
                        <img src={m.image} alt="IA" className="w-full object-cover" />
                      </div>
                    )}
                  </div>
                  
                  {m.role === "user" && (
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-slate-500 to-slate-700 flex items-center justify-center ml-3 flex-shrink-0 shadow-xl text-white font-bold text-sm transform hover:scale-110 transition-transform duration-300">
                      TÚ
                    </div>
                  )}
                </div>
              ))}
              
              {isTyping && (
                <div className="flex justify-start animate-slide-up">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-500 flex items-center justify-center mr-3 shadow-xl">
                    <Building2 className="w-5 h-5 text-white animate-pulse" />
                  </div>
                  <div className="glass-effect p-4 rounded-3xl rounded-bl-md shadow-lg border-2 border-cyan-100/50">
                    <div className="flex gap-1.5">
                      <div className="w-2.5 h-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                      <div className="w-2.5 h-2.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                      <div className="w-2.5 h-2.5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            <div className="p-4 glass-effect border-t-2 border-cyan-200/50 flex gap-2 items-end">
              <div className="flex-1 relative">
                <input
                  ref={inputRef}
                  className="w-full gradient-border rounded-2xl px-5 py-3.5 focus:outline-none focus:shadow-xl transition-all duration-300 text-sm placeholder:text-gray-400 font-medium"
                  placeholder="Escribe tu mensaje aquí..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => { if(e.key === "Enter" && !e.shiftKey){ e.preventDefault(); sendMessage(input); }}}
                  disabled={loading}
                />
              </div>
              
              <button
                onClick={() => sendMessage(input)}
                className="bg-gradient-to-br from-cyan-500 via-blue-600 to-purple-600 text-white p-3.5 rounded-2xl hover:shadow-2xl hover:shadow-cyan-500/50 transition-all duration-300 flex-shrink-0 disabled:opacity-50 hover:scale-110 group relative overflow-hidden"
                disabled={loading}
              >
                <div className="absolute inset-0 shimmer opacity-0 group-hover:opacity-100"></div>
                <Send className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300 relative z-10" />
              </button>
              
              <button
                onClick={generarImagen}
                className="bg-gradient-to-br from-purple-500 via-pink-500 to-rose-500 text-white p-3.5 rounded-2xl hover:shadow-2xl hover:shadow-purple-500/50 transition-all duration-300 flex-shrink-0 disabled:opacity-50 hover:scale-110 group relative overflow-hidden"
                disabled={loading}
              >
                <div className="absolute inset-0 shimmer opacity-0 group-hover:opacity-100"></div>
                <Image className="w-5 h-5 group-hover:rotate-12 transition-transform duration-300 relative z-10" />
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}