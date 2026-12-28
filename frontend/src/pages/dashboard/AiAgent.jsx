import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import {
  Bot,
  Globe,
  Sparkles,
  Lock,
  RefreshCw,
  Power,
  Trash2,
  Save,
  CheckCircle2,
  AlertTriangle,
  FileText,
  BarChart3,
  DollarSign,
  PlusCircle,
  BookOpen,
  MessageSquare,
  Send,
  X,
  Zap,
  Clock,
} from 'lucide-react';

export default function AiAgent() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [agent, setAgent] = useState(null);
  const [plan, setPlan] = useState('starter');
  const [isLocked, setIsLocked] = useState(false);
  const [quotaLimit, setQuotaLimit] = useState(0);
  const [monthlyUsage, setMonthlyUsage] = useState(0);
  const [monthlyCostUSD, setMonthlyCostUSD] = useState('0.0000');
  const [totalTokens, setTotalTokens] = useState(0);

  // Form states for creation
  const [trainingType, setTrainingType] = useState('website'); // 'website' | 'custom'
  const [formData, setFormData] = useState({
    name: 'Growthwapi Assistant',
    website_url: '',
    business_type: 'E-commerce',
    custom_instructions: 'Be polite, helpful, and answer concisely. If a user asks for human support, direct them to wait for a live team member.',
    custom_knowledge: '',
  });
  const [submitting, setSubmitting] = useState(false);

  // Form states for editing instructions & extra knowledge
  const [editInstructions, setEditInstructions] = useState('');
  const [savingInstructions, setSavingInstructions] = useState(false);
  const [retraining, setRetraining] = useState(false);

  // Extra knowledge addition state
  const [extraKnowledgeText, setExtraKnowledgeText] = useState('');
  const [extraKnowledgeLabel, setExtraKnowledgeLabel] = useState('Custom FAQ / Policy');
  const [addingKnowledge, setAddingKnowledge] = useState(false);

  // Test Chat Simulator state
  const [testChatOpen, setTestChatOpen] = useState(false);
  const [testChatMessages, setTestChatMessages] = useState([
    { sender: 'bot', text: 'Hello! I am your AI Assistant. Ask me anything to test my responses.' }
  ]);
  const [testInput, setTestInput] = useState('');
  const [testSending, setTestSending] = useState(false);

  // Bot Mode Switch ('ai' | 'keywords' | 'drip') + No-Code Keyword Rules + Drip Sequences state
  const [botTab, setBotTab] = useState('ai');
  const [keywordRules, setKeywordRules] = useState([]);
  const [kwForm, setKwForm] = useState({ keyword: '', match_type: 'contains', reply_text: '' });
  const [savingKw, setSavingKw] = useState(false);

  const [dripSequences, setDripSequences] = useState([]);
  const [dripName, setDripName] = useState('');
  const [dripTriggerTag, setDripTriggerTag] = useState('');
  const [dripSteps, setDripSteps] = useState([
    { delay_hours: 0, message_text: 'Hi {{name}}, thanks for connecting with us! Let us know how we can help.' },
    { delay_hours: 24, message_text: 'Hi {{name}}, just checking in! Did you get a chance to review our offer?' },
  ]);
  const [savingDrip, setSavingDrip] = useState(false);
  const [enrollModalSeq, setEnrollModalSeq] = useState(null);
  const [enrollPhones, setEnrollPhones] = useState('');
  const [enrollTag, setEnrollTag] = useState('');
  const [enrolling, setEnrolling] = useState(false);

  const handleSendTestMessage = async (e) => {
    e.preventDefault();
    if (!testInput.trim() || testSending || !agent) return;
    const userMsg = testInput.trim();
    setTestInput('');
    setTestChatMessages((prev) => [...prev, { sender: 'user', text: userMsg }]);
    setTestSending(true);
    try {
      const res = await api.post(`/api/ai-agent/${agent.id}/test-chat`, { message: userMsg });
      setTestChatMessages((prev) => [
        ...prev,
        { sender: 'bot', text: res.data.reply, needs_human: res.data.needs_human },
      ]);
    } catch (err) {
      setTestChatMessages((prev) => [
        ...prev,
        { sender: 'bot', text: err.response?.data?.error || 'Failed to get AI response. Check your OpenAI API key or server logs.' },
      ]);
    } finally {
      setTestSending(false);
    }
  };

  // Fetch Agent data from backend
  const fetchAgentData = async () => {
    try {
      const res = await api.get('/api/ai-agent');
      setAgent(res.data.agent);
      setPlan(res.data.plan);
      setIsLocked(res.data.isLocked);
      setQuotaLimit(res.data.quotaLimit);
      setMonthlyUsage(res.data.monthlyUsage);
      setMonthlyCostUSD(res.data.monthlyCostUSD);
      setTotalTokens(res.data.totalTokens);
      if (res.data.agent) {
        setEditInstructions(res.data.agent.custom_instructions || '');
      }
    } catch (err) {
      console.error('Failed to fetch AI Agent data:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchKeywordRules = async () => {
    try {
      const res = await api.get('/api/whatsapp/keyword-flows');
      setKeywordRules(res.data || []);
    } catch {
      // ignore if table not yet migrated
    }
  };

  const fetchDripSequences = async () => {
    try {
      const res = await api.get('/api/whatsapp/drip-sequences');
      setDripSequences(res.data || []);
    } catch {
      // ignore if table not yet migrated
    }
  };

  useEffect(() => {
    fetchAgentData();
    fetchKeywordRules();
    fetchDripSequences();
  }, []);

  const handleCreateDripSequence = async (e) => {
    e.preventDefault();
    if (!dripName.trim()) return toast.error('Sequence name is required.');
    setSavingDrip(true);
    try {
      await api.post('/api/whatsapp/drip-sequences', {
        name: dripName.trim(),
        trigger_tag: dripTriggerTag.trim(),
        steps: dripSteps,
      });
      toast.success('Drip sequence created!');
      setDripName('');
      setDripTriggerTag('');
      fetchDripSequences();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create drip sequence');
    } finally {
      setSavingDrip(false);
    }
  };

  const handleToggleDrip = async (seq) => {
    try {
      await api.patch(`/api/whatsapp/drip-sequences/${seq.id}`, { is_active: !seq.is_active });
      fetchDripSequences();
    } catch {
      toast.error('Failed to update sequence');
    }
  };

  const handleDeleteDrip = async (id) => {
    if (!window.confirm('Delete this drip sequence and all active enrollments?')) return;
    try {
      await api.delete(`/api/whatsapp/drip-sequences/${id}`);
      toast.success('Drip sequence deleted');
      fetchDripSequences();
    } catch {
      toast.error('Failed to delete sequence');
    }
  };

  const handleEnrollContacts = async (e) => {
    e.preventDefault();
    if (!enrollModalSeq) return;
    const phones = enrollPhones
      .split(/[\n,]+/)
      .map((p) => p.trim())
      .filter(Boolean);
    if (phones.length === 0 && !enrollTag.trim()) {
      return toast.error('Enter phone numbers or a contact tag to enroll.');
    }
    setEnrolling(true);
    try {
      const res = await api.post(`/api/whatsapp/drip-sequences/${enrollModalSeq.id}/enroll`, {
        phones: phones.length > 0 ? phones : undefined,
        tag: enrollTag.trim() || undefined,
      });
      toast.success(`Enrolled ${res.data?.enrolledCount || 0} contacts into "${enrollModalSeq.name}"!`);
      setEnrollModalSeq(null);
      setEnrollPhones('');
      setEnrollTag('');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to enroll contacts');
    } finally {
      setEnrolling(false);
    }
  };

  const handleAddKeywordRule = async (e) => {
    e.preventDefault();
    if (!kwForm.keyword.trim() || !kwForm.reply_text.trim()) {
      return toast.error('Trigger keyword and reply text are required.');
    }
    setSavingKw(true);
    try {
      await api.post('/api/whatsapp/keyword-flows', kwForm);
      toast.success('Keyword rule added!');
      setKwForm({ keyword: '', match_type: 'contains', reply_text: '' });
      fetchKeywordRules();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add rule');
    } finally {
      setSavingKw(false);
    }
  };

  const handleToggleKeywordRule = async (rule) => {
    try {
      await api.patch(`/api/whatsapp/keyword-flows/${rule.id}`, { is_active: !rule.is_active });
      fetchKeywordRules();
    } catch {
      toast.error('Failed to update rule');
    }
  };

  const handleDeleteKeywordRule = async (id) => {
    if (!window.confirm('Delete this keyword auto-reply rule?')) return;
    try {
      await api.delete(`/api/whatsapp/keyword-flows/${id}`);
      toast.success('Rule deleted');
      fetchKeywordRules();
    } catch {
      toast.error('Failed to delete rule');
    }
  };

  // Poll status while agent is in 'crawling' state
  useEffect(() => {
    let interval;
    if (agent && agent.status === 'crawling') {
      interval = setInterval(() => {
        fetchAgentData();
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [agent]);

  // Handle AI Agent Creation
  const handleCreateAgent = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error('Please enter an Agent Name.');
      return;
    }

    if (trainingType === 'website' && !formData.website_url.trim()) {
      toast.error('Please enter your Website URL.');
      return;
    }

    if (trainingType === 'custom' && (!formData.custom_knowledge || formData.custom_knowledge.trim().length < 10)) {
      toast.error('Please enter your custom business details or FAQs in the knowledge box.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        training_type: trainingType,
      };
      const res = await api.post('/api/ai-agent/create', payload);
      toast.success(res.data.message || 'AI Agent created successfully!');
      setAgent(res.data.agent);
      fetchAgentData();
    } catch (err) {
      console.error('Create agent error:', err);
      toast.error(err.response?.data?.error || 'Failed to create AI Agent.');
    } finally {
      setSubmitting(false);
    }
  };

  // Toggle active/inactive
  const handleToggleStatus = async () => {
    if (!agent) return;
    try {
      const res = await api.patch(`/api/ai-agent/${agent.id}/toggle`);
      setAgent(res.data.agent);
      toast.success(res.data.message);
    } catch (err) {
      toast.error('Failed to update agent status.');
    }
  };

  // Retrain / Re-crawl
  const handleRetrain = async () => {
    if (!agent) return;
    setRetraining(true);
    try {
      await api.post(`/api/ai-agent/${agent.id}/retrain`);
      toast.success('Website re-crawling started in background!');
      fetchAgentData();
    } catch (err) {
      toast.error('Failed to initiate re-crawling.');
    } finally {
      setRetraining(false);
    }
  };

  // Save instructions
  const handleSaveInstructions = async () => {
    if (!agent) return;
    setSavingInstructions(true);
    try {
      const res = await api.put(`/api/ai-agent/${agent.id}/instructions`, {
        custom_instructions: editInstructions,
      });
      setAgent(res.data.agent);
      toast.success('Custom instructions saved successfully!');
    } catch (err) {
      toast.error('Failed to save instructions.');
    } finally {
      setSavingInstructions(false);
    }
  };

  // Add extra custom knowledge
  const handleAddExtraKnowledge = async (e) => {
    e.preventDefault();
    if (!extraKnowledgeText.trim() || extraKnowledgeText.trim().length < 5) {
      toast.error('Please enter text to add to the knowledge base.');
      return;
    }

    setAddingKnowledge(true);
    try {
      const res = await api.post(`/api/ai-agent/${agent.id}/add-knowledge`, {
        custom_knowledge: extraKnowledgeText,
        source_label: extraKnowledgeLabel || 'Custom Entry',
      });
      toast.success(res.data.message || 'Custom knowledge added!');
      setExtraKnowledgeText('');
      fetchAgentData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add custom knowledge.');
    } finally {
      setAddingKnowledge(false);
    }
  };

  // Delete Agent
  const handleDeleteAgent = async () => {
    if (!agent) return;
    if (!window.confirm('Are you sure you want to delete this AI Agent? All learned knowledge chunks will be removed.')) {
      return;
    }
    try {
      await api.delete(`/api/ai-agent/${agent.id}`);
      toast.success('AI Agent deleted.');
      setAgent(null);
      fetchAgentData();
    } catch (err) {
      toast.error('Failed to delete AI Agent.');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <RefreshCw className="w-8 h-8 animate-spin text-brand-orange" />
      </div>
    );
  }

  // Reusable Drip / Automated Follow-up Sequences Panel
  const renderDripSequencesPanel = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs space-y-5">
        <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
          <div className="p-2 bg-blue-100 text-brand-blue rounded-xl">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900">Automated Drip Follow-up Sequences</h2>
            <p className="text-xs text-gray-500">
              Schedule multi-day follow-up messages (e.g., Immediate, Day 1, Day 3, Day 5). Supports <code className="bg-gray-100 px-1 rounded">&#123;&#123;name&#125;&#125;</code> personalization!
            </p>
          </div>
        </div>

        <form onSubmit={handleCreateDripSequence} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Sequence Name *</label>
              <input
                type="text"
                required
                value={dripName}
                onChange={(e) => setDripName(e.target.value)}
                placeholder="e.g. New Lead 5-Day Nurture"
                className="w-full px-3.5 py-2 border border-gray-300 rounded-xl text-xs outline-none focus:ring-2 focus:ring-brand-blue"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Target Tag (Optional)</label>
              <input
                type="text"
                value={dripTriggerTag}
                onChange={(e) => setDripTriggerTag(e.target.value)}
                placeholder="e.g. Website Lead"
                className="w-full px-3.5 py-2 border border-gray-300 rounded-xl text-xs outline-none focus:ring-2 focus:ring-brand-blue"
              />
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-gray-700">Follow-up Steps</label>
              <button
                type="button"
                onClick={() => setDripSteps([...dripSteps, { delay_hours: 48, message_text: '' }])}
                className="text-xs font-bold text-brand-blue hover:underline flex items-center gap-1"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                Add Step
              </button>
            </div>
            {dripSteps.map((step, idx) => (
              <div key={idx} className="p-3 bg-gray-50 border border-gray-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-gray-700">Step {idx + 1}</span>
                  <div className="flex items-center gap-2">
                    <label className="text-[11px] text-gray-500">Delay (hours):</label>
                    <input
                      type="number"
                      min={0}
                      value={step.delay_hours}
                      onChange={(e) => {
                        const next = [...dripSteps];
                        next[idx].delay_hours = Number(e.target.value);
                        setDripSteps(next);
                      }}
                      className="w-20 px-2 py-1 border border-gray-300 rounded-lg text-xs font-bold bg-white"
                    />
                    {dripSteps.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setDripSteps(dripSteps.filter((_, i) => i !== idx))}
                        className="text-red-500 hover:text-red-700 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <textarea
                  rows={2}
                  required
                  value={step.message_text}
                  onChange={(e) => {
                    const next = [...dripSteps];
                    next[idx].message_text = e.target.value;
                    setDripSteps(next);
                  }}
                  placeholder="Message text (use {{name}} for contact name)..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs bg-white outline-none focus:ring-2 focus:ring-brand-blue"
                />
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={savingDrip}
            className="px-5 py-2.5 bg-brand-blue hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors disabled:opacity-50"
          >
            {savingDrip ? 'Creating...' : '+ Create Drip Sequence'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-gray-900">Your Drip Sequences ({dripSequences.length})</h3>
        {dripSequences.length === 0 ? (
          <p className="text-xs text-gray-500 py-4 text-center">No drip sequences yet. Create your first follow-up sequence above!</p>
        ) : (
          <div className="space-y-3">
            {dripSequences.map((seq) => (
              <div key={seq.id} className="p-4 rounded-xl border border-gray-200 bg-gray-50/70 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-gray-900">{seq.name}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${seq.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-600'}`}>
                        {seq.is_active ? 'Active' : 'Paused'}
                      </span>
                      {seq.trigger_tag && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-brand-blue">
                          Tag: {seq.trigger_tag}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      {(seq.steps || []).length} automated steps
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEnrollModalSeq(seq);
                        setEnrollTag(seq.trigger_tag || '');
                      }}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-brand-orange text-white hover:bg-orange-600"
                    >
                      + Enroll Contacts
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleDrip(seq)}
                      className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold border border-gray-200 bg-white hover:bg-gray-100"
                    >
                      {seq.is_active ? 'Pause' : 'Resume'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteDrip(seq.id)}
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Enroll Contacts Modal */}
      {enrollModalSeq && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h3 className="font-bold text-gray-900 text-sm">Enroll Contacts in Drip</h3>
                <p className="text-xs text-gray-500">{enrollModalSeq.name}</p>
              </div>
              <button type="button" onClick={() => setEnrollModalSeq(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleEnrollContacts} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Enroll by Contact Tag</label>
                <input
                  type="text"
                  value={enrollTag}
                  onChange={(e) => setEnrollTag(e.target.value)}
                  placeholder="e.g. VIP, Website Lead"
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs outline-none focus:ring-2 focus:ring-brand-blue"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Or Paste Phone Numbers (one per line)</label>
                <textarea
                  rows={4}
                  value={enrollPhones}
                  onChange={(e) => setEnrollPhones(e.target.value)}
                  placeholder="919876543210"
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl font-mono text-xs outline-none focus:ring-2 focus:ring-brand-blue"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEnrollModalSeq(null)} className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl">
                  Cancel
                </button>
                <button type="submit" disabled={enrolling} className="px-5 py-2 bg-brand-blue text-white rounded-xl text-xs font-bold hover:bg-blue-700 disabled:opacity-50">
                  {enrolling ? 'Enrolling...' : 'Start Sequence'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );

  // Reusable Keyword & Menu Bot Panel
  const renderKeywordBotPanel = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs space-y-5">
        <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
          <div className="p-2 bg-amber-100 text-amber-700 rounded-xl">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900">No-Code Keyword &amp; Menu Auto-Reply Bot</h2>
            <p className="text-xs text-gray-500">
              Reply instantly when customers send keywords like <code className="bg-gray-100 px-1 rounded">hi</code>, <code className="bg-gray-100 px-1 rounded">price</code>, <code className="bg-gray-100 px-1 rounded">1</code>, or <code className="bg-gray-100 px-1 rounded">2</code>. Runs before AI Agent!
            </p>
          </div>
        </div>

        <form onSubmit={handleAddKeywordRule} className="space-y-4">
          <div className="grid sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-gray-700 mb-1">Trigger Keyword *</label>
              <input
                type="text"
                required
                value={kwForm.keyword}
                onChange={(e) => setKwForm({ ...kwForm, keyword: e.target.value })}
                placeholder="e.g. hi, price, menu, 1"
                className="w-full px-3.5 py-2 border border-gray-300 rounded-xl text-xs outline-none focus:ring-2 focus:ring-brand-orange"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Match Type</label>
              <select
                value={kwForm.match_type}
                onChange={(e) => setKwForm({ ...kwForm, match_type: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs font-semibold bg-white outline-none"
              >
                <option value="contains">Contains Keyword</option>
                <option value="exact">Exact Match</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Auto-Reply Message *</label>
            <textarea
              rows={3}
              required
              value={kwForm.reply_text}
              onChange={(e) => setKwForm({ ...kwForm, reply_text: e.target.value })}
              placeholder={"Welcome! Reply with:\n1 - View Pricing\n2 - Book Free Demo\n3 - Talk to Support"}
              className="w-full px-3.5 py-2 border border-gray-300 rounded-xl text-xs outline-none focus:ring-2 focus:ring-brand-orange"
            />
          </div>

          <button
            type="submit"
            disabled={savingKw}
            className="px-5 py-2.5 bg-brand-orange hover:bg-orange-600 text-white font-bold text-xs rounded-xl shadow-xs disabled:opacity-50"
          >
            {savingKw ? 'Saving Rule...' : '+ Add Keyword Rule'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-bold text-sm text-gray-900">Active Keyword Rules ({keywordRules.length})</h3>
        </div>
        {keywordRules.length === 0 ? (
          <div className="p-8 text-center text-xs text-gray-400">
            No keyword rules added yet. Add your first menu or keyword reply above!
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {keywordRules.map((rule) => (
              <div key={rule.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-gray-50">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full bg-orange-100 text-brand-orange font-mono font-bold text-xs">
                      {rule.keyword}
                    </span>
                    <span className="text-[10px] font-bold uppercase text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                      {rule.match_type}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      rule.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {rule.is_active ? 'Active' : 'Paused'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-700 whitespace-pre-wrap">{rule.reply_text}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleKeywordRule(rule)}
                    className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-bold text-gray-700 hover:bg-gray-100"
                  >
                    {rule.is_active ? 'Pause' : 'Enable'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteKeywordRule(rule.id)}
                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  // Locked View for Starter / Free Trial (AI Agent locked, Keyword Menu Bot still available!)
  if (isLocked) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Bot className="w-7 h-7 text-brand-orange" />
              AI Agent &amp; Keyword Bot
            </h1>
            <p className="text-gray-600 text-sm mt-1">
              Automate replies 24/7 with Keyword Menu rules or OpenAI Smart Agent.
            </p>
          </div>
          <div className="inline-flex p-1 bg-gray-100 rounded-xl border border-gray-200 gap-1 self-start flex-wrap">
            <button
              type="button"
              onClick={() => setBotTab('ai')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold ${botTab === 'ai' ? 'bg-white text-brand-dark shadow-2xs' : 'text-gray-600'}`}
            >
              🤖 AI Agent
            </button>
            <button
              type="button"
              onClick={() => setBotTab('keywords')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold ${botTab === 'keywords' ? 'bg-brand-orange text-white shadow-2xs' : 'text-gray-600'}`}
            >
              ⚡ Keyword Bot ({keywordRules.length})
            </button>
            <button
              type="button"
              onClick={() => setBotTab('drip')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold ${botTab === 'drip' ? 'bg-brand-blue text-white shadow-2xs' : 'text-gray-600'}`}
            >
              ⏱️ Drip Sequences ({dripSequences.length})
            </button>
          </div>
        </div>

        {botTab === 'keywords' ? renderKeywordBotPanel() : botTab === 'drip' ? renderDripSequencesPanel() : (
        <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-orange-200 rounded-2xl p-8 text-center max-w-3xl mx-auto shadow-sm">
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 text-brand-orange shadow-md border border-orange-100">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">AI Agent Feature is Locked</h2>
          <p className="text-gray-600 mt-2 max-w-lg mx-auto text-sm leading-relaxed">
            Your current plan (<span className="font-semibold capitalize text-brand-blue">{plan}</span>) does not include the AI WhatsApp Assistant. Upgrade to <b>Growth</b> or <b>Pro</b> to launch your custom AI agent — or use our free <b>Keyword Bot</b> tab above!
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 max-w-xl mx-auto text-left">
            <div className="bg-white p-4 rounded-xl border border-orange-200 shadow-xs">
              <div className="font-bold text-gray-900 text-lg">Growth Plan</div>
              <div className="text-brand-orange font-semibold">500 AI Replies / mo</div>
              <p className="text-xs text-gray-500 mt-1">Ideal for growing businesses needing 24/7 automated support.</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-orange-200 shadow-xs">
              <div className="font-bold text-gray-900 text-lg">Pro Plan</div>
              <div className="text-brand-orange font-semibold">2,000 AI Replies / mo</div>
              <p className="text-xs text-gray-500 mt-1">For high volume sales & customer service teams.</p>
            </div>
          </div>

          <button
            onClick={() => navigate('/dashboard/wallet')}
            className="mt-8 px-8 py-3 bg-gradient-to-r from-brand-orange to-orange-600 text-white font-semibold rounded-xl shadow-md hover:opacity-95 transition-all transform hover:-translate-y-0.5"
          >
            Upgrade Plan Now
          </button>
        </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="inline-flex p-1 bg-gray-100 rounded-xl border border-gray-200 gap-1 flex-wrap">
        <button
          type="button"
          onClick={() => setBotTab('ai')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${botTab === 'ai' ? 'bg-white text-brand-dark shadow-2xs' : 'text-gray-600'}`}
        >
          🤖 AI Smart Agent
        </button>
        <button
          type="button"
          onClick={() => setBotTab('keywords')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${botTab === 'keywords' ? 'bg-brand-orange text-white shadow-2xs' : 'text-gray-600'}`}
        >
          ⚡ Keyword &amp; Menu Bot ({keywordRules.length})
        </button>
        <button
          type="button"
          onClick={() => setBotTab('drip')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${botTab === 'drip' ? 'bg-brand-blue text-white shadow-2xs' : 'text-gray-600'}`}
        >
          ⏱️ Drip Sequences ({dripSequences.length})
        </button>
      </div>

      {botTab === 'keywords' ? renderKeywordBotPanel() : botTab === 'drip' ? renderDripSequencesPanel() : (
      <>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Bot className="w-7 h-7 text-brand-orange" />
            AI Agent Assistant
          </h1>
          <p className="text-gray-600 text-sm mt-1">
            Train an intelligent chatbot using your Website or Custom Business Knowledge to reply to WhatsApp customers automatically.
          </p>
        </div>

        {agent && (
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              onClick={handleToggleStatus}
              className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all shadow-xs ${
                agent.status === 'active'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                  : 'bg-gray-100 text-gray-700 border border-gray-300 hover:bg-gray-200'
              }`}
            >
              <Power className="w-4 h-4 shrink-0" />
              <span>{agent.status === 'active' ? 'Active (24/7)' : 'Paused'}</span>
            </button>

            <button
              onClick={() => setTestChatOpen(true)}
              className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 bg-gradient-to-r from-brand-orange to-orange-600 text-white text-xs sm:text-sm font-semibold rounded-xl hover:opacity-95 shadow-xs transition-all"
            >
              <MessageSquare className="w-4 h-4 shrink-0" />
              <span>Test Chat</span>
            </button>

            {agent.website_url && !agent.website_url.includes('Custom') && (
              <button
                onClick={handleRetrain}
                disabled={retraining || agent.status === 'crawling'}
                className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 bg-white border border-gray-300 text-gray-700 text-xs sm:text-sm font-semibold rounded-xl hover:bg-gray-50 shadow-xs transition-all disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 shrink-0 ${retraining || agent.status === 'crawling' ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">{agent.status === 'crawling' ? 'Learning Website...' : 'Re-Crawl Website'}</span>
                <span className="sm:hidden">Re-Crawl</span>
              </button>
            )}

            <button
              onClick={handleDeleteAgent}
              className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-xl transition-all border border-transparent hover:border-red-200"
              title="Delete AI Agent"
            >
              <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        )}
      </div>

      {/* NO AGENT YET — CREATE AGENT FORM */}
      {!agent ? (
        <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm max-w-3xl">
          <div className="flex items-center gap-3 border-b border-gray-100 pb-4 mb-6">
            <div className="p-2 bg-orange-100 text-brand-orange rounded-lg">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Setup Your AI WhatsApp Agent</h2>
              <p className="text-xs text-gray-500">Choose how you want to train your AI Assistant.</p>
            </div>
          </div>

          {/* Training Mode Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-6">
            <button
              type="button"
              onClick={() => setTrainingType('website')}
              className={`p-4 rounded-xl border text-left flex items-start gap-3 transition-all ${
                trainingType === 'website'
                  ? 'border-brand-orange bg-orange-50/60 ring-2 ring-brand-orange/20'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <div className={`p-2 rounded-lg ${trainingType === 'website' ? 'bg-brand-orange text-white' : 'bg-gray-100 text-gray-600'}`}>
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-sm text-gray-900">🌐 Website Crawler</div>
                <div className="text-xs text-gray-500 mt-0.5">Scan your website & internal pages automatically.</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setTrainingType('custom')}
              className={`p-4 rounded-xl border text-left flex items-start gap-3 transition-all ${
                trainingType === 'custom'
                  ? 'border-brand-orange bg-orange-50/60 ring-2 ring-brand-orange/20'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <div className={`p-2 rounded-lg ${trainingType === 'custom' ? 'bg-brand-orange text-white' : 'bg-gray-100 text-gray-600'}`}>
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-sm text-gray-900">📝 Custom Text / Q&A</div>
                <div className="text-xs text-gray-500 mt-0.5">Paste product info, pricing, policies, or FAQs directly.</div>
              </div>
            </button>
          </div>

          <form onSubmit={handleCreateAgent} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Agent Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Support Bot, Sales Assistant"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-orange focus:border-brand-orange outline-none text-sm"
                required
              />
            </div>

            {trainingType === 'website' ? (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Website URL <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Globe className="w-5 h-5 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="url"
                    value={formData.website_url}
                    onChange={(e) => setFormData({ ...formData, website_url: e.target.value })}
                    placeholder="https://yourdomain.com"
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-orange focus:border-brand-orange outline-none text-sm"
                    required
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">Our crawler will scan up to 20 internal pages of your website automatically.</p>
              </div>
            ) : (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Custom Business Knowledge & FAQs <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={6}
                  value={formData.custom_knowledge}
                  onChange={(e) => setFormData({ ...formData, custom_knowledge: e.target.value })}
                  placeholder={`Paste your business details, pricing, product list, or Q&A pairs here...\n\nExample:\n- Store Timings: 10 AM to 8 PM (Mon-Sat)\n- Return Policy: 7 days hassle-free return\n- Q: What are your shipping rates?\n  A: Free delivery on orders above ₹499.`}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-orange focus:border-brand-orange outline-none text-sm font-mono text-xs"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">The AI will convert your custom text into vector embeddings and answer customer WhatsApp queries from this knowledge!</p>
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Business Industry / Type</label>
              <select
                value={formData.business_type}
                onChange={(e) => setFormData({ ...formData, business_type: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-orange focus:border-brand-orange outline-none text-sm bg-white"
              >
                <option value="E-commerce">E-commerce / Retail</option>
                <option value="Healthcare">Healthcare & Wellness</option>
                <option value="Education">Education & Courses</option>
                <option value="Real Estate">Real Estate</option>
                <option value="Finance">Finance & Banking</option>
                <option value="SaaS">SaaS & Software</option>
                <option value="Services">Professional Services</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Custom System Prompt / Instructions</label>
              <textarea
                rows={3}
                value={formData.custom_instructions}
                onChange={(e) => setFormData({ ...formData, custom_instructions: e.target.value })}
                placeholder="Specify tone, discounts, business hours, or guidelines..."
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-orange focus:border-brand-orange outline-none text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-gradient-to-r from-brand-orange to-orange-600 text-white font-semibold rounded-xl shadow-md hover:opacity-95 transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  Training AI Agent...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Create & Train AI Agent
                </>
              )}
            </button>
          </form>
        </div>
      ) : (
        /* ACTIVE / EXISTING AGENT DASHBOARD */
        <div className="space-y-6">
          {/* Status Banner */}
          {agent.status === 'crawling' && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-4 text-amber-800 animate-pulse">
              <RefreshCw className="w-6 h-6 animate-spin text-amber-600 shrink-0" />
              <div>
                <div className="font-bold text-sm">Website Crawling & Training in Progress...</div>
                <div className="text-xs text-amber-700">We are scanning {agent.website_url} and generating AI knowledge vectors. This page will auto-update once ready!</div>
              </div>
            </div>
          )}

          {agent.status === 'error' && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-4 text-red-800">
              <AlertTriangle className="w-6 h-6 text-red-600 shrink-0" />
              <div>
                <div className="font-bold text-sm">Crawling Encountered an Issue</div>
                <div className="text-xs text-red-700">Unable to reach or parse {agent.website_url}. Click "Re-Crawl Website" above to try again.</div>
              </div>
            </div>
          )}

          {/* Key Metrics Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Metric 1: Monthly Usage */}
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Monthly AI Replies</span>
                <div className="p-2 bg-blue-50 text-brand-blue rounded-lg">
                  <BarChart3 className="w-5 h-5" />
                </div>
              </div>
              <div className="text-3xl font-extrabold text-gray-900">
                {monthlyUsage} <span className="text-sm font-normal text-gray-400">/ {quotaLimit}</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2 mt-3 overflow-hidden">
                <div
                  className="bg-brand-orange h-2 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.round((monthlyUsage / quotaLimit) * 100))}%` }}
                />
              </div>
              <div className="text-xs text-gray-500 mt-2 flex justify-between">
                <span>Plan: <b className="capitalize text-gray-700">{plan}</b></span>
                <span>{quotaLimit - monthlyUsage} remaining</span>
              </div>
            </div>

            {/* Metric 2: Pages / Sections Learned */}
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Knowledge Learned</span>
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                  <FileText className="w-5 h-5" />
                </div>
              </div>
              <div className="text-3xl font-extrabold text-gray-900">
                {agent.pages_crawled} <span className="text-sm font-normal text-gray-400">sections</span>
              </div>
              <p className="text-xs text-gray-500 mt-3 truncate">
                Source: {agent.website_url}
              </p>
            </div>

            {/* Metric 3: Cost Estimation */}
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">OpenAI Cost (Est.)</span>
                <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                  <DollarSign className="w-5 h-5" />
                </div>
              </div>
              <div className="text-3xl font-extrabold text-gray-900">${monthlyCostUSD}</div>
              <p className="text-xs text-gray-500 mt-3">
                ~{totalTokens.toLocaleString()} total tokens processed this month.
              </p>
            </div>
          </div>

          {/* Add Extra Custom Knowledge Section */}
          <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-xs">
            <div className="flex items-center gap-3 border-b border-gray-100 pb-4 mb-4">
              <div className="p-2 bg-emerald-100 text-emerald-700 rounded-lg">
                <PlusCircle className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-base font-bold text-gray-900">Add Extra Custom Knowledge / FAQs</h2>
                <p className="text-xs text-gray-500">Paste new business info, product details, or Q&A pairs anytime to expand your AI's knowledge.</p>
              </div>
            </div>

            <form onSubmit={handleAddExtraKnowledge} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Source / Topic Label</label>
                <input
                  type="text"
                  value={extraKnowledgeLabel}
                  onChange={(e) => setExtraKnowledgeLabel(e.target.value)}
                  placeholder="e.g. Return Policy, Pricing FAQ, Store Location"
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl outline-none text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Knowledge Text / Q&A Content</label>
                <textarea
                  rows={4}
                  value={extraKnowledgeText}
                  onChange={(e) => setExtraKnowledgeText(e.target.value)}
                  placeholder="Paste details or Q&A here..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl outline-none text-xs font-mono"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={addingKnowledge}
                  className="flex items-center gap-2 px-5 py-2 bg-emerald-600 text-white font-semibold rounded-xl text-xs hover:bg-emerald-700 transition-all disabled:opacity-50"
                >
                  {addingKnowledge ? <RefreshCw className="w-4 h-4 animate-spin" /> : <PlusCircle className="w-4 h-4" />}
                  Add to Knowledge Base
                </button>
              </div>
            </form>
          </div>

          {/* Agent Configuration & Custom Instructions Card */}
          <div className="bg-white rounded-2xl p-4 sm:p-6 border border-gray-200 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-gray-100 pb-4 mb-6 gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-50 text-brand-orange rounded-lg shrink-0">
                  <Bot className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base sm:text-lg font-bold text-gray-900 truncate">{agent.name}</h2>
                  <p className="text-xs text-gray-500 truncate">{agent.business_type} • Source: {agent.website_url}</p>
                </div>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-bold self-start sm:self-auto shrink-0 ${
                agent.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-600'
              }`}>
                {agent.status.toUpperCase()}
              </span>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Custom System Instructions & Guidelines
                </label>
                <textarea
                  rows={5}
                  value={editInstructions}
                  onChange={(e) => setEditInstructions(e.target.value)}
                  placeholder="e.g. Maintain a polite tone, offer promo code SAVE10 for new orders, transfer to human if customer requests human representative..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-orange focus:border-brand-orange outline-none text-sm"
                />
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handleSaveInstructions}
                  disabled={savingInstructions}
                  className="flex items-center gap-2 px-6 py-2.5 bg-brand-orange text-white font-semibold rounded-xl shadow-xs hover:bg-orange-600 transition-all text-sm disabled:opacity-50"
                >
                  {savingInstructions ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Instructions
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TEST CHAT SIMULATOR MODAL */}
      {testChatOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl flex flex-col h-[560px] max-h-[90vh] overflow-hidden border border-gray-100">
            {/* Header */}
            <div className="p-4 bg-gradient-to-r from-brand-orange to-orange-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-sm leading-tight">{agent?.name || 'AI Assistant'}</h3>
                  <p className="text-xs text-orange-100">Simulate WhatsApp Customer Chat</p>
                </div>
              </div>
              <button
                onClick={() => setTestChatOpen(false)}
                className="p-1.5 hover:bg-white/20 rounded-lg transition-colors text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Messages Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
              {testChatMessages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                      msg.sender === 'user'
                        ? 'bg-brand-orange text-white rounded-br-none shadow-xs'
                        : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none shadow-xs'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                    {msg.needs_human && (
                      <span className="inline-block mt-1 text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                        ⚠️ Flagged for human support
                      </span>
                    )}
                  </div>
                </div>
              ))}
              {testSending && (
                <div className="flex justify-start">
                  <div className="bg-white text-gray-500 border border-gray-200 rounded-2xl px-4 py-2 text-xs flex items-center gap-2 shadow-xs">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-brand-orange" />
                    AI is thinking...
                  </div>
                </div>
              )}
            </div>

            {/* Input Footer */}
            <form onSubmit={handleSendTestMessage} className="p-3 bg-white border-t border-gray-200 flex gap-2">
              <input
                type="text"
                value={testInput}
                onChange={(e) => setTestInput(e.target.value)}
                placeholder="Ask your AI agent a question..."
                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange focus:border-brand-orange"
                disabled={testSending}
                autoFocus
              />
              <button
                type="submit"
                disabled={testSending || !testInput.trim()}
                className="px-4 py-2.5 bg-brand-orange text-white rounded-xl hover:bg-orange-600 disabled:opacity-50 transition-colors shadow-xs flex items-center justify-center"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
}
