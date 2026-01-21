
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";

// 3D Animated Symbol matching description
const NexusIcon = () => (
  <div className="relative w-full h-full flex items-center justify-center">
     <style>{`
      @keyframes spin-3d {
        0% { transform: rotate3d(1, 1, 1, 0deg); }
        100% { transform: rotate3d(1, 1, 1, 360deg); }
      }
      @keyframes pulse-core {
        0%, 100% { transform: scale(0.8); opacity: 0.8; box-shadow: 0 0 20px rgba(168, 85, 247, 0.4); }
        50% { transform: scale(1); opacity: 1; box-shadow: 0 0 30px rgba(168, 85, 247, 0.8); }
      }
    `}</style>
    {/* Core */}
    <div className="absolute w-3 h-3 rounded-full bg-purple-100 z-10" style={{ animation: 'pulse-core 3s infinite ease-in-out', background: 'radial-gradient(circle at 30% 30%, #fff, #a855f7)' }}></div>
    {/* Rings */}
    <div className="absolute w-full h-full rounded-full border-[3px] border-purple-500/40 border-t-purple-300 border-l-transparent" style={{ animation: 'spin-3d 4s linear infinite' }}></div>
    <div className="absolute w-[70%] h-[70%] rounded-full border-[3px] border-blue-500/40 border-b-blue-300 border-r-transparent" style={{ animation: 'spin-3d 3s linear infinite reverse' }}></div>
  </div>
);

const CloseIcon = () => ( <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"> <line x1="18" y1="6" x2="6" y2="18"></line> <line x1="6" y1="6" x2="18" y2="18"></line> </svg> );
const SendIcon = () => ( <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"> <line x1="22" y1="2" x2="11" y2="13"></line> <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon> </svg> );
const MicIcon = ({ listening }: { listening: boolean }) => ( 
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill={listening ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={listening ? "text-red-400 animate-pulse" : ""}> 
        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path> <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path> <line x1="12" y1="19" x2="12" y2="23"></line> <line x1="8" y1="23" x2="16" y2="23"></line> 
    </svg> 
);

interface AIAnalystProps { rawData: any[]; }
interface Message { role: 'user' | 'model' | 'system'; text: string; }

const AIAnalyst: React.FC<AIAnalystProps> = ({ rawData }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState<Message[]>([
        { role: 'model', text: "Hello, I am your Nexus AI Agent. How can I help you interpret these findings?" }
    ]);
    const chatEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    useEffect(scrollToBottom, [messages, isOpen]);
    
    // Voice Command Handler
    const handleVoiceInput = () => {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            alert("Voice input is not supported in this browser.");
            return;
        }
        
        // @ts-ignore
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        recognition.onstart = () => setIsListening(true);
        recognition.onend = () => setIsListening(false);
        recognition.onerror = () => setIsListening(false);
        recognition.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript;
            setInput(transcript);
        };
        
        recognition.start();
    };

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;
        const userMessage: Message = { role: 'user', text: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const dataSample = rawData.slice(0, 50); 
            const systemInstruction = `You are an expert data analyst. The user has provided you with a dataset and is asking questions about it. Your answers should be professional, insightful, and strictly based on the provided data. Do not invent data. Here is a sample of the raw dataset: ${JSON.stringify(dataSample)}`;

            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            
            const history = messages.map(msg => ({ 
                role: msg.role === 'system' ? 'user' : msg.role, 
                parts: [{ text: msg.text }]
            }));

            const chat = ai.chats.create({ 
                model: 'gemini-3-flash-preview', 
                config: { systemInstruction },
                history: history
            });
            
            const result = await chat.sendMessageStream({ message: input });

            let modelResponse = '';
            for await (const chunk of result) {
                modelResponse += chunk.text;
                setMessages(prev => {
                    const lastMsg = prev[prev.length - 1];
                    if (lastMsg.role === 'model') {
                        const newMessages = [...prev];
                        newMessages[newMessages.length - 1] = { ...lastMsg, text: modelResponse };
                        return newMessages;
                    } else {
                        return [...prev, { role: 'model', text: modelResponse }];
                    }
                });
            }

        } catch (error) {
            console.error("AI Analyst Error:", error);
            setMessages(prev => [...prev, { role: 'model', text: "Sorry, I encountered an error. Please try again." }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            {/* Sidebar Drawer */}
            <div className={`fixed inset-y-0 right-0 z-50 w-full sm:w-[400px] bg-slate-900/95 backdrop-blur-xl border-l border-slate-700 shadow-2xl transform transition-transform duration-300 ease-in-out flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                {/* Header */}
                <div className="flex justify-between items-center p-6 border-b border-slate-700/50 bg-slate-900/50">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 flex items-center justify-center bg-slate-800/50 rounded-full border border-slate-700/50">
                            <NexusIcon />
                        </div>
                        <h2 className="text-lg font-semibold text-white tracking-tight">Nexus AI Agent</h2>
                    </div>
                    {/* Close Button - UI Fix: Positioned top right, always visible */}
                    <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white transition-colors p-2 hover:bg-slate-800 rounded-full">
                        <CloseIcon/>
                    </button>
                </div>

                {/* Chat History */}
                <div className="flex-grow p-6 overflow-y-auto space-y-6 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
                    {messages.map((msg, index) => (
                        <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                                msg.role === 'user' 
                                ? 'bg-purple-600 text-white rounded-tr-sm' 
                                : 'bg-slate-800 text-slate-200 border border-slate-700 rounded-tl-sm'
                            }`}>
                                <p dangerouslySetInnerHTML={{ __html: msg.text.replace(/\n/g, '<br />') }} />
                            </div>
                        </div>
                    ))}
                    {isLoading && (
                        <div className="flex justify-start">
                             <div className="px-4 py-3 rounded-2xl bg-slate-800 border border-slate-700 rounded-tl-sm flex items-center gap-1">
                                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                            </div>
                        </div>
                    )}
                    <div ref={chatEndRef} />
                </div>

                {/* Input Form */}
                <div className="p-4 border-t border-slate-700/50 bg-slate-900/50">
                    <div className="relative flex items-center gap-2">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                            placeholder="Ask me about trends..."
                            className="w-full bg-slate-800/50 border border-slate-600/50 rounded-full py-3 pl-4 pr-24 text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all"
                            disabled={isLoading}
                        />
                        <div className="absolute right-2 flex items-center gap-1">
                            {/* Voice Command Button */}
                             <button 
                                onClick={handleVoiceInput}
                                className={`p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-slate-700 transition-colors ${isListening ? 'text-red-400 bg-red-500/10' : ''}`}
                                title="Voice Command"
                            >
                                <MicIcon listening={isListening} />
                            </button>
                            <button 
                                onClick={handleSend} 
                                className="p-1.5 bg-purple-600 rounded-full text-white hover:bg-purple-500 disabled:opacity-50 disabled:hover:bg-purple-600 transition-colors"
                                disabled={isLoading || !input.trim()}
                            >
                                <SendIcon />
                            </button>
                        </div>
                    </div>
                    <div className="text-center mt-2">
                            <p className="text-[10px] text-slate-500">AI can make mistakes. Verify important info.</p>
                    </div>
                </div>
            </div>

            {/* Toggle Button - Hidden when open to prevent overlap (UI Fix) */}
            {!isOpen && (
                <button 
                    onClick={() => setIsOpen(true)} 
                    className="fixed bottom-6 right-6 w-14 h-14 bg-slate-800/90 backdrop-blur border border-slate-700 rounded-full shadow-2xl flex items-center justify-center text-white hover:bg-slate-700 transition-all transform hover:scale-105 hover:shadow-purple-500/20 z-[60] group"
                    aria-label="Open Nexus AI Agent"
                >
                    <div className="w-8 h-8 group-hover:scale-110 transition-transform">
                        <NexusIcon />
                    </div>
                </button>
            )}
        </>
    );
};

export default AIAnalyst;
