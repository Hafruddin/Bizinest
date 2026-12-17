import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import { downloadClientInvoicePDF } from '../services/clientPdfService';
import * as demoData from '../services/demoData';
import { useApp } from '../context/AppContext';
import PageHeader from '../components/ui/PageHeader';
import Modal from '../components/ui/Modal';
import {
  FileSpreadsheet,
  Plus,
  Search,
  Download,
  CheckCircle,
  Loader2,
  Trash2,
} from 'lucide-react';

const Invoices = () => {
  const queryClient = useQueryClient();
  const { showToast } = useApp();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [invoiceItems, setInvoiceItems] = useState([]);
  const [discount, setDiscount] = useState(0);
  const [formMsg, setFormMsg] = useState('');

  const { data: invoicesRes, isLoading } = useQuery({
    queryKey: ['invoices', search, status],
    queryFn: async () => {
      const res = await api.get('/invoices', { params: { search, status } });
      return res.data;
    },
    initialData: {
      status: 'success',
      total: demoData.invoices.length,
      data: demoData.invoices,
    },
  });

  const { data: productsRes } = useQuery({
    queryKey: ['products-all'],
    queryFn: async () => {
      const res = await api.get('/inventory', { params: { limit: 100 } });
      return res.data;
    },
    initialData: {
      status: 'success',
      total: demoData.products.length,
      data: demoData.products,
    },
  });

  const products = Array.isArray(productsRes) ? productsRes : productsRes?.data || [];
  const rawInvoices = Array.isArray(invoicesRes) ? invoicesRes : invoicesRes?.data || [];
  const invoices = rawInvoices.filter((inv) => {
    const matchesSearch =
      !search.trim() ||
      inv.invoiceNumber?.toLowerCase().includes(search.toLowerCase()) ||
      inv.customerId?.name?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = !status || inv.status === status;
    return matchesSearch && matchesStatus;
  });

  const createMutation = useMutation({
    mutationFn: async (invoiceData) => api.post('/invoices', invoiceData),
    onSuccess: () => {
      queryClient.invalidateQueries(['invoices']);
      queryClient.invalidateQueries(['products']);
      queryClient.invalidateQueries(['dashboardStats']);
      showToast('Invoice filed', 'success');
      setShowAddForm(false);
      setInvoiceNumber('');
      setCustomerName('');
      setCustomerEmail('');
      setCustomerPhone('');
      setCustomerAddress('');
      setDueDate('');
      setInvoiceItems([]);
      setDiscount(0);
      setFormMsg('');
    },
    onError: (err) => {
      const errMsg = err.response?.data?.message || 'Failed to create invoice.';
      setFormMsg(errMsg);
      showToast(errMsg, 'error');
    },
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status: nextStatus }) =>
      api.put(`/invoices/${id}/status`, { status: nextStatus }),
    onSuccess: () => {
      queryClient.invalidateQueries(['invoices']);
      queryClient.invalidateQueries(['dashboardStats']);
      showToast('Invoice marked as Paid', 'success');
    },
  });

  const handleAddItem = (productId) => {
    const selectedProd = products.find((p) => p._id === productId);
    if (!selectedProd || invoiceItems.some((i) => i.productId === productId)) return;

    setInvoiceItems((prev) => [
      ...prev,
      {
        productId: selectedProd._id,
        name: selectedProd.name,
        quantity: 1,
        rate: selectedProd.price,
        gstPercent: 18,
      },
    ]);
  };

  const handleItemQtyChange = (index, value) => {
    setInvoiceItems((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], quantity: Math.max(1, Number(value)) };
      return updated;
    });
  };

  const handleItemGstChange = (index, value) => {
    setInvoiceItems((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], gstPercent: Number(value) };
      return updated;
    });
  };

  const handleRemoveItem = (index) => {
    setInvoiceItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleCreateInvoice = (e) => {
    e.preventDefault();
    if (invoiceItems.length === 0) {
      setFormMsg('Add at least one product to the invoice.');
      return;
    }
    createMutation.mutate({
      invoiceNumber,
      customerName,
      customerEmail,
      customerPhone,
      customerAddress,
      dueDate,
      items: invoiceItems,
      discount,
    });
  };

  const handleDownloadPDF = async (invoice) => {
    try {
      showToast('Preparing PDF invoice', 'info');
      try {
        const res = await api.get(`/invoices/${invoice._id}/pdf`, { responseType: 'blob' });
        if (res.data && res.data.size > 100 && res.data.type === 'application/pdf') {
          const file = new Blob([res.data], { type: 'application/pdf' });
          const fileURL = URL.createObjectURL(file);
          const link = document.createElement('a');
          link.href = fileURL;
          link.setAttribute('download', `Invoice-${invoice.invoiceNumber}.pdf`);
          document.body.appendChild(link);
          link.click();
          link.remove();
          URL.revokeObjectURL(fileURL);
          showToast('Invoice PDF downloaded', 'success');
          return;
        }
      } catch {
        // Fallback to client-side jsPDF
      }
      downloadClientInvoicePDF(invoice);
      showToast('Invoice PDF downloaded', 'success');
    } catch {
      showToast('Failed to download invoice PDF', 'error');
    }
  };

  const handleDownloadCSV = (invoice) => {
    try {
      const headers = [
        'Invoice Number',
        'Client Name',
        'Client GSTIN',
        'Client Email',
        'Issue Date',
        'Item Name',
        'Quantity',
        'Unit Rate (INR)',
        'Taxable Amount (INR)',
        'GST %',
        'CGST (INR)',
        'SGST (INR)',
        'Total Tax (INR)',
        'Grand Total (INR)',
      ];
      const rows = invoice.items.map((item) => {
        const qty = item.quantity || 1;
        const rate = item.rate || 0;
        const taxable = item.taxableAmount !== undefined ? item.taxableAmount : qty * rate;
        const taxRate = item.taxRate || item.gstPercent || 18;
        const cgst = item.cgst !== undefined ? item.cgst : taxable * (taxRate / 200);
        const sgst = item.sgst !== undefined ? item.sgst : taxable * (taxRate / 200);
        const totalTax = cgst + sgst;
        const amount = item.amount || taxable + totalTax;
        return [
          invoice.invoiceNumber,
          invoice.customerId?.name || 'Customer',
          invoice.customerId?.gstin || '27AAACT2727Q1ZW',
          invoice.customerId?.email || 'N/A',
          new Date(invoice.issueDate).toLocaleDateString(),
          item.name,
          qty,
          rate,
          taxable,
          `${taxRate}%`,
          cgst,
          sgst,
          totalTax,
          amount,
        ];
      });

      const csvContent =
        'data:text/csv;charset=utf-8,' +
        [headers.join(','), ...rows.map((r) => r.map((val) => `"${val}"`).join(','))].join('\n');

      const link = document.createElement('a');
      link.setAttribute('href', encodeURI(csvContent));
      link.setAttribute('download', `Invoice-${invoice.invoiceNumber}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      showToast('Invoice exported to CSV', 'success');
    } catch {
      showToast('Failed to export CSV', 'error');
    }
  };

  const computedSubtotal = invoiceItems.reduce((sum, item) => sum + item.quantity * item.rate, 0);
  const computedCgst = invoiceItems.reduce(
    (sum, item) => sum + item.quantity * item.rate * ((item.gstPercent || 18) / 200),
    0
  );
  const computedSgst = computedCgst;
  const computedTax = computedCgst + computedSgst;
  const computedGrandTotal = computedSubtotal + computedTax - Number(discount);

  const statusBadge = (s) => {
    if (s === 'Paid') return 'text-positive bg-positive-subtle';
    if (s === 'Overdue') return 'text-negative bg-negative-subtle';
    if (s === 'Sent') return 'text-info bg-info-subtle';
    return 'text-ink-muted bg-raised';
  };

  const statusDot = (s) => {
    if (s === 'Paid') return 'bg-positive';
    if (s === 'Overdue') return 'bg-negative';
    if (s === 'Sent') return 'bg-info';
    return 'bg-ink-muted';
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Billing & invoices"
        meta={`${invoices.length} records`}
        description="Issue GST tax invoices, calculate CGST/SGST splits, and export PDF or CSV statements."
        actions={
          <button type="button" onClick={() => setShowAddForm(true)} className="btn-accent">
            <Plus className="h-4 w-4" strokeWidth={1.5} />
            <span>Create invoice</span>
          </button>
        }
      />

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="flex-1 relative">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted"
            strokeWidth={1.5}
          />
          <input
            type="search"
            placeholder="Search by invoice number or client"
            aria-label="Search invoices"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="field-input pl-9 bg-surface"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label="Filter by status"
          className="field-input md:w-48 bg-surface"
        >
          <option value="">All statuses</option>
          <option value="Paid">Paid</option>
          <option value="Sent">Sent</option>
          <option value="Overdue">Overdue</option>
          <option value="Draft">Draft</option>
        </select>
      </div>

      {/* Invoices Table */}
      <div className="bg-surface border border-hairline rounded-2xl shadow-surface-light dark:shadow-none overflow-hidden">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-ink-muted">
            <Loader2 className="h-5 w-5 animate-spin" strokeWidth={1.5} />
            <p className="text-[13px]">Loading invoices...</p>
          </div>
        ) : invoices.length === 0 ? (
          <div className="text-center py-16 px-6 space-y-3">
            <FileSpreadsheet className="h-8 w-8 text-ink-muted mx-auto" strokeWidth={1.5} />
            <p className="text-[15px] font-medium text-ink">No matching invoices</p>
            <p className="text-[13px] text-ink-secondary">
              Create a GST tax invoice or clear the active filter.
            </p>
          </div>
        ) : (
          <div
            tabIndex={0}
            role="region"
            aria-label="Invoices table"
            className="overflow-x-auto max-h-[68vh]"
          >
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 z-10 bg-surface border-b border-hairline text-[12px] font-medium text-ink-muted">
                <tr>
                  <th className="py-3.5 px-5">Invoice</th>
                  <th className="py-3.5 px-4">Client</th>
                  <th className="py-3.5 px-4">Issue date</th>
                  <th className="py-3.5 px-4 text-right">Tax</th>
                  <th className="py-3.5 px-4 text-right">Total</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-[13px]">
                {invoices.map((invoice) => (
                  <tr key={invoice._id} className="hover:bg-raised/50 transition-colors">
                    <td className="py-3.5 px-5 font-mono font-medium text-ink whitespace-nowrap">
                      {invoice.invoiceNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-ink">
                        {invoice.customerId?.name || 'Customer'}
                      </p>
                      <p className="text-[12px] text-ink-muted">
                        {invoice.customerId?.email}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[12px] text-ink-secondary whitespace-nowrap">
                      {new Date(invoice.issueDate).toLocaleDateString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-ink-secondary tabular-nums whitespace-nowrap">
                      ₹{(invoice.taxTotal || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-medium text-ink tabular-nums whitespace-nowrap">
                      ₹{(invoice.total || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[12px] font-medium ${statusBadge(
                          invoice.status
                        )}`}
                      >
                        <span className={`inline-block h-1.5 w-1.5 rounded-full ${statusDot(invoice.status)}`} />
                        {invoice.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-end gap-1.5">
                        {invoice.status !== 'Paid' && (
                          <button
                            type="button"
                            onClick={() =>
                              statusMutation.mutate({ id: invoice._id, status: 'Paid' })
                            }
                            title="Mark as paid"
                            aria-label={`Mark ${invoice.invoiceNumber} as paid`}
                            className="p-1.5 rounded-lg border border-hairline text-ink-secondary hover:text-positive hover:border-hairline-strong transition-colors"
                          >
                            <CheckCircle className="h-4 w-4" strokeWidth={1.5} />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDownloadPDF(invoice)}
                          title="Download PDF"
                          aria-label={`Download ${invoice.invoiceNumber} PDF`}
                          className="p-1.5 rounded-lg border border-hairline text-ink-secondary hover:text-ink hover:border-hairline-strong transition-colors"
                        >
                          <Download className="h-4 w-4" strokeWidth={1.5} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadCSV(invoice)}
                          title="Export CSV"
                          aria-label={`Export ${invoice.invoiceNumber} CSV`}
                          className="p-1.5 rounded-lg border border-hairline text-ink-secondary hover:text-ink hover:border-hairline-strong transition-colors"
                        >
                          <FileSpreadsheet className="h-4 w-4" strokeWidth={1.5} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Invoice Modal */}
      <Modal
        open={showAddForm}
        onClose={() => setShowAddForm(false)}
        title="Create GST tax invoice"
        subtitle="Automatically calculates CGST and SGST splits"
        maxWidth="max-w-3xl"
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
              form="create-invoice-form"
              disabled={createMutation.isPending}
              className="btn-primary"
            >
              {createMutation.isPending ? 'Filing...' : 'File invoice'}
            </button>
          </>
        }
      >
        <form id="create-invoice-form" onSubmit={handleCreateInvoice} className="space-y-6">
          {formMsg && (
            <div className="p-3 rounded-lg bg-negative-subtle text-negative text-[13px]">
              {formMsg}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <p className="text-[13px] font-medium text-ink">Client details</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] text-ink-secondary mb-1">Invoice code</label>
                  <input
                    type="text"
                    value={invoiceNumber}
                    onChange={(e) => setInvoiceNumber(e.target.value)}
                    required
                    placeholder="INV-2026-0808"
                    className="field-input font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[12px] text-ink-secondary mb-1">Due date</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    required
                    className="field-input"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[12px] text-ink-secondary mb-1">Customer name</label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    required
                    placeholder="Tata Motors Ltd"
                    className="field-input"
                  />
                </div>
                <div>
                  <label className="block text-[12px] text-ink-secondary mb-1">Email</label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    required
                    placeholder="procurement@tatamotors.com"
                    className="field-input"
                  />
                </div>
                <div>
                  <label className="block text-[12px] text-ink-secondary mb-1">Phone</label>
                  <input
                    type="text"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    required
                    placeholder="+91 98765 43210"
                    className="field-input"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[12px] text-ink-secondary mb-1">Billing address</label>
                  <input
                    type="text"
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    required
                    placeholder="Plot 12, Ambattur Industrial Estate, Chennai"
                    className="field-input"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-[13px] font-medium text-ink">Line items</p>
              <div>
                <label className="block text-[12px] text-ink-secondary mb-1">Add product</label>
                <select
                  onChange={(e) => {
                    if (e.target.value) {
                      handleAddItem(e.target.value);
                      e.target.value = '';
                    }
                  }}
                  className="field-input"
                >
                  <option value="">Select a SKU...</option>
                  {products.map((p) => (
                    <option key={p._id} value={p._id} disabled={p.quantity <= 0}>
                      {p.name} ({p.quantity} in stock) — ₹{p.price.toLocaleString('en-IN')}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2 max-h-40 overflow-y-auto">
                {invoiceItems.length === 0 ? (
                  <p className="text-[12px] text-ink-muted py-2">No products added yet</p>
                ) : (
                  invoiceItems.map((item, index) => (
                    <div
                      key={item.productId}
                      className="p-3 rounded-xl bg-canvas border border-hairline space-y-2 text-[12px]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-medium text-ink truncate">{item.name}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(index)}
                          aria-label="Remove item"
                          className="text-ink-muted hover:text-negative"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </button>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <label className="flex items-center gap-1.5 text-ink-secondary">
                          <span>Qty</span>
                          <input
                            type="number"
                            value={item.quantity}
                            min="1"
                            onChange={(e) => handleItemQtyChange(index, e.target.value)}
                            className="w-14 h-7 px-2 rounded border border-hairline bg-surface font-mono text-center"
                          />
                        </label>
                        <label className="flex items-center gap-1.5 text-ink-secondary">
                          <span>GST</span>
                          <select
                            value={item.gstPercent || 18}
                            onChange={(e) => handleItemGstChange(index, e.target.value)}
                            className="h-7 px-2 rounded border border-hairline bg-surface font-mono"
                          >
                            <option value="5">5%</option>
                            <option value="12">12%</option>
                            <option value="18">18%</option>
                            <option value="28">28%</option>
                          </select>
                        </label>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div>
                <label className="block text-[12px] text-ink-secondary mb-1">Discount (₹)</label>
                <input
                  type="number"
                  value={discount}
                  onChange={(e) => setDiscount(Math.max(0, Number(e.target.value)))}
                  className="field-input font-mono"
                />
              </div>

              <div className="p-4 rounded-xl bg-canvas border border-hairline space-y-1.5 text-[12px]">
                <div className="flex justify-between text-ink-secondary">
                  <span>Taxable subtotal</span>
                  <span className="font-mono tabular-nums">₹{computedSubtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-ink-secondary">
                  <span>CGST + SGST</span>
                  <span className="font-mono tabular-nums">₹{computedTax.toLocaleString('en-IN')}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-negative">
                    <span>Discount</span>
                    <span className="font-mono tabular-nums">-₹{Number(discount).toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-hairline text-[14px] font-medium text-ink">
                  <span>Grand total</span>
                  <span className="font-mono tabular-nums">₹{computedGrandTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Invoices;
