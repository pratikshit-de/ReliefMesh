"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, X, Send, Bot, User } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatBotProps {
    dataContext: any; // The inventory data to feed the AI
}

interface Message {
    role: "user" | "bot";
    content: string;
}

export const ChatBot = ({ dataContext }: ChatBotProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { role: "bot", content: "Hello Commander. I am the ReliefMesh AI. Ask me about resource allocation or critical alerts." }
    ]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isOpen]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage = input;
        setInput("");
        setMessages(prev => [...prev, { role: "user", content: userMessage }]);
        setIsLoading(true);

        try {
            // Prepare context string
            const contextString = JSON.stringify(dataContext, null, 2);

            const response = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    question: userMessage,
                    context: contextString
                })
            });

            const data = await response.json();

            if (data.error) throw new Error(data.error);

            setMessages(prev => [...prev, { role: "bot", content: data.response }]);
        } catch (error: any) {
            console.error("Chat error:", error);
            setMessages(prev => [...prev, { role: "bot", content: `⚠️ Error: ${error.message || "Connection failed. Check console."}` }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            {/* Trigger Button */}
            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(!isOpen)}
                className="fixed bottom-6 right-6 z-50 p-4 rounded-full bg-cyan-500 text-white shadow-[0_0_20px_rgba(6,182,212,0.4)] border border-cyan-400 hover:bg-cyan-400 transition-colors"
            >
                {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
            </motion.button>

            {/* Chat Window */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.9 }}
                        className="fixed bottom-24 right-6 z-50 w-80 md:w-96 h-[500px] rounded-2xl bg-slate-900/95 backdrop-blur-xl border border-cyan-500/30 shadow-2xl flex flex-col overflow-hidden"
                    >
                        {/* Header */}
                        <div className="p-4 border-b border-cyan-500/20 bg-cyan-500/5 flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-cyan-500/20 flex items-center justify-center border border-cyan-500/30">
                                <Bot size={18} className="text-cyan-400" />
                            </div>
                            <div>
                                <h3 className="font-rajdhani font-bold text-white text-lg leading-none tracking-wider">RM-SENTINEL</h3>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="relative flex h-2 w-2">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                                    </span>
                                    <p className="text-[10px] text-green-500/70 font-mono">OPERATIONAL</p>
                                </div>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-cyan-500/20" ref={scrollRef}>
                            {messages.map((msg, idx) => (
                                <div key={idx} className={cn("flex gap-3", msg.role === "user" ? "flex-row-reverse" : "")}>
                                    <div className={cn(
                                        "w-8 h-8 rounded-full flex items-center justify-center shrink-0 border",
                                        msg.role === "user" ? "bg-purple-500/20 border-purple-500/30" : "bg-cyan-500/20 border-cyan-500/30"
                                    )}>
                                        {msg.role === "user" ? <User size={14} className="text-purple-400" /> : <Bot size={14} className="text-cyan-400" />}
                                    </div>
                                    <div className={cn(
                                        "p-3 rounded-2xl text-sm max-w-[80%]",
                                        msg.role === "user" ? "bg-purple-500/10 text-purple-100 rounded-tr-none border border-purple-500/20" : "bg-cyan-500/10 text-cyan-100 rounded-tl-none border border-cyan-500/20"
                                    )}>
                                        {msg.content}
                                    </div>
                                </div>
                            ))}
                            {isLoading && (
                                <div className="flex gap-3">
                                    <div className="w-8 h-8 rounded-full bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center">
                                        <Bot size={14} className="text-cyan-400" />
                                    </div>
                                    <div className="bg-cyan-500/10 border border-cyan-500/20 p-3 rounded-2xl rounded-tl-none flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" />
                                        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce delay-100" />
                                        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce delay-200" />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Input */}
                        <div className="p-4 border-t border-cyan-500/20 bg-slate-900/50">
                            <form
                                onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                                className="flex items-center gap-2"
                            >
                                <input
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    placeholder="Ask about resources..."
                                    className="flex-1 bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-cyan-500/50 placeholder:text-slate-500"
                                />
                                <button
                                    type="submit"
                                    disabled={isLoading || !input.trim()}
                                    className="p-2 rounded-xl bg-cyan-500 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-cyan-400 transition-colors"
                                >
                                    <Send size={18} />
                                </button>
                            </form>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};
