import React, { useState, useEffect, useRef } from 'react';
import { Send, MessageCircle, X, Minimize2 } from 'lucide-react';

interface Message {
  id: string;
  text: string;
  isBot: boolean;
  timestamp: Date;
}

interface ChatBotProps {
  sessionId?: string;
}

const ChatBot: React.FC<ChatBotProps> = ({ sessionId: propSessionId }) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [sessionId, setSessionId] = useState<string>('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Generate session ID
  useEffect(() => {
    if (propSessionId) {
      setSessionId(propSessionId);
    } else {
      setSessionId(`session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
    }
  }, [propSessionId]);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Send initial greeting when chat opens
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const initialMessage: Message = {
        id: `msg_${Date.now()}`,
        text: "Hello! How can I help you today?",
        isBot: true,
        timestamp: new Date()
      };
      setMessages([initialMessage]);
    }
  }, [isOpen, messages.length]);

  const sendMessageToWebhook = async (message: string): Promise<string> => {
    try {
      const response = await fetch('https://n8n.srv846726.hstgr.cloud/webhook/136ac942-1db6-4f07-85f2-44c05c891b63', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: message,
          sessionId: sessionId,
          timestamp: new Date().toISOString()
        }),
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const data = await response.json();
      console.log(data);
      return data.message|| "I'm sorry, I didn't understand that. Could you please rephrase?";
    } catch (error) {
      console.error('Error sending message:', error);
      return "I'm experiencing technical difficulties. Please try again in a moment.";
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: `msg_${Date.now()}_user`,
      text: inputValue,
      isBot: false,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const botResponse = await sendMessageToWebhook(inputValue);
      
      const botMessage: Message = {
        id: `msg_${Date.now()}_bot`,
        text: botResponse,
        isBot: true,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: `msg_${Date.now()}_error`,
        text: "Sorry, I'm having trouble responding right now. Please try again.",
        isBot: true,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  // Typing indicator component
  const TypingIndicator = () => (
    <div className="flex gap-1 items-center">
      <div className="w-1.5 h-1.5 bg-white/70 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
      <div className="w-1.5 h-1.5 bg-white/70 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
      <div className="w-1.5 h-1.5 bg-white/70 rounded-full animate-bounce"></div>
    </div>
  );

  // Pulse animation keyframes for the chat bubble
  const pulseStyles = `
    @keyframes pulse-ring {
      0% {
        transform: scale(1);
        opacity: 1;
      }
      50% {
        transform: scale(1.2);
        opacity: 0.5;
      }
      100% {
        transform: scale(1.4);
        opacity: 0;
      }
    }
    .pulse-ring {
      animation: pulse-ring 2s infinite;
    }
  `;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pulseStyles }} />
      <div className="fixed bottom-5 right-5 z-50 font-sans">
        {/* Chat Bubble */}
        {!isOpen && (
          <div 
            className="relative w-15 h-15 bg-gradient-to-br from-violet-500 to-purple-600 rounded-full flex items-center justify-center cursor-pointer shadow-lg shadow-violet-500/30 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-violet-500/40"
            onClick={toggleChat}
          >
            <MessageCircle size={24} className="text-white" />
            <div className="absolute inset-0 w-full h-full rounded-full bg-violet-500/60 pulse-ring pointer-events-none"></div>
          </div>
        )}

        {/* Chat Window */}
        {isOpen && (
          <div className="w-96 h-[600px] bg-white rounded-2xl shadow-2xl shadow-black/10 flex flex-col overflow-hidden border border-violet-500/10 animate-in slide-in-from-bottom-2 duration-300">
            
{/* Header */}
<div className="bg-gradient-to-r from-violet-500 to-purple-600 text-white px-5 py-4 flex items-center justify-between">
  <div className="flex items-center gap-3">
    <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
      <MessageCircle size={20} className="text-white" />
    </div>
    <div>
      <h4 className="font-semibold text-base m-0">Dream Editing Pros</h4>
      <span className="text-xs opacity-90 flex items-center gap-1">
        <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
        Online • Creative Support
      </span>
    </div>
  </div>
  <div className="flex gap-2">
    <button 
      className="w-8 h-8  bg-white/30 hover:bg-white/20 rounded-md flex items-center justify-center transition-colors duration-200"
      onClick={() => setIsOpen(false)}
    >
      <Minimize2 size={16} className="text-white" />
    </button>
    <button 
      className="w-8 h-8 bg-white/30 hover:bg-white/20 rounded-md flex items-center justify-center transition-colors duration-200"
      onClick={toggleChat}
    >
      <X size={16} className="text-white" />
    </button>
  </div>
</div>

            {/* Messages Container */}
            <div className="flex-1 overflow-y-auto p-5 bg-gray-50 flex flex-col gap-4 scrollbar-thin scrollbar-thumb-violet-500/30 scrollbar-track-transparent">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex max-w-[80%] animate-in slide-in-from-bottom-1 duration-300 ${
                    message.isBot ? 'self-start' : 'self-end'
                  }`}
                >
                  <div className={`relative px-4 py-3 rounded-2xl shadow-sm ${
                    message.isBot 
                      ? 'bg-gradient-to-br from-violet-500 to-purple-600 text-white rounded-bl-sm' 
                      : 'bg-gray-100 text-gray-800 rounded-br-sm'
                  }`}>
                    <p className="text-sm leading-relaxed m-0">{message.text}</p>
                    <span className={`text-xs mt-1 block ${
                      message.isBot ? 'opacity-70' : 'opacity-60'
                    }`}>
                      {formatTime(message.timestamp)}
                    </span>
                  </div>
                </div>
              ))}
              
              {/* Loading indicator */}
              {isLoading && (
                <div className="flex max-w-[80%] self-start animate-in slide-in-from-bottom-1 duration-300">
                  <div className="bg-gradient-to-br from-violet-500 to-purple-600 text-white px-4 py-3 rounded-2xl rounded-bl-sm">
                    <TypingIndicator />
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Input Container */}
            <div className="bg-white p-4 border-t border-gray-200">
              <div className="flex items-end gap-3 bg-gray-50 border border-gray-200 rounded-xl p-3 focus-within:border-violet-500 focus-within:ring-1 focus-within:ring-violet-500/20 transition-all duration-200">
                <textarea
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask about services..."
                  className="flex-1 bg-transparent border-none outline-none text-sm leading-relaxed text-gray-800 placeholder-gray-400 resize-none min-h-[20px] max-h-20"
                  rows={1}
                  disabled={isLoading}
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!inputValue.trim() || isLoading}
                  className="w-9 h-9 bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:from-violet-500 disabled:hover:to-purple-600 rounded-lg flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 flex-shrink-0"
                >
                  <Send size={16} className="text-white" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default ChatBot;