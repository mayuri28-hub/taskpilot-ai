import { useEffect, useState } from 'react';
import { Copy, RefreshCw, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';

const providerLabel = provider => provider === 'gemini' ? 'Gemini AI' : 'Mock AI Mode';
const suggestionLabel = type => ({
  breakdown: 'Subtask breakdown',
  description: 'Description',
  productivity: 'Productivity plan'
}[type] || 'Suggestion');
const adviceLabel = key => ({
  category: 'Task category',
  prioritization: 'Prioritization',
  timeManagement: 'Time management',
  completionPlan: 'Completion plan'
}[key] || key.replace(/([a-z])([A-Z])/g, '$1 $2'));

function formatHistoryDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Unknown date'
    : date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

function apiError(error, fallback) {
  if (error.response?.status === 401) {
    return { message: 'Your session has expired. Sign in again.', needsSignIn: true };
  }
  return {
    message: error.response?.data?.message || fallback,
    needsSignIn: false
  };
}

export default function AIPage() {
  const [tool, setTool] = useState('description');
  const [title, setTitle] = useState('');
  const [result, setResult] = useState(null);
  const [provider, setProvider] = useState(null);
  const [providerError, setProviderError] = useState('');
  const [providerLoading, setProviderLoading] = useState(true);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [historyError, setHistoryError] = useState('');
  const [needsSignIn, setNeedsSignIn] = useState(false);

  const loadProvider = async () => {
    setProviderLoading(true);
    setProviderError('');
    try {
      const { data } = await api.get('/ai/provider');
      setProvider(data.data.provider);
    } catch (error) {
      const failure = apiError(error, 'Could not determine the AI provider');
      setProvider(null);
      setProviderError(failure.message);
      setNeedsSignIn(failure.needsSignIn);
    } finally {
      setProviderLoading(false);
    }
  };

  const loadHistory = async () => {
    setHistoryError('');
    try {
      const { data } = await api.get('/ai/history');
      setHistory(data.data);
      setNeedsSignIn(false);
    } catch (error) {
      const failure = apiError(error, 'Could not load AI history');
      setHistoryError(failure.message);
      setNeedsSignIn(failure.needsSignIn);
      toast.error(failure.message);
    }
  };

  useEffect(() => {
    let active = true;
    api.get('/ai/provider')
      .then(({ data }) => {
        if (active) setProvider(data.data.provider);
      })
      .catch(error => {
        if (!active) return;
        const failure = apiError(error, 'Could not determine the AI provider');
        setProviderError(failure.message);
        setNeedsSignIn(failure.needsSignIn);
      })
      .finally(() => {
        if (active) setProviderLoading(false);
      });
    api.get('/ai/history')
      .then(({ data }) => {
        if (active) setHistory(data.data);
      })
      .catch(error => {
        if (!active) return;
        const failure = apiError(error, 'Could not load AI history');
        setHistoryError(failure.message);
        setNeedsSignIn(failure.needsSignIn);
      });
    return () => {
      active = false;
    };
  }, []);

  const generate = async () => {
    if (!title.trim()) return toast.error('Enter an input first');
    setLoading(true);
    setResult(null);
    try {
      const endpoint = tool === 'description'
        ? '/ai/generate-description'
        : tool === 'breakdown'
          ? '/ai/breakdown-task'
          : '/ai/productivity-suggestions';
      const request = tool === 'productivity' ? { taskTitle: title } : { title };
      const { data } = await api.post(endpoint, request);
      setProvider(data.data.provider);
      setResult(data.data.result);
      setProviderError('');
      setNeedsSignIn(false);
      await loadHistory();
    } catch (error) {
      toast.error(error.response?.data?.message || 'AI request failed');
    } finally {
      setLoading(false);
    }
  };

  const copy = () => {
    navigator.clipboard?.writeText(
      typeof result === 'string' ? result : JSON.stringify(result, null, 2)
    );
    toast.success('Copied');
  };

  return (
    <>
      <div className="page-title">
        <div>
          <h1>AI Assistant</h1>
          <p>Generate practical next steps for your work.</p>
        </div>
        {providerError ? (
          <div className="provider-error" role="alert">
            <button type="button" className="provider unavailable" onClick={loadProvider}>
              {providerLoading ? 'Checking AI provider…' : 'Provider unavailable · Retry'}
            </button>
            <span>{providerError}</span>
            {needsSignIn && <Link to="/login">Sign in</Link>}
          </div>
        ) : (
          <span className={`provider ${provider || ''}`} role="status">
            {providerLoading ? 'Checking AI provider…' : providerLabel(provider)}
          </span>
        )}
      </div>
      <div className="ai-layout">
        <section className="panel ai-tool">
          <div className="tool-tabs">
            <button
              className={tool === 'description' ? 'active' : ''}
              onClick={() => {
                setTool('description');
                setResult(null);
              }}
            >
              Description
            </button>
            <button
              className={tool === 'breakdown' ? 'active' : ''}
              onClick={() => {
                setTool('breakdown');
                setResult(null);
              }}
            >
              Breakdown
            </button>
            <button
              className={tool === 'productivity' ? 'active' : ''}
              onClick={() => {
                setTool('productivity');
                setResult(null);
              }}
            >
              Productivity
            </button>
          </div>
          <label>
            {tool === 'productivity' ? 'Task or focus area' : 'Task title'}
            <input
              type="text"
              maxLength={180}
              value={title}
              onChange={event => setTitle(event.target.value)}
              aria-label={tool === 'productivity' ? 'Task or focus area' : 'Task title'}
              placeholder={
                tool === 'description'
                  ? 'e.g. Prepare React interview'
                  : tool === 'breakdown'
                    ? 'e.g. Build the final project'
                    : 'e.g. Review this week'
              }
            />
          </label>
          <button className="btn primary" disabled={loading} onClick={generate}>
            <Sparkles size={16} />{loading ? 'Generating…' : 'Generate'}
          </button>
          {result && (
            <article className="ai-result">
              <div className="ai-result-head">
                <h3>Generated result</h3>
                <div>
                  <button className="icon-btn" title="Copy" onClick={copy}><Copy /></button>
                  <button className="icon-btn" title="Regenerate" onClick={generate}><RefreshCw /></button>
                </div>
              </div>
              {typeof result === 'string' ? <p>{result}</p> : Array.isArray(result) ? (
                <ul>{result.map((item, index) => <li key={index}>{item}</li>)}</ul>
              ) : (
                <div className="advice">
                  {Object.entries(result).map(([key, value]) => (
                    <div key={key}>
                      <b>{adviceLabel(key)}</b>
                      <p>{Array.isArray(value) ? value.join(' • ') : String(value)}</p>
                    </div>
                  ))}
                </div>
              )}
            </article>
          )}
        </section>
        <aside className="panel ai-history">
          <h3>Suggestion history</h3>
          <div className="history-list">
            {historyError ? (
              <div className="empty compact" role="alert">
                <p>{historyError}</p>
                <button className="btn ghost" onClick={loadHistory}>Try again</button>
                {needsSignIn && <Link to="/login">Sign in</Link>}
              </div>
            ) : history.length ? history.map((item, index) => (
              <article className="history-item" key={item._id || `${item.createdAt}-${index}`}>
                <div className="history-item-heading">
                  <strong>{item.input || 'Untitled suggestion'}</strong>
                  <span>{suggestionLabel(item.suggestionType)}</span>
                </div>
                <div className="history-meta">
                  <span className={`history-provider ${item.provider}`}>
                    {providerLabel(item.provider)}
                  </span>
                  <time dateTime={item.createdAt}>{formatHistoryDate(item.createdAt)}</time>
                </div>
              </article>
            )) : <div className="empty compact">No suggestions yet</div>}
          </div>
        </aside>
      </div>
    </>
  );
}
