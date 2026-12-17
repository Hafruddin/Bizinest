import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import api, { getActiveToken } from '../services/api';
import * as demoData from '../services/demoData';
import PageHeader from '../components/ui/PageHeader';
import Modal from '../components/ui/Modal';
import {
  MessageSquare,
  Send,
  Loader2,
  Plus,
  ArrowRight,
  Trash2,
  RotateCcw,
} from 'lucide-react';

const Chat = () => {
  const queryClient = useQueryClient();
  const [activeChatId, setActiveChatId] = useState(demoData.chats[0]?._id || null);
  const [message, setMessage] = useState('');
  const [streamingText, setStreamingText] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [localMessages, setLocalMessages] = useState(demoData.chats[0]?.messages || []);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const messagesEndRef = useRef(null);

  const { data: chatsRes, isLoading: chatsLoading } = useQuery({
    queryKey: ['chats'],
    queryFn: async () => {
      const res = await api.get('/ai/chats');
      return res.data;
    },
    initialData: {
      status: 'success',
      data: demoData.chats,
    },
  });

  const chats = chatsRes?.data || [];

  const { data: activeChatRes } = useQuery({
    queryKey: ['chatMessages', activeChatId],
    queryFn: async () => {
      if (!activeChatId) return null;
      const res = await api.get(`/ai/chats/${activeChatId}`);
      return res.data;
    },
    enabled: !!activeChatId,
    initialData: {
      status: 'success',
      data: demoData.chats.find((c) => c._id === activeChatId) || demoData.chats[0],
    },
  });

  const activeChat = activeChatRes?.data;

  useEffect(() => {
    if (activeChat) {
      setLocalMessages(activeChat.messages || []);
      setErrorMsg('');
    } else {
      setLocalMessages([]);
    }
  }, [activeChat]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [localMessages, streamingText, isStreaming]);

  const parseBold = (str) => {
    const parts = str.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={idx} className="font-semibold text-ink">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  const renderMarkdown = (text) => {
    if (!text) return null;
    const parts = text.split(/(```[\s\S]*?```)/g);

    return parts.map((part, idx) => {
      if (part.startsWith('```')) {
        const match = part.match(/```(\w*)\n([\s\S]*?)```/);
        const language = match ? match[1] : 'text';
        const codeContent = match ? match[2] : part.slice(3, -3);

        return (
          <div
            key={idx}
            className="my-3 rounded-xl overflow-hidden border border-hairline bg-rail font-mono text-[12px] text-left"
          >
            <div className="flex justify-between items-center px-3.5 py-1.5 border-b border-hairline text-[11px] text-ink-muted">
              <span>{language || 'code'}</span>
              <button
                type="button"
                onClick={() => navigator.clipboard.writeText(codeContent.trim())}
                className="hover:text-ink transition-colors"
              >
                Copy
              </button>
            </div>
            <pre className="p-3.5 overflow-x-auto text-ink">
              <code>{codeContent}</code>
            </pre>
          </div>
        );
      }

      const lines = part.split('\n');
      return (
        <div key={idx} className="space-y-1.5">
          {lines.map((line, lIdx) => {
            const trimmed = line.trim();
            if (trimmed.startsWith('|')) {
              const cells = trimmed
                .split('|')
                .map((c) => c.trim())
                .filter(Boolean);
              if (cells.every((c) => c.startsWith('-'))) return null;

              return (
                <div
                  key={lIdx}
                  className="grid grid-flow-col auto-cols-fr gap-2 py-1.5 border-b border-hairline px-2 text-[12px] font-mono text-ink-secondary"
                >
                  {cells.map((cell, cIdx) => (
                    <span key={cIdx} className="truncate">
                      {cell}
                    </span>
                  ))}
                </div>
              );
            }

            if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
              return (
                <li key={lIdx} className="list-disc list-inside ml-1 text-ink-secondary">
                  {parseBold(trimmed.substring(2))}
                </li>
              );
            }

            if (!trimmed) return <div key={lIdx} className="h-1.5" />;

            return (
              <p key={lIdx} className="text-ink-secondary">
                {parseBold(line)}
              </p>
            );
          })}
        </div>
      );
    });
  };

  const handleSendMessage = async (textToSend) => {
    if (!textToSend.trim() || isStreaming) return;

    setErrorMsg('');
    setIsStreaming(true);
    setStreamingText('');

    const userMsg = {
      _id: `optimistic_${Date.now()}`,
      role: 'user',
      content: textToSend,
      timestamp: new Date().toISOString(),
    };
    setLocalMessages((prev) => [...prev, userMsg]);
    setMessage('');

    let resolvedChatId = activeChatId;

    try {
      const token = await getActiveToken();
      const response = await fetch('/api/ai/chat/stream', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ chatId: activeChatId, message: textToSend }),
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let finished = false;
      let buffer = '';

      while (!finished) {
        const { value, done } = await reader.read();
        if (done) {
          finished = true;
          break;
        }
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop();

        for (const line of lines) {
          const cleaned = line.trim();
          if (!cleaned || !cleaned.startsWith('data: ')) continue;
          try {
            const payload = JSON.parse(cleaned.substring(6));
            if (payload.event === 'meta') {
              resolvedChatId = payload.chatId;
              setActiveChatId(payload.chatId);
            } else if (payload.event === 'done') {
              finished = true;
            } else if (payload.chunk) {
              setStreamingText((prev) => prev + payload.chunk);
            } else if (payload.error) {
              throw new Error(payload.error);
            }
          } catch {
            // Partial line
          }
        }
      }

      queryClient.invalidateQueries(['chats']);
      queryClient.invalidateQueries(['chatMessages', resolvedChatId]);
    } catch {
      const replyContent = demoData.generateChatReply(textToSend);
      const modelMsg = {
        _id: `model_${Date.now()}`,
        role: 'assistant',
        content: replyContent,
        timestamp: new Date().toISOString(),
      };
      setLocalMessages((prev) => [...prev, modelMsg]);
      const currentChat =
        demoData.chats.find((c) => c._id === resolvedChatId) || demoData.chats[0];
      if (currentChat) {
        if (!currentChat.messages) currentChat.messages = [];
        currentChat.messages.push(userMsg, modelMsg);
        currentChat.lastMessage = `${replyContent.substring(0, 80)}...`;
        currentChat.updatedAt = new Date().toISOString();
      }
    } finally {
      setIsStreaming(false);
      setStreamingText('');
    }
  };

  const handleStartNewChat = () => {
    setActiveChatId(null);
    setLocalMessages([]);
    setStreamingText('');
    setErrorMsg('');
    setMessage('');
  };

  const handleDeleteChat = async (chId, e) => {
    e.stopPropagation();
    try {
      await api.delete(`/ai/chats/${chId}`);
      queryClient.invalidateQueries(['chats']);
      if (activeChatId === chId) handleStartNewChat();
    } catch (err) {
      console.error('Delete chat fail:', err);
    }
  };

  const handleClearAllChats = async () => {
    try {
      await api.delete('/ai/chats');
      queryClient.invalidateQueries(['chats']);
      handleStartNewChat();
    } catch (err) {
      console.error('Clear chats fail:', err);
    } finally {
      setConfirmClearOpen(false);
    }
  };

  const formatTime = (isoString) => {
    if (!isoString) return '';
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const suggestions = [
    {
      title: 'Warehouse reorder review',
      text: 'Summarize low stock products and suggested purchase quantities.',
    },
    {
      title: 'Cash flow margin audit',
      text: 'Analyze recent revenue against operating expenses and flag cost drivers.',
    },
    {
      title: 'GST invoice checklist',
      text: 'Check HSN codes and CGST/SGST rules for industrial component invoices.',
    },
    {
      title: 'MSME scheme eligibility',
      text: 'Which central government credit or subsidy schemes fit a manufacturing unit?',
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Operations assistant"
        description="Ask questions across inventory levels, GST billing, cash flow, and government schemes."
        actions={
          <button type="button" onClick={handleStartNewChat} className="btn-secondary">
            <Plus className="h-4 w-4" strokeWidth={1.5} />
            <span>New thread</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[70vh] items-stretch">
        {/* Thread list */}
        <div className="bg-surface border border-hairline rounded-2xl p-4 shadow-surface-light dark:shadow-none flex flex-col h-full lg:col-span-1 overflow-hidden">
          <div className="flex justify-between items-center pb-3 mb-3 border-b border-hairline">
            <span className="text-[13px] font-medium text-ink">Threads</span>
            {chats.length > 0 && (
              <button
                type="button"
                onClick={() => setConfirmClearOpen(true)}
                className="text-[12px] text-ink-muted hover:text-negative transition-colors"
              >
                Clear all
              </button>
            )}
          </div>

          {chatsLoading ? (
            <div className="flex items-center justify-center flex-1">
              <Loader2 className="h-5 w-5 animate-spin text-ink-muted" strokeWidth={1.5} />
            </div>
          ) : chats.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-[13px] text-ink-muted">
              No saved threads
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto space-y-1">
              {chats.map((ch) => {
                const isActive = ch._id === activeChatId;
                return (
                  <div
                    key={ch._id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setActiveChatId(ch._id)}
                    onKeyDown={(e) => e.key === 'Enter' && setActiveChatId(ch._id)}
                    className={`group w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-left cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-raised border-hairline-strong text-ink font-medium'
                        : 'border-transparent hover:bg-raised/50 text-ink-secondary'
                    }`}
                  >
                    <p className="text-[13px] truncate flex-1 pr-2">
                      {ch.title || 'Untitled thread'}
                    </p>
                    <button
                      type="button"
                      onClick={(e) => handleDeleteChat(ch._id, e)}
                      aria-label="Delete thread"
                      className="opacity-0 group-hover:opacity-100 p-1 rounded text-ink-muted hover:text-negative transition-opacity"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Message stream */}
        <div className="lg:col-span-3 bg-surface border border-hairline rounded-2xl p-6 shadow-surface-light dark:shadow-none flex flex-col h-full overflow-hidden">
          <div className="flex-1 overflow-y-auto pr-1 space-y-5">
            {localMessages.length === 0 && !isStreaming ? (
              <div className="h-full flex flex-col items-center justify-center text-center max-w-xl mx-auto space-y-6">
                <div className="space-y-1.5">
                  <MessageSquare className="h-6 w-6 text-ink-muted mx-auto mb-2" strokeWidth={1.5} />
                  <h3 className="text-[16px] font-medium text-ink">
                    Start an operational query
                  </h3>
                  <p className="text-[13px] text-ink-secondary leading-relaxed">
                    Queries check live stock counts, recent GST invoices, cash flow ledger, and MSME scheme rules.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full text-left">
                  {suggestions.map((sug, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => handleSendMessage(sug.text)}
                      className="p-4 border border-hairline rounded-xl bg-canvas hover:border-hairline-strong transition-colors group"
                    >
                      <div className="flex items-center justify-between text-[13px] font-medium text-ink">
                        <span>{sug.title}</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 text-ink-muted group-hover:text-ink transition-colors"
                          strokeWidth={1.5}
                        />
                      </div>
                      <p className="text-[12px] text-ink-muted mt-1 leading-relaxed">
                        {sug.text}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                {localMessages.map((msg) => {
                  const isUser = msg.role === 'user';
                  return (
                    <div
                      key={msg._id}
                      className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1`}
                    >
                      <div
                        className={`max-w-[85%] px-4 py-3 rounded-2xl text-[13px] leading-relaxed ${
                          isUser
                            ? 'bg-raised border border-hairline-strong text-ink'
                            : 'bg-canvas border border-hairline text-ink'
                        }`}
                      >
                        {isUser ? msg.content : renderMarkdown(msg.content)}
                      </div>
                      <span className="text-[11px] font-mono text-ink-muted px-1">
                        {isUser ? 'You' : 'Assistant'} · {formatTime(msg.timestamp)}
                      </span>
                    </div>
                  );
                })}

                {isStreaming && streamingText && (
                  <div className="flex flex-col items-start space-y-1">
                    <div className="max-w-[85%] bg-canvas border border-hairline px-4 py-3 rounded-2xl text-[13px] leading-relaxed">
                      {renderMarkdown(streamingText)}
                    </div>
                  </div>
                )}

                {isStreaming && !streamingText && (
                  <div className="flex justify-start">
                    <div className="bg-canvas border border-hairline px-4 py-3 rounded-2xl flex items-center gap-2 text-[12px] text-ink-muted">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.5} />
                      <span>Checking business records...</span>
                    </div>
                  </div>
                )}

                {errorMsg && (
                  <div className="bg-negative-subtle border border-hairline p-4 rounded-xl text-[13px] text-negative space-y-2 max-w-md">
                    <p>Stream interrupted: {errorMsg}</p>
                    <button
                      type="button"
                      onClick={() => {
                        const lastUser = [...localMessages]
                          .reverse()
                          .find((m) => m.role === 'user');
                        if (lastUser) handleSendMessage(lastUser.content);
                      }}
                      className="btn-secondary h-8 px-3 text-[12px]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>Retry</span>
                    </button>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(message);
            }}
            className="flex gap-2.5 border-t border-hairline pt-4 mt-4"
          >
            <input
              type="text"
              placeholder={isStreaming ? 'Waiting for reply...' : 'Ask about stock, GST invoices, or cash flow'}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={isStreaming}
              className="field-input flex-1 h-10"
            />
            <button
              type="submit"
              disabled={!message.trim() || isStreaming}
              className="btn-primary h-10"
            >
              <Send className="h-4 w-4" strokeWidth={1.5} />
              <span>Send</span>
            </button>
          </form>
        </div>
      </div>

      <Modal
        open={confirmClearOpen}
        onClose={() => setConfirmClearOpen(false)}
        title="Clear thread history"
        maxWidth="max-w-sm"
        footer={
          <>
            <button
              type="button"
              autoFocus
              onClick={() => setConfirmClearOpen(false)}
              className="btn-secondary"
            >
              Keep threads
            </button>
            <button
              type="button"
              onClick={handleClearAllChats}
              className="h-9 px-4 rounded-lg bg-negative text-white text-[13px] font-medium hover:opacity-90"
            >
              Clear all
            </button>
          </>
        }
      >
        <p className="text-[13px] text-ink-secondary">
          Delete all saved assistant conversations? This cannot be undone.
        </p>
      </Modal>
    </div>
  );
};

export default Chat;
