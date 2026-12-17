import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import * as demoData from '../services/demoData';
import { useApp } from '../context/AppContext';
import PageHeader from '../components/ui/PageHeader';
import Modal from '../components/ui/Modal';
import { LifeBuoy, Plus, Search, CheckCircle, Clock, AlertCircle, Loader2 } from 'lucide-react';

const Support = () => {
  const queryClient = useQueryClient();
  const { showToast } = useApp();
  const [showAddForm, setShowAddForm] = useState(false);
  const [search, setSearch] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [formMsg, setFormMsg] = useState('');

  const { data: ticketsRes, isLoading } = useQuery({
    queryKey: ['tickets'],
    queryFn: async () => {
      const res = await api.get('/support/tickets');
      return res.data;
    },
    initialData: {
      status: 'success',
      data: demoData.tickets,
    },
  });

  const tickets = Array.isArray(ticketsRes) ? ticketsRes : ticketsRes?.data || [];

  const createMutation = useMutation({
    mutationFn: async (ticketData) => api.post('/support/tickets', ticketData),
    onSuccess: () => {
      queryClient.invalidateQueries(['tickets']);
      showToast('Support ticket logged', 'success');
      setShowAddForm(false);
      setTitle('');
      setDescription('');
      setCustomerName('');
      setCustomerEmail('');
      setPriority('Medium');
      setFormMsg('');
    },
    onError: (err) => {
      const errMsg = err.response?.data?.message || 'Failed to submit ticket.';
      setFormMsg(errMsg);
      showToast(errMsg, 'error');
    },
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }) => api.put(`/support/tickets/${id}`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries(['tickets']);
      showToast('Ticket status updated', 'success');
    },
  });

  const filteredTickets = tickets.filter(
    (t) =>
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.customerName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer support"
        meta={`${filteredTickets.length} tickets`}
        description="Track client queries, billing reconciliations, and technical specification requests."
        actions={
          <button type="button" onClick={() => setShowAddForm(true)} className="btn-accent">
            <Plus className="h-4 w-4" strokeWidth={1.5} />
            <span>Log ticket</span>
          </button>
        }
      />

      <div className="relative">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted"
          strokeWidth={1.5}
        />
        <input
          type="search"
          placeholder="Search by ticket title or customer"
          aria-label="Search tickets"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="field-input pl-9 bg-surface"
        />
      </div>

      <div className="bg-surface border border-hairline rounded-2xl shadow-surface-light dark:shadow-none overflow-hidden">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-ink-muted">
            <Loader2 className="h-5 w-5 animate-spin" strokeWidth={1.5} />
            <p className="text-[13px]">Loading tickets...</p>
          </div>
        ) : filteredTickets.length === 0 ? (
          <div className="text-center py-16 px-6 space-y-3">
            <LifeBuoy className="h-8 w-8 text-ink-muted mx-auto" strokeWidth={1.5} />
            <p className="text-[15px] font-medium text-ink">No matching tickets</p>
            <p className="text-[13px] text-ink-secondary">
              Log a client query to begin tracking resolution status.
            </p>
          </div>
        ) : (
          <div
            tabIndex={0}
            role="region"
            aria-label="Support tickets table"
            className="overflow-x-auto"
          >
            <table className="w-full text-left border-collapse">
              <thead className="border-b border-hairline bg-surface text-[12px] font-medium text-ink-muted">
                <tr>
                  <th className="py-3.5 px-5">Ticket</th>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Priority</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-[13px]">
                {filteredTickets.map((ticket) => (
                  <tr key={ticket._id} className="hover:bg-raised/50 transition-colors">
                    <td className="py-3.5 px-5 max-w-md">
                      <p className="font-medium text-ink">{ticket.title}</p>
                      <p className="text-[12px] text-ink-secondary mt-0.5 line-clamp-2">
                        {ticket.description}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-ink">{ticket.customerName}</p>
                      <p className="text-[12px] text-ink-muted">{ticket.customerEmail}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-md text-[12px] font-medium ${
                          ticket.priority === 'Critical' || ticket.priority === 'High'
                            ? 'bg-negative-subtle text-negative'
                            : 'bg-raised text-ink-secondary'
                        }`}
                      >
                        {ticket.priority}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      {ticket.status === 'Resolved' ? (
                        <span className="inline-flex items-center gap-1.5 text-positive text-[12px] font-medium">
                          <CheckCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
                          Resolved
                        </span>
                      ) : ticket.status === 'In_Progress' ? (
                        <span className="inline-flex items-center gap-1.5 text-accent text-[12px] font-medium">
                          <Clock className="h-3.5 w-3.5" strokeWidth={1.5} />
                          In progress
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-negative text-[12px] font-medium">
                          <AlertCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
                          Open
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      {ticket.status !== 'Resolved' && (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              statusMutation.mutate({ id: ticket._id, status: 'In_Progress' })
                            }
                            className="btn-secondary h-8 px-2.5 text-[12px]"
                          >
                            Assign
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              statusMutation.mutate({ id: ticket._id, status: 'Resolved' })
                            }
                            aria-label={`Resolve ${ticket.title}`}
                            className="p-1.5 rounded-lg border border-hairline text-ink-secondary hover:text-positive hover:border-hairline-strong transition-colors"
                          >
                            <CheckCircle className="h-4 w-4" strokeWidth={1.5} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={showAddForm}
        onClose={() => setShowAddForm(false)}
        title="Log support ticket"
        maxWidth="max-w-md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="create-ticket-form"
              disabled={createMutation.isPending}
              className="btn-primary"
            >
              {createMutation.isPending ? 'Saving...' : 'Log ticket'}
            </button>
          </>
        }
      >
        <form
          id="create-ticket-form"
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate({ title, description, customerName, customerEmail, priority });
          }}
          className="space-y-4"
        >
          {formMsg && (
            <div className="p-3 rounded-lg bg-negative-subtle text-negative text-[13px]">
              {formMsg}
            </div>
          )}
          <div>
            <label className="block text-[12px] text-ink-secondary mb-1">Customer name</label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              required
              placeholder="Ashok Leyland Logistics"
              className="field-input"
            />
          </div>
          <div>
            <label className="block text-[12px] text-ink-secondary mb-1">Customer email</label>
            <input
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              required
              placeholder="vendor@ashokleyland.com"
              className="field-input"
            />
          </div>
          <div>
            <label className="block text-[12px] text-ink-secondary mb-1">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="field-input"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </select>
          </div>
          <div>
            <label className="block text-[12px] text-ink-secondary mb-1">Summary</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="Damaged valve in shipment #INV-2026-0703"
              className="field-input"
            />
          </div>
          <div>
            <label className="block text-[12px] text-ink-secondary mb-1">Details</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows="3"
              className="field-textarea"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Support;
