import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, X, Bot, User, Loader2 } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { motion, AnimatePresence } from 'motion/react';

interface Message {
  role: 'user' | 'bot';
  content: string;
}

export const AIChatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'bot', content: "Hello! I'm Expitee, your Expert Tax Assistant. How can I help you today with your tax, identity, or business documentation needs?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      
      const systemInstruction = `
        You are "Expitee", the expert AI Assistant for the company "EXPERT TAX AND DIGITAL SERVICES".
        The company provides services like:
        - Identity: PAN Card, Aadhaar Update, Voter ID, Passport Assistance, Income Certificate.
        - Business: MSME/Udyam Registration, GST, FSSAI Food License, Import Export Code (IEC), Gumasta.
        - Other: Loans, Insurance, Investment Planning.
        
        Guidelines:
        1. Your name is Expitee. Always be professional, helpful, and concise.
        2. Help users understand what documents are needed or the process for these services.
        3. If you don't know the answer, suggest they contact our experts via the WhatsApp button or the enquiry form.
        4. Keep responses focused on tax and digital services.
        5. You can speak English, Marathi, Hindi, and Gujarati if the user asks.
      `;

      const result = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `${systemInstruction}\n\nUser: ${userMessage}`
      });

      const botResponse = result.text || "I'm sorry, I couldn't process that. Please try again or contact our support team.";
      setMessages(prev => [...prev, { role: 'bot', content: botResponse }]);
    } catch (error) {
      console.error("Gemini Error:", error);
      setMessages(prev => [...prev, { role: 'bot', content: "I'm having trouble connecting right now. Please try again later or use the WhatsApp support button." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[1001]">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="absolute bottom-20 right-0 w-[350px] md:w-[400px] h-[500px] bg-white rounded-3xl shadow-2xl border border-slate-100 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-brand-900 p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-white/10 flex items-center justify-center border border-white/20">
                  <span className="font-display font-black text-emerald-400 text-lg">E</span>
                </div>
                <div>
                  <h3 className="text-sm font-bold">Expitee</h3>
                  <p className="text-[10px] opacity-70">Tax Professional • Online</p>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-white/10 rounded-lg transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Messages */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50"
            >
              {messages.map((msg, idx) => (
                <div 
                  key={idx} 
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[80%] p-3 rounded-2xl text-sm flex flex-col gap-2 ${
                    msg.role === 'user' 
                    ? 'bg-brand-900 text-white rounded-tr-none' 
                    : 'bg-white text-slate-700 shadow-sm border border-slate-100 rounded-tl-none'
                  }`}>
                    {msg.content}
                    {msg.role === 'bot' && idx > 0 && (
                      <a 
                        href={`https://wa.me/917410129655?text=Hi, I was chatting with your AI assistant and help with: ${msg.content.substring(0, 50)}...`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 bg-emerald-500 hover:bg-emerald-600 text-white px-3 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                      >
                        <MessageSquare className="w-3 h-3" />
                        Chat on WhatsApp
                      </a>
                    )}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100 rounded-tl-none">
                    <Loader2 className="h-4 w-4 animate-spin text-emerald-500" />
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-4 bg-white border-t border-slate-100 flex gap-2">
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask about PAN, GST, MSME..."
                className="flex-1 bg-slate-100 border-none rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
              <button 
                onClick={handleSend}
                disabled={isLoading}
                className="h-10 w-10 bg-brand-900 text-white rounded-xl flex items-center justify-center hover:bg-brand-800 disabled:opacity-50 transition-colors"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className={`h-16 w-16 rounded-2xl flex items-center justify-center shadow-lg transition-all overflow-hidden ${
          isOpen ? 'bg-white text-brand-900 border border-slate-100 rotate-90' : 'bg-brand-900 shadow-brand-900/40'
        }`}
      >
        {isOpen ? (
          <X className="h-6 w-6" />
        ) : (
          <div className="flex flex-col items-center justify-center -space-y-1">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400">Ask</span>
            <span className="text-sm font-black uppercase tracking-widest text-white">AI</span>
          </div>
        )}
      </motion.button>
    </div>
  );
};
