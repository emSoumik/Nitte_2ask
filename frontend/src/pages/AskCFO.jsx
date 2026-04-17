import React, { useEffect, useState } from 'react';
import { askCfo, getInsights } from '../api';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, 
  Database, 
  Info, 
  Search,
  Zap,
  MessageCircle,
  ArrowRight,
  ShieldCheck,
  Terminal
} from 'lucide-react';

const starterPrompts = [
  'What is my estimated GST liability?',
  'Which clients pay late most often?',
  'How long is my runway if spending continues?',
  'What should I follow up this week?',
];

export default function AskCFO() {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState(null);
  const [insights, setInsights] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getInsights()
      .then(setInsights)
      .catch((err) => setError(err.message));
  }, []);

  const submit = async (event) => {
    if (event) event.preventDefault();
    if (!question.trim()) return;
    
    setLoading(true);
    setError('');
    try {
      const response = await askCfo(question);
      setAnswer(response);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const selectPrompt = (p) => {
    setQuestion(p);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-[1200px] mx-auto space-y-12 pb-20"
    >
      <header>
        <h1 className="text-[32px] font-bold tracking-tight text-[var(--text-primary)]">Ask CFO</h1>
        <p className="text-[15px] text-[var(--text-secondary)] mt-1">Intelligence driven by your artifacts and ledger.</p>
      </header>

      <div className="grid gap-12 lg:grid-cols-[1.3fr,0.7fr]">
        <div className="space-y-8">
          <div className="apple-card p-1">
            <form onSubmit={submit} className="relative">
              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="How much was my software spend last month?"
                className="w-full bg-transparent border-none py-8 px-8 text-[18px] text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:outline-none min-h-[140px] resize-none font-medium"
              />
              <div className="flex items-center justify-between p-6 border-t border-[var(--border-primary)]">
                <div className="flex flex-wrap gap-2">
                  {starterPrompts.map((p) => (
                    <button 
                      key={p} 
                      type="button" 
                      onClick={() => selectPrompt(p)}
                      className="px-3 py-1.5 rounded-lg bg-[var(--accent-secondary)] text-[11px] font-bold text-[var(--text-secondary)] uppercase hover:text-[var(--text-primary)] transition-all"
                    >
                      {p}
                    </button>
                  ))}
                </div>
                <button 
                  disabled={loading || !question.trim()}
                  className="apple-button w-12 h-12 !p-0"
                >
                  {loading ? <Zap className="w-5 h-5 animate-pulse" /> : <Send className="w-5 h-5" />}
                </button>
              </div>
            </form>
          </div>

          <AnimatePresence mode="wait">
            {error && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-4 rounded-xl bg-red-500/5 text-red-500 text-[13px] border border-red-500/10"
              >
                {error}
              </motion.div>
            )}

            {answer && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-12"
              >
                <div className="apple-card p-10">
                  <div className="flex items-center gap-2 mb-8 text-[var(--text-secondary)]">
                    <Search className="w-4 h-4" />
                    <span className="text-[11px] font-bold uppercase tracking-tight">Intelligence Synthesis</span>
                  </div>
                  <p className="text-[22px] font-bold leading-tight text-[var(--text-primary)] mb-8">
                    {answer.answer}
                  </p>
                  
                  <div className="p-5 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-primary)] flex items-start gap-4">
                     <div className="w-5 h-5 rounded-full bg-[var(--text-primary)] flex items-center justify-center mt-0.5 shadow-sm">
                        <Info className="w-3 h-3 text-[var(--bg-primary)]" />
                     </div>
                     <div className="flex-1">
                        <span className="text-[11px] font-bold text-[var(--text-secondary)] uppercase block mb-1">Reasoning Engine</span>
                        <p className="text-[13px] text-[var(--text-primary)] leading-relaxed font-medium">{answer.why}</p>
                     </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {answer.supporting_items.map((item, i) => (
                    <div key={i} className="apple-card p-5 flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-[var(--text-primary)]" />
                      <span className="text-[13px] font-semibold text-[var(--text-primary)]">{item}</span>
                    </div>
                  ))}
                </div>

                {answer.sources?.length > 0 && (
                  <div className="space-y-6">
                    <h3 className="text-[14px] font-bold text-[var(--text-secondary)] uppercase tracking-tight px-2">Verified Artifact Proofs</h3>
                    {answer.sources.map((source, i) => (
                      <div key={i} className="apple-card p-8">
                        <div className="flex justify-between items-center mb-6">
                          <div className="flex items-center gap-3">
                            <ShieldCheck className="w-4 h-4 text-[var(--text-primary)]" />
                            <span className="text-[13px] font-bold">{source.source_label}</span>
                            <span className="px-2 py-0.5 rounded-full bg-[var(--accent-secondary)] text-[var(--text-secondary)] text-[9px] font-bold uppercase tracking-wider">
                              {source.source_type}
                            </span>
                          </div>
                          <span className="text-[11px] font-mono font-bold text-[var(--text-secondary)]">Confidence {Math.round(source.score * 100)}%</span>
                        </div>
                        <div className="bg-[var(--bg-secondary)] p-5 rounded-xl border border-[var(--border-primary)]">
                           <p className="text-[12px] font-mono text-[var(--text-secondary)] leading-relaxed">
                            {source.excerpt}
                           </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-8">
           <div className="apple-card p-8">
              <h3 className="text-[16px] font-bold mb-6 flex items-center gap-2">
                <Zap className="w-4 h-4" />
                Active Heuristics
              </h3>
              <div className="space-y-6">
                {insights.map((insight, i) => (
                  <div key={i} className="group cursor-default">
                    <h4 className="text-[14px] font-bold mb-1 group-hover:underline">{insight.title}</h4>
                    <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed italic mb-3">"{insight.explanation}"</p>
                    <div className="flex items-center gap-2">
                       <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded bg-[var(--text-primary)] text-[var(--bg-primary)] uppercase tracking-tighter`}>{insight.priority} priority</span>
                    </div>
                  </div>
                ))}
              </div>
           </div>

           <div className="p-8 rounded-2xl bg-[var(--accent-secondary)] border border-[var(--border-primary)] shadow-inner">
               <h4 className="text-[13px] font-bold mb-2">Protocol Note</h4>
               <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">
                  Answers are synthesized using a multi-step retrieval process: (1) Artifact Index pass, (2) Ledger Vector search, (3) Hybrid cross-verification.
               </p>
           </div>
        </div>
      </div>
    </motion.div>
  );
}
