import { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Send,
  Bot,
  User as UserIcon,
  CheckCircle2,
  X as XIcon,
  AlertTriangle,
  Clock,
  Menu,
  ArrowLeft,
} from 'lucide-react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../config/roles';
import PremiumButton from '../components/PremiumButton';
import Modal from '../components/Modal';

type ChatMessage = {
  id: number;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  intent?: string;
  success?: boolean;
  data?: any;
};

type ChatbotSuggestion = {
  label: string;
  message: string;
};

export default function ChatBot() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { channel } = useParams();

  const canManage = hasPermission(user, 'contracts.manage') || hasPermission(user, 'applications.review');
  const isStaff = Boolean(user && user.user_id);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const suggestions: ChatbotSuggestion[] = isStaff
    ? [
        { label: 'Pending Applications', message: '/pending' },
        { label: 'Check Unit ROOM 1B', message: '/unit ROOM 1B' },
        { label: 'Approve Application', message: '/approve APP-0001 2027-01-01 2027-12-31 4500 4500' },
        { label: 'Reject Application', message: '/reject APP-0001 reason' },
        { label: 'Book Viewing', message: '/viewing unit_id slot_id' },
        { label: 'Help', message: '/help' },
      ]
    : [
        { label: 'Available Units', message: 'Show available units' },
        { label: 'Book a Viewing', message: 'Book a viewing' },
        { label: 'Application Status', message: 'Check my application status' },
        { label: 'Next Steps', message: 'What happens next?' },
        { label: 'Help', message: 'Help' },
      ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const addSystemMessage = (content: string) => {
    const id = Date.now();
    setMessages((prev) => [
      ...prev,
      { id, role: 'system', content, timestamp: new Date().toISOString() },
    ]);
  };

  const addUserMessage = (content: string) => {
    const id = Date.now();
    setMessages((prev) => [
      ...prev,
      { id, role: 'user', content, timestamp: new Date().toISOString() },
    ]);
  };

  const addAssistantMessage = (content: string, intent?: string, success?: boolean, data?: any) => {
    const id = Date.now() + 1;
    setMessages((prev) => [
      ...prev,
      { id, role: 'assistant', content, timestamp: new Date().toISOString(), intent, success, data },
    ]);
  };

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;

    addUserMessage(text);
    setInput('');
    setLoading(true);
    setError('');

    try {
      const result = await api.sendChatMessage({
        message: text,
        channel: (channel as 'web' | 'whatsapp' | 'sms') || 'web',
        user_id: isStaff ? (user as any).user_id : undefined,
        email: isStaff ? (user as any).email : undefined,
      });

      addAssistantMessage(
        result.message || 'I received your message.',
        result.intent,
        result.success,
        result.data,
      );

      if (result.success === false) {
        setError(result.message || 'Something went wrong.');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to send message.';
      setError(msg);
      addAssistantMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    sendMessage(input);
  };

  const handleSuggestionClick = (message: string) => {
    setInput(message);
    setSuggestionsOpen(false);
    sendMessage(message);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setInput(e.target.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (input.trim() && !loading) {
        sendMessage(input);
      }
    }
  };

  const welcomeMessage = isStaff
    ? `👋 Welcome to Jump PropTech Assistant! I can help you manage applications via chat commands:\n\n• /pending - View pending applications\n• /approve APP-0001 2027-01-01 2027-12-31 4500 4500 - Approve application\n• /reject APP-0001 reason - Reject application\n• /correct APP-0001 reason - Request corrections\n• /unit ROOM 1B - Check unit availability\n• /viewing unit_id slot_id - Book viewing\n• /help - Show all commands\n\nWhat would you like to do?`
    : `👋 Welcome to Jump PropTech! I'm your virtual leasing assistant. I can help you:\n\n• Check available units\n• Book a viewing appointment\n• Check your application status\n• Get approved for a unit\n\nHow can I help you today?`;

  useEffect(() => {
    if (messages.length === 0) {
      addSystemMessage(welcomeMessage);
    }
  }, []);

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="flex items-center justify-between px-4 py-3 bg-charcoal text-white">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gold text-charcoal font-bold text-sm">
            <Bot size={16} />
          </div>
          <div>
            <h1 className="text-lg font-bold">Jump PropTech Assistant</h1>
            <p className="text-xs opacity-80">
              {isStaff ? 'Staff Assistant' : 'Tenant Assistant'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSuggestionsOpen(!suggestionsOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-white/30 text-white/90 hover:bg-white/10"
          >
            <Menu size={16} />
            <span className="text-xs font-medium">Quick Actions</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/apply-units')}
            className="px-4 py-1.5 rounded-lg bg-gold text-charcoal font-bold text-sm hover:bg-yellow-400"
          >
            Browse Units
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          const isSystem = msg.role === 'system';

          return (
            <div key={msg.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in`}>
              {isSystem ? (
                <div className="flex flex-col">
                  <div className="inline-block rounded-xl bg-gray-200 p-3 text-gray-600 text-sm shadow-sm">
                    {msg.content}
                  </div>
                </div>
              ) : isUser ? (
                <div className="flex flex-col">
                  <div className="inline-block rounded-xl bg-gold p-3 text-charcoal text-sm shadow-sm">
                    {msg.content}
                  </div>
                  <div className="text-[10px] text-gray-500 mt-0.5">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col">
                  <div className="flex items-start gap-2">
                    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-white text-charcoal font-bold text-xs shadow-sm">
                      <Bot size={14} />
                    </div>
                    <div className="inline-block rounded-xl bg-white p-3 text-gray-800 text-sm shadow-sm border border-gray-200">
                      {msg.content}
                      {msg.success === false && (
                        <div className="flex items-center gap-1 mt-2">
                          <AlertTriangle size={12} className="text-red-500" />
                          <span className="text-xs text-red-600 font-medium">
                            {msg.data?.message || 'Error'}
                          </span>
                        </div>
                      )}
                      {msg.data && msg.success && msg.intent === 'approve' && (
                        <div className="mt-2 p-2 rounded-lg bg-green-50 text-green-700 text-xs border border-green-200">
                          <CheckCircle2 size={14} className="mr-1" /> Application approved! Invitation sent to {msg.data?.tenant_email}
                        </div>
                      )}
                      {msg.data && msg.success && msg.intent === 'reject' && (
                        <div className="mt-2 p-2 rounded-lg bg-red-50 text-red-700 text-xs border border-red-200">
                          <XIcon size={14} className="mr-1" /> Application rejected: {msg.data?.reason}
                        </div>
                      )}
                      {msg.data && msg.success && msg.intent === 'pending' && (
                        <div className="mt-2 p-2 rounded-lg bg-blue-50 text-blue-700 text-xs border border-blue-200">
                          <Clock size={14} className="mr-1" /> {msg.data?.length} pending application(s)
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-[10px] text-gray-500 mt-0.5">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
        {loading && (
          <div className="flex justify-start">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center w-6 h-6 rounded-full bg-white text-charcoal font-bold text-xs shadow-sm">
                <Bot size={14} className="animate-pulse" />
              </div>
              <div className="inline-block rounded-xl bg-white p-3 text-gray-800 text-sm shadow-sm border border-gray-200 animate-pulse">
                Typing...
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {suggestionsOpen && (
        <div className="absolute top-16 left-4 right-4 z-50 flex flex-col gap-1" onClick={(e) => e.stopPropagation()}>
          {suggestions.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => handleSuggestionClick(s.message)}
              className="w-full text-left px-3 py-2 rounded-lg border border-gray-200 bg-white text-gray-700 text-sm hover:bg-gray-50 hover:text-charcoal transition-colors"
            >
              {s.label}
            </button>
          ))}
        </div>
      )}

      <div className="px-4 py-3 bg-white border-t border-gray-200">
        <div className="flex items-center gap-2">
          {error && (
            <div className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 text-red-600 text-sm">
              <AlertTriangle size={14} /> {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="flex-1">
            <div className="relative">
              <input
                type="text"
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder={isStaff ? "Type '/help' for commands..." : "Type your message..."}
                disabled={loading}
                className="w-full pl-4 pr-10 py-2.5 rounded-lg border border-gray-300 bg-white text-gray-900 focus:ring-2 focus:ring-gold focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="absolute right-2 top-2 flex items-center justify-center w-8 h-8 rounded-lg bg-gold text-charcoal hover:bg-yellow-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Send size={16} />
              </button>
            </div>
          </form>
        </div>
        <p className="text-[10px] text-gray-400 mt-1">
          {isStaff ? 'Bot responses are logged for audit.' : 'Powered by Jump PropTech AI Assistant'}
        </p>
      </div>
    </div>
  );
}
