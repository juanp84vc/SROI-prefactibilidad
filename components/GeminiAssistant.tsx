import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Sparkles, X, Send, Bot, User, Loader2, Lightbulb, ArrowRight } from 'lucide-react';
import { Project, Stakeholder } from '../types';
import { Button } from './Button';

interface GeminiAssistantProps {
  project: Project;
  stakeholders: Stakeholder[];
}

interface Message {
  role: 'user' | 'model';
  text: string;
}

export const GeminiAssistant: React.FC<GeminiAssistantProps> = ({ project, stakeholders }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleSendMessage = async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim()) return;

    // Add user message
    const userMessage: Message = { role: 'user', text: textToSend };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      // Construct context-aware prompt
      const context = `
Current Project Context:
Name: ${project.name}
Investment: ${project.investment} COP
Duration: ${project.duration} years
Discount Rate: ${project.discountRate}%

Stakeholders & Outcomes:
${JSON.stringify(stakeholders, null, 2)}
      `;

      const systemInstruction = `You are an expert SROI (Social Return on Investment) Consultant Assistant. 
Your goal is to help the user fill out their SROI calculator accurately for a project in Colombia (Currency: COP).
Always be concise, professional, and encouraging.
1. If the user asks for **proxy values**, provide realistic monetary estimates in COP based on Colombian market rates or general social impact standards. Clearly state they are estimates.
2. If the user asks about **Deadweight, Attribution, or Drop-off**, explain the concepts simply and suggest standard percentages based on the project type.
3. If the user asks for **stakeholder or outcome ideas**, analyze the project name and suggest specific, measurable impacts.
4. Keep responses short and actionable. Use bullet points for lists.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
            { role: 'user', parts: [{ text: `Context:\n${context}\n\nUser Question: ${textToSend}` }] }
        ],
        config: {
          systemInstruction: systemInstruction,
        }
      });

      const modelMessage: Message = { role: 'model', text: response.text || "Lo siento, no pude generar una respuesta." };
      setMessages(prev => [...prev, modelMessage]);
    } catch (error) {
      console.error("Gemini API Error:", error);
      setMessages(prev => [...prev, { role: 'model', text: "Tuve un problema conectando con la IA. Por favor verifica tu conexión o intenta de nuevo." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const quickActions = [
    { label: "Analizar mi proyecto", prompt: "Analiza la información que he ingresado hasta ahora. ¿Qué debilidades ves en mi análisis SROI? ¿Qué me falta?" },
    { label: "Sugerir Stakeholders", prompt: "Basado en el nombre de mi proyecto, ¿qué otros Grupos de Interés (Stakeholders) debería considerar?" },
    { label: "¿Qué Proxy uso?", prompt: "Necesito ayuda para estimar un valor proxy para un impacto. ¿Me puedes dar ejemplos?" },
  ];

  return (
    <>
      {/* Toggle Button */}
      <div className="fixed bottom-6 right-6 z-50 no-print">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`
            flex items-center justify-center w-14 h-14 rounded-full shadow-xl transition-all duration-300
            ${isOpen ? 'bg-gray-800 rotate-90' : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:scale-110 animate-pulse-slow'}
            text-white
          `}
        >
          {isOpen ? <X size={24} /> : <Sparkles size={24} />}
        </button>
      </div>

      {/* Chat Interface */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 w-96 max-w-[calc(100vw-3rem)] h-[600px] max-h-[calc(100vh-8rem)] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-gray-200 z-50 animate-in fade-in slide-in-from-bottom-10 duration-300 no-print">
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-700 p-4 flex items-center justify-between text-white shrink-0">
            <div className="flex items-center gap-2">
              <div className="bg-white/20 p-1.5 rounded-lg">
                <Bot size={20} />
              </div>
              <div>
                <h3 className="font-bold text-sm">Asistente SROI</h3>
                <p className="text-xs text-indigo-100 opacity-90">Powered by Gemini</p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-white/80 hover:text-white">
              <X size={18} />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
            {messages.length === 0 && (
              <div className="flex flex-col gap-4 py-8">
                <div className="text-center text-gray-500 space-y-2">
                  <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Lightbulb className="text-indigo-600" size={28} />
                  </div>
                  <p className="font-medium text-gray-700">¿En qué te puedo ayudar hoy?</p>
                  <p className="text-xs px-6">Puedo sugerir proxies, estimar deadweight o analizar tu proyecto completo.</p>
                </div>
                
                <div className="space-y-2 mt-2">
                  {quickActions.map((action, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendMessage(action.prompt)}
                      className="w-full text-left p-3 bg-white border border-indigo-100 hover:border-indigo-300 hover:bg-indigo-50 rounded-xl text-sm text-indigo-700 transition-colors flex items-center justify-between group shadow-sm"
                    >
                      {action.label}
                      <ArrowRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`
                    max-w-[85%] p-3 rounded-2xl text-sm whitespace-pre-wrap leading-relaxed shadow-sm
                    ${msg.role === 'user' 
                      ? 'bg-indigo-600 text-white rounded-br-none' 
                      : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none'}
                  `}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-200 p-3 rounded-2xl rounded-bl-none shadow-sm flex items-center gap-2">
                  <Loader2 size={16} className="animate-spin text-indigo-600" />
                  <span className="text-xs text-gray-500">Pensando...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-3 bg-white border-t border-gray-100 shrink-0">
            <div className="relative flex items-center">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Pregunta sobre proxies, outcomes..."
                className="w-full pl-4 pr-12 py-3 bg-gray-100 border-transparent focus:bg-white border focus:border-indigo-500 rounded-xl text-sm focus:outline-none transition-all"
                disabled={isLoading}
              />
              <button
                onClick={() => handleSendMessage()}
                disabled={!input.trim() || isLoading}
                className="absolute right-2 p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-colors"
              >
                <Send size={16} />
              </button>
            </div>
            <div className="text-[10px] text-center text-gray-400 mt-2">
              Gemini puede cometer errores. Verifica la información importante.
            </div>
          </div>
        </div>
      )}
    </>
  );
};