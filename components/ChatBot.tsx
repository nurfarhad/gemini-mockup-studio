import React, { useState, useRef, useEffect } from 'react';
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
    { role: 'model', text: "Hi! I can help you build the perfect prompt, critique your mockup, or generate a scene description. How can I assist?" }
  ]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const chatSessionRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize chat session
    try {
      chatSessionRef.current = createChatSession();
    } catch (e) {
      console.error("Failed to initialize chat session", e);
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleToolCall = (functionCalls: any[]) => {
    for (const call of functionCalls) {
      if (call.name === "updatePromptInstructions" && call.args) {
         const newPrompt = call.args.instructions;
         onUpdateSettings(newPrompt);
         return {
            id: call.id,
            name: call.name,
            response: { result: "Prompt updated successfully in the app." }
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
      
      // If image context provided (e.g. critique), send it
      if (imageContext) {
        // Strip the data:image/png;base64, part if present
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

      // Check for function calls
      const calls = result.functionCalls;
      if (calls && calls.length > 0) {
        const toolResponse = handleToolCall(calls);
        if (toolResponse) {
             // Send tool response back to model
             const result2 = await chatSessionRef.current.sendToolResponse({
                functionResponses: [toolResponse]
             });
             const finalText = result2.text || "I've updated the settings for you.";
             setMessages(prev => [...prev, { role: 'model', text: finalText }]);
        }
      } else {
         const responseText = result.text || "I'm sorry, I couldn't generate a response.";
         setMessages(prev => [...prev, { role: 'model', text: responseText }]);
      }

    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, { role: 'model', text: "Sorry, I encountered an error. Please try again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCritique = () => {
    if (!generatedImage) return;
    handleSendMessage("Please critique this mockup. How can I improve the perspective, lighting, or realism? Suggest specific prompt improvements.", generatedImage);
  };

  const handleStartBuilder = () => {
    handleSendMessage("I want to build a prompt. Please ask me about the product, material, lighting, and mood step-by-step.");
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end pointer-events-none">
      {/* Chat Window */}
      <div 
        className={`
          pointer-events-auto
          bg-[#1e1f20] border border-[#444746] rounded-2xl shadow-2xl shadow-black/50 overflow-hidden
          transition-all duration-300 ease-in-out origin-bottom-right
          flex flex-col
          ${isOpen ? 'w-[360px] h-[550px] opacity-100 scale-100 mb-4' : 'w-[360px] h-0 opacity-0 scale-90 mb-0'}
        `}
      >
        {/* Header */}
        <div className="bg-[#0b0f19] p-4 border-b border-[#444746] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <h3 className="font-semibold text-[#e3e3e3]">Gemini Assistant</h3>
          </div>
          <button 
            onClick={() => setIsOpen(false)}
            className="text-[#c4c7c5] hover:text-white transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
            </svg>
          </button>
        </div>

        {/* Quick Actions */}
        <div className="bg-[#13161b] p-2 flex gap-2 overflow-x-auto border-b border-[#444746] custom-scrollbar">
           <button 
             onClick={handleStartBuilder}
             className="whitespace-nowrap px-3 py-1.5 rounded-full bg-[#1a73e8]/10 text-[#a8c7fa] text-xs font-medium border border-[#1a73e8]/20 hover:bg-[#1a73e8]/20 transition-colors"
           >
             ✨ Prompt Builder
           </button>
           {generatedImage && (
             <button 
               onClick={handleCritique}
               className="whitespace-nowrap px-3 py-1.5 rounded-full bg-[#1a73e8]/10 text-[#a8c7fa] text-xs font-medium border border-[#1a73e8]/20 hover:bg-[#1a73e8]/20 transition-colors"
             >
               🔍 Critique Result
             </button>
           )}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#1e1f20]">
          {messages.map((msg, idx) => (
            <div 
              key={idx} 
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div 
                className={`
                  max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap
                  ${msg.role === 'user' 
                    ? 'bg-[#1a73e8] text-white rounded-br-sm' 
                    : 'bg-[#0b0f19] text-[#e3e3e3] rounded-bl-sm border border-[#444746]'
                  }
                `}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-[#0b0f19] border border-[#444746] rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1.5">
                <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} className="p-3 bg-[#0b0f19] border-t border-[#444746]">
          <div className="flex gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 bg-[#1e1f20] border border-[#444746] text-white text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#1a73e8] placeholder-[#c4c7c5]"
            />
            <button 
              type="submit"
              disabled={isLoading || !inputText.trim()}
              className="bg-[#1a73e8] hover:bg-[#155db5] disabled:opacity-50 disabled:cursor-not-allowed text-white p-2.5 rounded-xl transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
              </svg>
            </button>
          </div>
        </form>
      </div>

      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`
          pointer-events-auto
          group flex items-center justify-center
          w-14 h-14 rounded-full shadow-lg shadow-blue-900/30
          transition-all duration-300 transform hover:scale-105 active:scale-95
          ${isOpen ? 'bg-[#1e1f20] text-[#c4c7c5] rotate-90 border border-[#444746]' : 'bg-[#1a73e8] text-white hover:bg-[#155db5] rotate-0'}
        `}
      >
        {isOpen ? (
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-7 h-7">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
          </svg>
        )}
      </button>
    </div>
  );
};