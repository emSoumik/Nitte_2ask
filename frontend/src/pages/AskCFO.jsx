import React, { useEffect, useState, useRef, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import { askCfo, getInsights } from '../api';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, 
  Search,
  Zap,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Plus
} from 'lucide-react';
import { useLocation } from 'react-router-dom';

const starterPrompts = [
  'Analyze my top 3 expense categories this month.',
  'What is my estimated GST liability across all open invoices?',
  'Identify any unusual spending patterns in my recent ledger.',
];

/* ─── Components ───────────────────────────────────── */

const ReasoningBlock = ({ content }) => {
  const [open, setOpen] = useState(false);
  if (!content) return null;
  return (
    <div style={{ marginBottom: 16 }}>
      <button 
        onClick={() => setOpen(!open)}
        style={{ 
          display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', 
          borderRadius: 12, backgroundColor: 'var(--bg-tertiary)', border: 'none',
          fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', cursor: 'pointer'
        }}
      >
        {open ? <ChevronUp size={14}/> : <ChevronDown size={14}/>}
        {open ? 'Hide Reasoning' : 'Reasoning Process...'}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            style={{ overflow: 'hidden' }}
          >
            <div style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text-secondary)', fontStyle: 'italic', borderLeft: '2px solid var(--border-primary)', margin: '8px 0 0 12px' }}>
              {content}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const SourceItem = ({ source }) => (
  <div style={{ 
    display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', 
    borderRadius: 14, backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-primary)',
    fontSize: 13, fontWeight: 500, width: '100%', transition: 'all 0.2s ease-in-out'
  }}>
    <div style={{ 
      display: 'flex', alignItems: 'center', justifyContent: 'center', 
      width: 28, height: 28, borderRadius: 8, backgroundColor: 'rgba(34, 197, 94, 0.1)', flexShrink: 0
    }}>
      <ShieldCheck size={16} color="var(--green)" />
    </div>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 8px', alignItems: 'center', flex: 1, overflow: 'hidden' }}>
      <span style={{ color: 'var(--text-primary)', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        {source.source_label}
      </span>
      <span style={{ 
        fontSize: 10, fontWeight: 800, color: 'var(--text-muted)', 
        textTransform: 'uppercase', letterSpacing: '0.04em',
        backgroundColor: 'var(--bg-primary)', padding: '2px 8px', borderRadius: 4, border: '1px solid var(--border-subtle)'
      }}>
        {source.source_type.replace(/_/g, ' ')}
      </span>
    </div>
    <div style={{ 
      marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 4, 
      fontSize: 11, fontWeight: 800, color: 'var(--text-secondary)'
    }}>
      <span style={{ color: 'var(--accent-primary)' }}>{Math.round(source.score * 100)}%</span>
      <span style={{ fontSize: 9, opacity: 0.6 }}>CORRELATION</span>
    </div>
  </div>
);

const SuggestionChips = ({ suggestions, onSelect }) => {
  if (!suggestions?.length) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16, marginBottom: 32 }}
    >
      {suggestions.map((s, i) => (
        <button
          key={i}
          onClick={() => onSelect(s)}
          style={{
            padding: '10px 16px', borderRadius: 100, border: '1px solid var(--border-subtle)',
            backgroundColor: '#FFF', fontSize: 13, fontWeight: 600,
            color: 'var(--text-primary)', cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)', transition: 'all 0.15s ease'
          }}
        >
          {s}
        </button>
      ))}
    </motion.div>
  );
};

const Message = ({ msg }) => (
  <motion.div 
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    style={{ 
      display: 'flex', 
      flexDirection: 'column',
      alignItems: msg.from === 'user' ? 'flex-end' : 'flex-start',
      gap: 12,
      marginBottom: 32
    }}
  >
    <div 
      style={{ 
        maxWidth: '85%',
        padding: msg.from === 'user' ? '16px 24px' : '0',
        borderRadius: 24,
        backgroundColor: msg.from === 'user' ? '#000' : 'transparent',
        color: msg.from === 'user' ? '#FFF' : '#000',
        fontSize: msg.from === 'user' ? 18 : 17,
        fontWeight: msg.from === 'user' ? 500 : 400,
        boxShadow: msg.from === 'user' ? '0 4px 12px rgba(0,0,0,0.1)' : 'none'
      }}
    >
      {msg.from === 'assistant' ? (
        <div style={{ padding: '24px 32px', borderRadius: 32, backgroundColor: '#FFF', border: '1px solid var(--card-border)', boxShadow: 'var(--card-shadow)' }}>
          <ReasoningBlock content={msg.why} />
          <div className="prose max-w-none">
            <ReactMarkdown>{msg.content}</ReactMarkdown>
          </div>
          {msg.sources?.length > 0 && (
            <div style={{ marginTop: 24, borderTop: '1px solid var(--border-subtle)', paddingTop: 20 }}>
               <p style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 12 }}>Evidence Trail</p>
               <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {msg.sources.map((s, i) => <SourceItem key={i} source={s} />)}
               </div>
            </div>
          )}
        </div>
      ) : (
        msg.content
      )}
    </div>
  </motion.div>
);

export default function AskCFO() {
  const location = useLocation();
  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem('cfo_chat_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [insights, setInsights] = useState([]);
  const chatEndRef = useRef(null);

  useEffect(() => {
    getInsights().then(setInsights);
    if (location.state?.question) {
      onSubmit(null, location.state.question);
    }
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    try {
      localStorage.setItem('cfo_chat_history', JSON.stringify(messages));
    } catch {
      // localStorage quota exceeded or unavailable — silently skip
    }
  }, [messages]);

  const onSubmit = async (e, forcedQuery) => {
    if (e) e.preventDefault();
    const query = forcedQuery || input;
    if (!query.trim()) return;

    const userMsg = { from: 'user', content: query, id: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await askCfo(query);
      const assistantMsg = {
        from: 'assistant',
        content: res.answer,
        why: res.why,
        sources: res.sources,
        suggestions: res.suggested_questions || [],
        id: Date.now() + 1
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch (err) {
      const errMsg = { from: 'assistant', content: '❌ Error: ' + err.message, id: Date.now() + 1 };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      maxWidth: 900, height: '100vh', margin: '0 auto', 
      display: 'flex', flexDirection: 'column', padding: '40px 20px' 
    }}>
      
      {/* Header */}
      <header style={{ marginBottom: 40, borderBottom: '1px solid var(--border-subtle)', paddingBottom: 20, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 900, color: '#000', letterSpacing: '-0.05em' }}>Ask CFO</h1>
          <p style={{ fontSize: 16, color: 'var(--text-secondary)' }}>Ledger-grounded financial reasoning engine.</p>
        </div>
        {messages.length > 0 && (
          <button
            onClick={() => {
              setMessages([]);
              localStorage.removeItem('cfo_chat_history');
            }}
            style={{
              padding: '8px 16px', borderRadius: 100, border: '1px solid var(--border-subtle)',
              backgroundColor: 'transparent', fontSize: 12, fontWeight: 700,
              color: 'var(--text-muted)', cursor: 'pointer', marginBottom: 4
            }}
          >
            Clear chat
          </button>
        )}
      </header>

      {/* Conversation Area */}
      <div style={{ flex: 1, overflowY: 'auto', paddingBottom: 100, scrollbarWidth: 'none' }}>
        <AnimatePresence>
          {messages.length === 0 && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ padding: '100px 0', textAlign: 'center' }}
            >
              <Zap size={48} style={{ opacity: 0.1, margin: '0 auto 20px' }}/>
              <p style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-muted)' }}>How can I help with your ledger today?</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginTop: 32 }}>
                {starterPrompts.map(p => (
                   <button 
                     key={p} onClick={() => onSubmit(null, p)}
                     style={{ 
                       padding: '12px 20px', borderRadius: 100, border: '1px solid var(--border-subtle)',
                       backgroundColor: '#FFF', fontSize: 13, fontWeight: 700, cursor: 'pointer'
                     }}
                   >
                     {p}
                   </button>
                ))}
              </div>
            </motion.div>
          )}
          {messages.map((m) => <Message key={m.id} msg={m} />)}
          {loading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', gap: 12, marginBottom: 32 }}>
              <div style={{ padding: '24px 32px', borderRadius: 32, backgroundColor: '#FFF', border: '1px solid var(--card-border)', boxShadow: 'var(--card-shadow)' }}>
                <div style={{ display: 'flex', gap: 8 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#000', animation: 'bounce 0.6s infinite' }} />
                  <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#000', animation: 'bounce 0.6s infinite 0.2s' }} />
                  <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#000', animation: 'bounce 0.6s infinite 0.4s' }} />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!loading && messages.length > 0 && messages[messages.length - 1].from === 'assistant' && (
          <SuggestionChips
            suggestions={messages[messages.length - 1].suggestions}
            onSelect={(text) => onSubmit(null, text)}
          />
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Floating Input */}
      <div style={{ position: 'sticky', bottom: 40, width: '100%', maxWidth: 840, margin: '0 auto' }}>
        <form 
          onSubmit={onSubmit}
          style={{ 
            backgroundColor: '#FFF', borderRadius: 24, boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
            border: '1px solid var(--border-primary)', padding: 8, display: 'flex', alignItems: 'center', gap: 8
          }}
        >
          <button type="button" style={{ width: 40, height: 40, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-muted)' }}>
             <Plus size={20} />
          </button>
          <input 
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Ask your CFO anything..."
            style={{ flex: 1, border: 'none', backgroundColor: 'transparent', padding: '12px', fontSize: 17, outline: 'none' }}
          />
          <button 
            type="submit" 
            disabled={loading || !input.trim()}
            style={{ 
              width: 48, height: 48, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', 
              border: 'none', backgroundColor: '#000', color: '#FFF', cursor: 'pointer',
              opacity: (loading || !input.trim()) ? 0.3 : 1, transition: 'all 0.2s'
            }}
          >
            <Send size={18} />
          </button>
        </form>
      </div>

    </div>
  );
}
