import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import * as demoData from '../services/demoData';
import { useApp } from '../context/AppContext';
import PageHeader from '../components/ui/PageHeader';
import {
  FileText,
  UploadCloud,
  Loader2,
  MessageSquare,
  ChevronRight,
  Send,
} from 'lucide-react';

const Documents = () => {
  const queryClient = useQueryClient();
  const { showToast } = useApp();
  const [selectedDocId, setSelectedDocId] = useState(demoData.documents[0]?._id || null);
  const [question, setQuestion] = useState('');
  const [qaHistory, setQaHistory] = useState([]);
  const [qaLoading, setQaLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState('');

  const { data: docsRes, isLoading } = useQuery({
    queryKey: ['documents'],
    queryFn: async () => {
      const res = await api.get('/documents');
      return res.data;
    },
    initialData: {
      status: 'success',
      data: demoData.documents,
    },
    refetchInterval: (query) => {
      const docs = query.state.data?.data || [];
      const hasProcessing = docs.some(
        (d) => d.status === 'Processing' || d.status === 'Uploading'
      );
      return hasProcessing ? 5000 : false;
    },
  });

  const documents = Array.isArray(docsRes) ? docsRes : docsRes?.data || [];
  const activeDocId = selectedDocId || (documents.length > 0 ? documents[0]._id : null);

  const { data: selectedDocRes, isLoading: docLoading } = useQuery({
    queryKey: ['document', activeDocId],
    queryFn: async () => {
      if (!activeDocId) return null;
      const res = await api.get(`/documents/${activeDocId}`);
      return res.data;
    },
    enabled: !!activeDocId,
    initialData: {
      status: 'success',
      data: demoData.documents.find((d) => d._id === activeDocId) || demoData.documents[0],
    },
  });

  const selectedDoc =
    selectedDocRes?.data || documents.find((d) => d._id === activeDocId) || null;

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadMsg('');
    const formData = new FormData();
    formData.append('file', file);

    try {
      await api.post('/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      queryClient.invalidateQueries(['documents']);
      setUploadMsg('Uploaded. Extracting text and totals.');
      showToast('Document uploaded for OCR extraction', 'success');
    } catch (err) {
      const errMsg = err.response?.data?.message || 'File upload failed.';
      setUploadMsg(errMsg);
      showToast(errMsg, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleAskQuestion = async (e) => {
    e.preventDefault();
    if (!question.trim() || !activeDocId) return;

    setQaLoading(true);
    const userQuery = question;
    setQuestion('');
    setQaHistory((prev) => [...prev, { role: 'user', content: userQuery }]);

    try {
      const res = await api.post(`/documents/${activeDocId}/ask`, { question: userQuery });
      setQaHistory((prev) => [...prev, { role: 'model', content: res.data.data }]);
    } catch {
      const fallbackReply = selectedDoc?.summary
        ? `Based on ${selectedDoc.fileName}: ${selectedDoc.summary}`
        : 'Could not query document right now.';
      setQaHistory((prev) => [...prev, { role: 'model', content: fallbackReply }]);
    } finally {
      setQaLoading(false);
    }
  };

  const handleSelectDoc = (id) => {
    setSelectedDocId(id);
    setQaHistory([]);
    setQuestion('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Documents & OCR"
        meta={`${documents.length} files`}
        description="Upload supplier invoices, utility bills, or certificates to extract line totals and ask questions."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Upload & Document Log */}
        <div className="space-y-4 lg:col-span-1">
          <div className="bg-surface border border-hairline rounded-2xl p-5 shadow-surface-light dark:shadow-none space-y-3">
            <h3 className="text-[14px] font-medium text-ink">Upload file</h3>
            <label className="flex flex-col items-center justify-center border border-dashed border-hairline-strong hover:border-accent rounded-xl p-6 cursor-pointer hover:bg-raised/40 transition-colors text-center">
              <UploadCloud className="h-5 w-5 text-ink-muted mb-2" strokeWidth={1.5} />
              <span className="text-[13px] font-medium text-ink">Choose PDF or image</span>
              <span className="text-[12px] text-ink-muted mt-0.5">Up to 10 MB</span>
              <input
                type="file"
                onChange={handleFileUpload}
                accept=".pdf,.png,.jpg,.jpeg"
                className="hidden"
              />
            </label>

            {uploading && (
              <div className="flex items-center gap-2 text-[12px] text-ink-secondary">
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
                <span>Indexing document...</span>
              </div>
            )}

            {uploadMsg && (
              <p className="text-[12px] text-ink-secondary bg-canvas border border-hairline rounded-lg px-3 py-2">
                {uploadMsg}
              </p>
            )}
          </div>

          <div className="bg-surface border border-hairline rounded-2xl p-5 shadow-surface-light dark:shadow-none space-y-3">
            <h3 className="text-[14px] font-medium text-ink">Document log</h3>

            {isLoading ? (
              <div className="flex items-center justify-center py-8 text-ink-muted">
                <Loader2 className="h-5 w-5 animate-spin" strokeWidth={1.5} />
              </div>
            ) : documents.length === 0 ? (
              <p className="text-[13px] text-ink-muted py-4 text-center">No files uploaded</p>
            ) : (
              <div className="space-y-1.5 max-h-[42vh] overflow-y-auto">
                {documents.map((doc) => {
                  const isSelected = doc._id === activeDocId;
                  return (
                    <button
                      key={doc._id}
                      type="button"
                      onClick={() => handleSelectDoc(doc._id)}
                      className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-colors ${
                        isSelected
                          ? 'bg-raised border-hairline-strong text-ink'
                          : 'border-hairline hover:bg-raised/40 text-ink-secondary'
                      }`}
                    >
                      <div className="min-w-0 flex-1 pr-2">
                        <p className="text-[13px] font-medium text-ink truncate font-mono">
                          {doc.fileName}
                        </p>
                        <p
                          className={`text-[12px] mt-0.5 ${
                            doc.status === 'Completed'
                              ? 'text-positive'
                              : doc.status === 'Processing'
                              ? 'text-accent'
                              : 'text-negative'
                          }`}
                        >
                          {doc.status}
                        </p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-ink-muted shrink-0" strokeWidth={1.5} />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Summary & Q&A */}
        <div className="lg:col-span-2">
          {!activeDocId ? (
            <div className="bg-surface border border-hairline rounded-2xl p-12 text-center h-[62vh] flex flex-col items-center justify-center shadow-surface-light dark:shadow-none">
              <FileText className="h-8 w-8 text-ink-muted mb-3" strokeWidth={1.5} />
              <p className="text-[14px] font-medium text-ink">No document selected</p>
              <p className="text-[13px] text-ink-secondary mt-1 max-w-xs">
                Select a file from the document log to inspect extracted fields.
              </p>
            </div>
          ) : docLoading ? (
            <div className="bg-surface border border-hairline rounded-2xl p-12 text-center h-[62vh] flex flex-col items-center justify-center shadow-surface-light dark:shadow-none">
              <Loader2 className="h-5 w-5 animate-spin text-ink-muted" strokeWidth={1.5} />
              <p className="text-[13px] text-ink-muted mt-2">Loading document...</p>
            </div>
          ) : selectedDoc ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-[62vh]">
              {/* Extracted Summary */}
              <div className="bg-surface border border-hairline rounded-2xl p-6 shadow-surface-light dark:shadow-none flex flex-col overflow-hidden">
                <div className="flex justify-between items-start gap-3 pb-4 border-b border-hairline">
                  <div className="min-w-0">
                    <h3 className="text-[14px] font-medium text-ink font-mono truncate">
                      {selectedDoc.fileName}
                    </h3>
                    <p className="text-[12px] text-ink-muted mt-0.5">
                      Uploaded {new Date(selectedDoc.createdAt).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                  <span className="text-[12px] font-medium text-positive shrink-0">
                    {selectedDoc.status}
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto pt-4 space-y-4">
                  <div className="space-y-1.5">
                    <p className="text-[12px] font-medium text-ink-muted">Extracted summary</p>
                    <p className="text-[13px] text-ink leading-relaxed whitespace-pre-line">
                      {selectedDoc.summary || 'Summary is being computed.'}
                    </p>
                  </div>

                  {selectedDoc.extractedText && (
                    <div className="space-y-1.5 pt-4 border-t border-hairline">
                      <p className="text-[12px] font-medium text-ink-muted">Raw OCR text</p>
                      <p className="text-[12px] font-mono text-ink-secondary bg-canvas border border-hairline rounded-xl p-3 leading-relaxed">
                        {selectedDoc.extractedText}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Contextual Q&A */}
              <div className="bg-surface border border-hairline rounded-2xl p-6 shadow-surface-light dark:shadow-none flex flex-col overflow-hidden">
                <div className="flex items-center gap-2 text-[14px] font-medium text-ink pb-4 border-b border-hairline">
                  <MessageSquare className="h-4 w-4 text-ink-muted" strokeWidth={1.5} />
                  <span>Document Q&A</span>
                </div>

                <div className="flex-1 overflow-y-auto py-4 space-y-3 text-[13px]">
                  {qaHistory.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center text-ink-muted gap-2 px-4">
                      <p className="text-[13px]">
                        Ask about GST amounts, vendor GSTIN, or line items in this file.
                      </p>
                    </div>
                  ) : (
                    qaHistory.map((msg, index) => (
                      <div
                        key={index}
                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[85%] px-3.5 py-2.5 rounded-xl leading-relaxed ${
                            msg.role === 'user'
                              ? 'bg-ink text-canvas'
                              : 'bg-canvas border border-hairline text-ink'
                          }`}
                        >
                          {msg.content}
                        </div>
                      </div>
                    ))
                  )}
                  {qaLoading && (
                    <div className="flex justify-start">
                      <div className="bg-canvas border border-hairline px-3.5 py-2.5 rounded-xl flex items-center gap-2 text-[12px] text-ink-muted">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.5} />
                        <span>Reading document...</span>
                      </div>
                    </div>
                  )}
                </div>

                <form
                  onSubmit={handleAskQuestion}
                  className="flex gap-2 pt-4 border-t border-hairline"
                >
                  <input
                    type="text"
                    placeholder="Ask a question"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    disabled={selectedDoc.status !== 'Completed' || qaLoading}
                    className="field-input flex-1"
                  />
                  <button
                    type="submit"
                    aria-label="Send question"
                    disabled={!question.trim() || qaLoading || selectedDoc.status !== 'Completed'}
                    className="btn-primary px-3"
                  >
                    <Send className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </form>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default Documents;
