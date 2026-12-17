import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import * as demoData from '../services/demoData';
import { useApp } from '../context/AppContext';
import PageHeader from '../components/ui/PageHeader';
import Modal from '../components/ui/Modal';
import {
  Package,
  Plus,
  Search,
  Loader2,
  Trash2,
  Edit2,
  TrendingUp,
} from 'lucide-react';

const Inventory = () => {
  const queryClient = useQueryClient();
  const { showToast } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showAIInsights, setShowAIInsights] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [editFormMsg, setEditFormMsg] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [newProduct, setNewProduct] = useState({
    name: '',
    sku: '',
    barcode: '',
    category: '',
    price: '',
    cost: '',
    quantity: '',
    minStockThreshold: '',
    supplierName: '',
    description: '',
  });
  const [formMsg, setFormMsg] = useState('');

  const { data: productsRes, isLoading } = useQuery({
    queryKey: ['products', search, category, status],
    queryFn: async () => {
      const res = await api.get('/inventory', { params: { search, category, status } });
      return res.data;
    },
    initialData: {
      status: 'success',
      total: demoData.products.length,
      data: demoData.products,
    },
  });

  const {
    data: insightsRes,
    isLoading: insightsLoading,
    refetch: fetchInsights,
  } = useQuery({
    queryKey: ['inventoryInsights'],
    queryFn: async () => {
      const res = await api.get('/inventory/insights');
      return res.data;
    },
    enabled: false,
    initialData: {
      status: 'success',
      data: demoData.inventoryInsights,
    },
  });

  const createMutation = useMutation({
    mutationFn: async (prodData) => api.post('/inventory', prodData),
    onSuccess: () => {
      queryClient.invalidateQueries(['products']);
      queryClient.invalidateQueries(['dashboardStats']);
      showToast('Product added to catalog', 'success');
      setShowAddForm(false);
      setNewProduct({
        name: '',
        sku: '',
        barcode: '',
        category: '',
        price: '',
        cost: '',
        quantity: '',
        minStockThreshold: '',
        supplierName: '',
        description: '',
      });
      setFormMsg('');
    },
    onError: (err) => {
      const errMsg = err.response?.data?.message || 'Failed to add product.';
      setFormMsg(errMsg);
      showToast(errMsg, 'error');
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, prodData }) => api.put(`/inventory/${id}`, prodData),
    onSuccess: () => {
      queryClient.invalidateQueries(['products']);
      queryClient.invalidateQueries(['dashboardStats']);
      showToast('Product updated', 'success');
      setShowEditForm(false);
      setEditingProduct(null);
      setEditFormMsg('');
    },
    onError: (err) => {
      const errMsg = err.response?.data?.message || 'Failed to update product.';
      setEditFormMsg(errMsg);
      showToast(errMsg, 'error');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => api.delete(`/inventory/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['products']);
      queryClient.invalidateQueries(['dashboardStats']);
      showToast('Product deleted', 'success');
      setDeleteTarget(null);
    },
  });

  const rawProducts = productsRes?.data?.length ? productsRes.data : demoData.products;
  const products = rawProducts.filter((p) => {
    const matchesSearch =
      !search.trim() ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = !category || p.category === category;
    const matchesStatus =
      !status || (status === 'low-stock' && p.quantity <= p.minStockThreshold);
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const categories = [...new Set(rawProducts.map((p) => p.category).filter(Boolean))];

  const handleEditClick = (product) => {
    setEditingProduct({
      _id: product._id,
      name: product.name,
      sku: product.sku,
      barcode: product.barcode || '',
      category: product.category,
      price: product.price,
      cost: product.cost,
      quantity: product.quantity,
      minStockThreshold: product.minStockThreshold,
      supplierName: product.supplierId?.name || '',
      description: product.description || '',
    });
    setEditFormMsg('');
    setShowEditForm(true);
  };

  const renderProductFields = (values, onChange) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label className="block text-[12px] text-ink-secondary mb-1">Product name</label>
        <input
          type="text"
          name="name"
          value={values.name}
          onChange={onChange}
          required
          className="field-input"
        />
      </div>
      <div>
        <label className="block text-[12px] text-ink-secondary mb-1">SKU code</label>
        <input
          type="text"
          name="sku"
          value={values.sku}
          onChange={onChange}
          required
          placeholder="STEEL-HD-001"
          className="field-input font-mono"
        />
      </div>
      <div>
        <label className="block text-[12px] text-ink-secondary mb-1">Category</label>
        <input
          type="text"
          name="category"
          value={values.category}
          onChange={onChange}
          required
          placeholder="Raw Materials"
          className="field-input"
        />
      </div>
      <div>
        <label className="block text-[12px] text-ink-secondary mb-1">Supplier</label>
        <input
          type="text"
          name="supplierName"
          value={values.supplierName}
          onChange={onChange}
          placeholder="JSW Steel Supply Corp"
          className="field-input"
        />
      </div>
      <div>
        <label className="block text-[12px] text-ink-secondary mb-1">Selling price (₹)</label>
        <input
          type="number"
          name="price"
          value={values.price}
          onChange={onChange}
          required
          min="0"
          className="field-input font-mono"
        />
      </div>
      <div>
        <label className="block text-[12px] text-ink-secondary mb-1">Unit cost (₹)</label>
        <input
          type="number"
          name="cost"
          value={values.cost}
          onChange={onChange}
          required
          min="0"
          className="field-input font-mono"
        />
      </div>
      <div>
        <label className="block text-[12px] text-ink-secondary mb-1">Quantity on hand</label>
        <input
          type="number"
          name="quantity"
          value={values.quantity}
          onChange={onChange}
          required
          min="0"
          className="field-input font-mono"
        />
      </div>
      <div>
        <label className="block text-[12px] text-ink-secondary mb-1">Reorder threshold</label>
        <input
          type="number"
          name="minStockThreshold"
          value={values.minStockThreshold}
          onChange={onChange}
          required
          min="1"
          className="field-input font-mono"
        />
      </div>
      <div className="sm:col-span-2">
        <label className="block text-[12px] text-ink-secondary mb-1">Description</label>
        <textarea
          name="description"
          value={values.description}
          onChange={onChange}
          rows="3"
          className="field-textarea"
        />
      </div>
    </div>
  );

  const insightsList = Array.isArray(insightsRes?.data)
    ? insightsRes.data
    : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Warehouse inventory"
        meta={`${products.length} SKUs`}
        description="Monitor raw materials, reorder thresholds, and supplier unit costs."
        actions={
          <>
            <button
              type="button"
              onClick={() => {
                setShowAIInsights(true);
                fetchInsights();
              }}
              className="btn-secondary"
            >
              <TrendingUp className="h-4 w-4" strokeWidth={1.5} />
              <span>Stock forecast</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(true)}
              className="btn-accent"
            >
              <Plus className="h-4 w-4" strokeWidth={1.5} />
              <span>Add product</span>
            </button>
          </>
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
            placeholder="Search by product name or SKU"
            aria-label="Search inventory"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="field-input pl-9 bg-surface"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter by category"
          className="field-input md:w-52 bg-surface"
        >
          <option value="">All categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label="Filter by stock level"
          className="field-input md:w-44 bg-surface"
        >
          <option value="">All stock levels</option>
          <option value="low-stock">Low stock only</option>
        </select>
      </div>

      {/* Products Table */}
      <div className="bg-surface border border-hairline rounded-2xl shadow-surface-light dark:shadow-none overflow-hidden">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-ink-muted">
            <Loader2 className="h-5 w-5 animate-spin" strokeWidth={1.5} />
            <p className="text-[13px]">Loading warehouse catalog...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16 px-6 space-y-3">
            <Package className="h-8 w-8 text-ink-muted mx-auto" strokeWidth={1.5} />
            <p className="text-[15px] font-medium text-ink">No matching products</p>
            <p className="text-[13px] text-ink-secondary">
              Add a SKU or adjust your search filters.
            </p>
          </div>
        ) : (
          <div
            tabIndex={0}
            role="region"
            aria-label="Warehouse inventory table"
            className="overflow-x-auto max-h-[68vh]"
          >
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 z-10 bg-surface border-b border-hairline text-[12px] font-medium text-ink-muted">
                <tr>
                  <th className="py-3.5 px-5">Product</th>
                  <th className="py-3.5 px-4">SKU</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4 text-right">Price</th>
                  <th className="py-3.5 px-4 text-right">Cost</th>
                  <th className="py-3.5 px-4 text-right">Stock</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-[13px]">
                {products.map((product) => {
                  const isLowStock = product.quantity <= product.minStockThreshold;
                  return (
                    <tr key={product._id} className="hover:bg-raised/50 transition-colors">
                      <td className="py-3.5 px-5">
                        <p className="font-medium text-ink">{product.name}</p>
                        <p className="text-[12px] text-ink-muted">
                          {product.supplierId?.name || 'Internal stock'}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[12px] text-ink-secondary whitespace-nowrap">
                        {product.sku}
                      </td>
                      <td className="py-3.5 px-4 text-ink-secondary">{product.category}</td>
                      <td className="py-3.5 px-4 text-right font-mono font-medium text-ink tabular-nums whitespace-nowrap">
                        ₹{product.price.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-ink-secondary tabular-nums whitespace-nowrap">
                        ₹{product.cost.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex flex-col items-end">
                          <span
                            className={`font-mono font-medium tabular-nums ${
                              isLowStock ? 'text-negative' : 'text-positive'
                            }`}
                          >
                            {product.quantity} units
                          </span>
                          {isLowStock && (
                            <span className="text-[11px] font-mono text-ink-muted tabular-nums">
                              Min {product.minStockThreshold}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleEditClick(product)}
                            aria-label={`Edit ${product.name}`}
                            className="p-1.5 rounded-lg border border-hairline text-ink-secondary hover:text-ink hover:border-hairline-strong transition-colors"
                          >
                            <Edit2 className="h-4 w-4" strokeWidth={1.5} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(product)}
                            aria-label={`Delete ${product.name}`}
                            className="p-1.5 rounded-lg border border-hairline text-ink-secondary hover:text-negative hover:border-hairline-strong transition-colors"
                          >
                            <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Forecast Modal */}
      <Modal
        open={showAIInsights}
        onClose={() => setShowAIInsights(false)}
        title="Warehouse stock forecast"
        maxWidth="max-w-2xl"
      >
        {insightsLoading ? (
          <div className="flex items-center justify-center py-12 gap-3 text-ink-muted text-[13px]">
            <Loader2 className="h-5 w-5 animate-spin" strokeWidth={1.5} />
            <span>Running inventory audit...</span>
          </div>
        ) : insightsList ? (
          <div className="space-y-3">
            {insightsList.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl bg-canvas border border-hairline space-y-1"
              >
                <p className="text-[13px] font-medium text-ink">{item.title}</p>
                <p className="text-[13px] text-ink-secondary leading-relaxed">{item.message}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="whitespace-pre-line text-[13px] text-ink-secondary leading-relaxed">
            {insightsRes?.data || 'No forecast notes available.'}
          </div>
        )}
      </Modal>

      {/* Add Product Modal */}
      <Modal
        open={showAddForm}
        onClose={() => setShowAddForm(false)}
        title="Add inventory product"
        maxWidth="max-w-xl"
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
              form="add-product-form"
              disabled={createMutation.isPending}
              className="btn-primary"
            >
              {createMutation.isPending ? 'Saving...' : 'Add product'}
            </button>
          </>
        }
      >
        <form
          id="add-product-form"
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate(newProduct);
          }}
          className="space-y-4"
        >
          {formMsg && (
            <div className="p-3 rounded-lg bg-negative-subtle text-negative text-[13px]">
              {formMsg}
            </div>
          )}
          {renderProductFields(newProduct, (e) =>
            setNewProduct((prev) => ({ ...prev, [e.target.name]: e.target.value }))
          )}
        </form>
      </Modal>

      {/* Edit Product Modal */}
      <Modal
        open={showEditForm && !!editingProduct}
        onClose={() => setShowEditForm(false)}
        title="Edit inventory product"
        maxWidth="max-w-xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => setShowEditForm(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="edit-product-form"
              disabled={updateMutation.isPending}
              className="btn-primary"
            >
              {updateMutation.isPending ? 'Saving...' : 'Save changes'}
            </button>
          </>
        }
      >
        {editingProduct && (
          <form
            id="edit-product-form"
            onSubmit={(e) => {
              e.preventDefault();
              updateMutation.mutate({
                id: editingProduct._id,
                prodData: {
                  ...editingProduct,
                  price: Number(editingProduct.price),
                  cost: Number(editingProduct.cost),
                  quantity: Number(editingProduct.quantity),
                  minStockThreshold: Number(editingProduct.minStockThreshold),
                },
              });
            }}
            className="space-y-4"
          >
            {editFormMsg && (
              <div className="p-3 rounded-lg bg-negative-subtle text-negative text-[13px]">
                {editFormMsg}
              </div>
            )}
            {renderProductFields(editingProduct, (e) =>
              setEditingProduct((prev) => ({ ...prev, [e.target.name]: e.target.value }))
            )}
          </form>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete product"
        maxWidth="max-w-sm"
        footer={
          <>
            <button
              type="button"
              autoFocus
              onClick={() => setDeleteTarget(null)}
              className="btn-secondary"
            >
              Keep product
            </button>
            <button
              type="button"
              onClick={() => deleteMutation.mutate(deleteTarget._id)}
              disabled={deleteMutation.isPending}
              className="h-9 px-4 rounded-lg bg-negative text-white text-[13px] font-medium hover:opacity-90 transition-opacity"
            >
              {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
            </button>
          </>
        }
      >
        <p className="text-[13px] text-ink-secondary">
          Remove <span className="font-medium text-ink">{deleteTarget?.name}</span> from the
          warehouse catalog?
        </p>
      </Modal>
    </div>
  );
};

export default Inventory;
