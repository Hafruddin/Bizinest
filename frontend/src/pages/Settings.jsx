import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import api from '../services/api';
import PageHeader from '../components/ui/PageHeader';
import { Save } from 'lucide-react';

const Settings = () => {
  const { userProfile, updateLocalProfile, showToast } = useApp();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    businessName: '',
    gstin: '',
    industry: '',
    street: '',
    city: '',
    state: '',
    zip: '',
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    if (userProfile) {
      setFormData({
        firstName: userProfile.firstName || '',
        lastName: userProfile.lastName || '',
        businessName: userProfile.businessId?.name || '',
        gstin: userProfile.businessId?.gstin || '',
        industry: userProfile.businessId?.industry || '',
        street: userProfile.businessId?.address?.street || '',
        city: userProfile.businessId?.address?.city || '',
        state: userProfile.businessId?.address?.state || '',
        zip: userProfile.businessId?.address?.zip || '',
      });
    }
  }, [userProfile]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg({ type: '', text: '' });

    try {
      const res = await api.put('/auth/profile', {
        firstName: formData.firstName,
        lastName: formData.lastName,
        businessName: formData.businessName,
        gstin: formData.gstin,
        industry: formData.industry,
        address: {
          street: formData.street,
          city: formData.city,
          state: formData.state,
          zip: formData.zip,
        },
      });
      updateLocalProfile(res.data.data);
      setMsg({ type: 'success', text: 'Settings saved' });
      showToast('Settings saved', 'success');
    } catch (err) {
      const errText = err.response?.data?.message || 'Failed to update settings.';
      setMsg({ type: 'error', text: errText });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title="Workspace settings"
        description="Configure your user details, GSTIN registration, and office address used on PDF invoices."
      />

      {msg.text && (
        <div
          className={`p-3.5 rounded-xl border text-[13px] ${
            msg.type === 'success'
              ? 'bg-positive-subtle border-hairline text-positive'
              : 'bg-negative-subtle border-hairline text-negative'
          }`}
        >
          {msg.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-surface border border-hairline p-6 rounded-2xl space-y-4 shadow-surface-light dark:shadow-none h-fit">
          <h3 className="text-[14px] font-medium text-ink">Account owner</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-[12px] text-ink-secondary mb-1">First name</label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                className="field-input"
              />
            </div>
            <div>
              <label className="block text-[12px] text-ink-secondary mb-1">Last name</label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                className="field-input"
              />
            </div>
            <div>
              <label className="block text-[12px] text-ink-secondary mb-1">Email</label>
              <input
                type="text"
                value={userProfile?.email || ''}
                disabled
                className="field-input text-ink-muted bg-raised cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        <div className="md:col-span-2 bg-surface border border-hairline p-6 rounded-2xl space-y-6 shadow-surface-light dark:shadow-none">
          <h3 className="text-[14px] font-medium text-ink">Business registration</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-[12px] text-ink-secondary mb-1">Legal business name</label>
              <input
                type="text"
                name="businessName"
                value={formData.businessName}
                onChange={handleChange}
                required
                className="field-input"
              />
            </div>
            <div>
              <label className="block text-[12px] text-ink-secondary mb-1">GSTIN</label>
              <input
                type="text"
                name="gstin"
                value={formData.gstin}
                onChange={handleChange}
                placeholder="33AAAAA1234A1Z5"
                className="field-input font-mono"
              />
            </div>
            <div>
              <label className="block text-[12px] text-ink-secondary mb-1">Industry sector</label>
              <input
                type="text"
                name="industry"
                value={formData.industry}
                onChange={handleChange}
                placeholder="Industrial manufacturing"
                className="field-input"
              />
            </div>

            <div className="md:col-span-2 pt-4 border-t border-hairline space-y-4">
              <p className="text-[13px] font-medium text-ink">Registered address</p>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-[12px] text-ink-secondary mb-1">Street</label>
                  <input
                    type="text"
                    name="street"
                    value={formData.street}
                    onChange={handleChange}
                    className="field-input"
                  />
                </div>
                <div>
                  <label className="block text-[12px] text-ink-secondary mb-1">City</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    className="field-input"
                  />
                </div>
                <div>
                  <label className="block text-[12px] text-ink-secondary mb-1">State</label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    className="field-input"
                  />
                </div>
                <div>
                  <label className="block text-[12px] text-ink-secondary mb-1">PIN code</label>
                  <input
                    type="text"
                    name="zip"
                    value={formData.zip}
                    onChange={handleChange}
                    className="field-input font-mono"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-hairline">
            <button type="submit" disabled={saving} className="btn-primary">
              <Save className="h-4 w-4" strokeWidth={1.5} />
              <span>{saving ? 'Saving...' : 'Save changes'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default Settings;
