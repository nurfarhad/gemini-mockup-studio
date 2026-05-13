import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  Sparkles, 
  X, 
  MessageSquare, 
  Search, 
  Bot, 
  User, 
  Loader2,
  ChevronDown,
  Wand2
} from 'lucide-react';
import { Chat } from "@google/genai";
import { createChatSession } from '../services/geminiService';

interface Message {
  role: 'user' | 'model';
  text: string;
}

interface ChatBotProps {
  generatedImage: string | null;
  onUpdateSettings: (prompt: string) => void;
}

export const ChatBot: React.FC<ChatBotProps> = ({ generatedImage, onUpdateSettings }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: "systems online. i'm your creative co-pilot. i can refine prompts, analyze compositions, or generate new context vectors. how shall we begin?" }
  ]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const chatSessionRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      chatSessionRef.current = createChatSession();
    } catch (e) {
      console.error("Agent initialization failed", e);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  const handleToolCall = (functionCalls: any[]) => {
    for (const call of functionCalls) {
      if (call.name === "updatePromptInstructions" && call.args) {
         const newPrompt = call.args.instructions;
         onUpdateSettings(newPrompt);
         return {
            id: call.id,
            name: call.name,
            response: { result: "Neural instructions synchronized with workspace." }
         };
      }
    }
    return null;
  };

  const handleSendMessage = async (textOverride?: string, imageContext?: string) => {
    if (!chatSessionRef.current || isLoading) return;
    
    const textToSend = textOverride || inputText.trim();
    if (!textToSend && !imageContext) return;

    if (!textOverride) setInputText("");
    
    const userMsg: Message = { role: 'user', text: textToSend };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      let result;
      if (imageContext) {
        const base64Data = imageContext.split(',')[1] || imageContext;
        result = await chatSessionRef.current.sendMessage({
          message: {
             parts: [
               { text: textToSend },
               { inlineData: { mimeType: 'image/png', data: base64Data } }
             ]
          }
        });
      } else {
        result = await chatSessionRef.current.sendMessage({ message: textToSend });
      }

      const calls = result.functionCalls;
      if (calls && calls.length > 0) {
        const toolResponse = handleToolCall(calls);
        if (toolResponse) {
             const result2 = await chatSessionRef.current.sendToolResponse({
                functionResponses: [toolResponse]
             });
             const finalText = result2.text || "directives applied to rendering engine.";
             setMessages(prev => [...prev, { role: 'model', text: finalText }]);
        }
      } else {
         const responseText = result.text || "request processed, no output changes detected.";
         setMessages(prev => [...prev, { role: 'model', text: responseText }]);
      }
    } catch (error) {
      console.error("Agent error:", error);
      setMessages(prev => [...prev, { role: 'model', text: "link unstable. please re-issue command." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCritique = () => {
    if (!generatedImage) return;
    handleSendMessage("analyze this output for physical accuracy—perspective, lighting, and material cohesion. suggest prompt refinements.", generatedImage);
  };

  const handleStartBuilder = () => {
    handleSendMessage("initiate creative briefing. guide me through product context, material science, and ambient lighting parameters.");
  };

  return (
    <div className="fixed bottom-8 right-8 z-[100] flex flex-col items-end pointer-events-none">
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20, transformOrigin: 'bottom right' }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="pointer-events-auto w-[400px] h-[600px] bg-[#0b0c0d]/90 backdrop-blur-2xl border border-white/5 rounded-[32px] shadow-[0_32px_64px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col mb-6"
          >
            {/* Header */}
            <div className="p-6 border-b border-white/5 flex items-center justify-between bg-gradient-to-r from-violet-500/10 to-transparent">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-violet-600/20 flex items-center justify-center text-violet-400 border border-violet-500/20">
                    <Bot size={20} />
                </div>
                <div>
                    <h3 className="text-xs font-bold text-white tracking-[0.2em] font-display uppercase">Creative Agent</h3>
                    <div className="flex items-center gap-1.5 mt-0.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse"></div>
                        <span className="text-[9px] font-bold text-emerald-500 tracking-widest uppercase">Active Link</span>
                    </div>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-2 hover:bg-white/5 rounded-xl text-[#A0A0A5] transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Quick Directives */}
            <div className="px-4 py-3 bg-white/5 flex gap-2 overflow-x-auto no-scrollbar border-b border-white/5">
               <button 
                 onClick={handleStartBuilder}
                 className="flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white text-[10px] font-bold tracking-widest shadow-xl shadow-[#1a73e8]/20"
               >
                 <Sparkles size={14} />
                 prompt builder
               </button>
               {generatedImage && (
                 <button 
                   onClick={handleCritique}
                   className="flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 text-white text-[10px] font-bold tracking-widest border border-white/10"
                 >
                   <Search size={14} />
                   critique viewport
                 </button>
               )}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar bg-black/20">
              {messages.map((msg, idx) => (
                <motion.div 
                  initial={{ opacity: 0, x: msg.role === 'user' ? 10 : -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  key={idx} 
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    <div className={`flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center ${msg.role === 'user' ? 'bg-[#1a73e8]/20 text-[#1a73e8]' : 'bg-white/5 text-violet-300'}`}>
                        {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                    </div>
                    <div 
                        className={`
                        p-4 text-xs font-medium leading-relaxed rounded-2xl shadow-sm
                        ${msg.role === 'user' 
                            ? 'bg-[#1a73e8] text-white rounded-tr-none' 
                            : 'bg-[#17181a] text-violet-300 rounded-tl-none border border-white/5'
                        }
                        `}
                    >
                        {msg.text}
                    </div>
                  </div>
                </motion.div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                   <div className="flex gap-3 max-w-[85%]">
                        <div className="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center text-[#a8c7fa]">
                            <Bot size={14} />
                        </div>
                        <div className="bg-[#17181a] border border-white/5 rounded-2xl rounded-tl-none px-5 py-3 flex items-center gap-2 shadow-inner">
                            <Loader2 size={14} className="animate-spin text-violet-500" />
                            <span className="text-[10px] font-bold text-violet-400/40 tracking-widest uppercase">Processing</span>
                        </div>
                   </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Terminal Input */}
            <div className="p-6 bg-[#0b0c0d] border-t border-white/5">
              <form 
                onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} 
                className="relative group/input"
              >
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="issue directive..."
                  className="w-full bg-[#17181a] border border-white/5 text-sm text-white rounded-2xl py-4 pl-5 pr-14 focus:outline-none focus:ring-1 focus:ring-[#1a73e8]/40 transition-all shadow-inner placeholder-[#A0A0A5]"
                />
                <button 
                  type="submit"
                  disabled={isLoading || !inputText.trim()}
                  className="absolute right-2 top-2 bottom-2 w-10 flex items-center justify-center bg-[#1a73e8] text-white rounded-xl hover:bg-violet-400 transition-all disabled:opacity-30"
                >
                  <Send size={16} />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`
          pointer-events-auto
          relative w-16 h-16 rounded-[24px] shadow-3xl flex items-center justify-center 
          transition-fast group overflow-hidden
          ${isOpen ? 'bg-[#0b0c0d] border border-white/10 hover:bg-white/5' : 'bg-[#1a73e8] border border-white/20 hover:bg-violet-400'}
        `}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent group-hover:opacity-100 opacity-0 transition-opacity" />
        {isOpen ? (
          <X size={24} className="text-[#a8c7fa]" />
        ) : (
          <div className="relative">
            <MessageSquare size={24} className="text-white" />
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full border-2 border-[#1a73e8] animate-pulse shadow-[0_0_10px_rgba(255,255,255,0.8)]"></div>
          </div>
        )}
      </button>
    </div>
  );
};
