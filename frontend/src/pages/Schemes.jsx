import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import api from '../services/api';
import * as demoData from '../services/demoData';
import PageHeader from '../components/ui/PageHeader';
import Modal from '../components/ui/Modal';
import { Landmark, Loader2, ExternalLink } from 'lucide-react';

const Schemes = () => {
  const [showMatchForm, setShowMatchForm] = useState(false);
  const [showMatchResults, setShowMatchResults] = useState(false);

  const [turnover, setTurnover] = useState('');
  const [employees, setEmployees] = useState('');
  const [ownerCategory, setOwnerCategory] = useState('General');
  const [projectCost, setProjectCost] = useState('');
  const [businessIndustry, setBusinessIndustry] = useState('');

  const { data: schemesRes, isLoading } = useQuery({
    queryKey: ['schemes'],
    queryFn: async () => {
      const res = await api.get('/schemes');
      return res.data;
    },
    initialData: {
      status: 'success',
      data: demoData.schemes,
    },
  });

  const schemes = Array.isArray(schemesRes) ? schemesRes : schemesRes?.data || [];

  const matchMutation = useMutation({
    mutationFn: async (attributes) => {
      const res = await api.post('/schemes/match', { businessAttributes: attributes });
      return res.data;
    },
    onSuccess: () => {
      setShowMatchForm(false);
      setShowMatchResults(true);
    },
    onError: () => {
      setShowMatchForm(false);
      setShowMatchResults(true);
    },
  });

  const handleMatchSubmit = (e) => {
    e.preventDefault();
    matchMutation.mutate({
      turnover: `Rs. ${turnover} Lakhs`,
      employeesCount: employees,
      ownerSocialCategory: ownerCategory,
      estimatedProjectCost: `Rs. ${projectCost} Lakhs`,
      sector: businessIndustry,
    });
  };

  const fallbackMatchReport = `Recommended schemes for ${businessIndustry || 'Manufacturing'} (${ownerCategory}, turnover ₹${turnover || '340'}L):\n\n1. CGTMSE Collateral-Free Credit — Eligible for up to ₹5 Crore working capital or term loans with up to 85% guarantee coverage.\n\n2. MSME ZED Certification Scheme — Eligible for up to 80% subsidy on certification costs and bank processing fee concessions.\n\n3. PMEGP Margin Money Subsidy — 15% to 35% subsidy on eligible new unit machinery projects up to ₹50 Lakhs.`;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Government schemes"
        meta={`${schemes.length} programs`}
        description="Central MSME subsidies, credit guarantees, and certification grants for Indian enterprises."
        actions={
          <button
            type="button"
            onClick={() => setShowMatchForm(true)}
            className="btn-accent"
          >
            <Landmark className="h-4 w-4" strokeWidth={1.5} />
            <span>Check eligibility</span>
          </button>
        }
      />

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-ink-muted">
          <Loader2 className="h-5 w-5 animate-spin" strokeWidth={1.5} />
          <p className="text-[13px]">Loading schemes...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {schemes.map((scheme) => (
            <div
              key={scheme._id}
              className="bg-surface border border-hairline rounded-2xl p-6 shadow-surface-light dark:shadow-none flex flex-col justify-between space-y-5"
            >
              <div className="space-y-4">
                <div className="space-y-1">
                  <p className="text-[12px] text-ink-muted">{scheme.ministry}</p>
                  <h3 className="text-[16px] font-medium text-ink leading-snug">
                    {scheme.name}
                  </h3>
                </div>

                <p className="text-[13px] text-ink-secondary leading-relaxed">
                  {scheme.description}
                </p>

                <div className="p-4 bg-canvas border border-hairline rounded-xl space-y-3 text-[13px]">
                  <div className="space-y-1">
                    <p className="text-[12px] font-medium text-ink-muted">Benefits</p>
                    <p className="text-ink leading-relaxed">{scheme.benefits}</p>
                  </div>

                  <div className="space-y-1.5 pt-3 border-t border-hairline">
                    <p className="text-[12px] font-medium text-ink-muted">Required documents</p>
                    <ul className="list-disc pl-4 space-y-1 text-ink-secondary">
                      {scheme.documentsRequired.map((doc, idx) => (
                        <li key={idx}>{doc}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center pt-4 border-t border-hairline">
                <span className="text-[12px] font-mono text-ink-muted">
                  ID: {scheme._id.length > 18 ? scheme._id.substring(18) : scheme._id}
                </span>
                <a
                  href={scheme.officialLink}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary h-8 px-3 text-[12px]"
                >
                  <span>Official portal</span>
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Eligibility Form Modal */}
      <Modal
        open={showMatchForm}
        onClose={() => setShowMatchForm(false)}
        title="Check scheme eligibility"
        subtitle="Enter business figures to match applicable MSME programs"
        maxWidth="max-w-md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setShowMatchForm(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="scheme-match-form"
              disabled={matchMutation.isPending}
              className="btn-primary"
            >
              {matchMutation.isPending ? 'Checking...' : 'Run match'}
            </button>
          </>
        }
      >
        <form id="scheme-match-form" onSubmit={handleMatchSubmit} className="space-y-4">
          <div>
            <label className="block text-[12px] text-ink-secondary mb-1">Industry sector</label>
            <input
              type="text"
              value={businessIndustry}
              onChange={(e) => setBusinessIndustry(e.target.value)}
              placeholder="Precision metal fabrication"
              required
              className="field-input"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] text-ink-secondary mb-1">
                Annual turnover (₹ Lakhs)
              </label>
              <input
                type="number"
                value={turnover}
                onChange={(e) => setTurnover(e.target.value)}
                required
                className="field-input font-mono"
              />
            </div>
            <div>
              <label className="block text-[12px] text-ink-secondary mb-1">Employees</label>
              <input
                type="number"
                value={employees}
                onChange={(e) => setEmployees(e.target.value)}
                required
                className="field-input font-mono"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] text-ink-secondary mb-1">
                Project cost (₹ Lakhs)
              </label>
              <input
                type="number"
                value={projectCost}
                onChange={(e) => setProjectCost(e.target.value)}
                required
                className="field-input font-mono"
              />
            </div>
            <div>
              <label className="block text-[12px] text-ink-secondary mb-1">Owner category</label>
              <select
                value={ownerCategory}
                onChange={(e) => setOwnerCategory(e.target.value)}
                className="field-input"
              >
                <option value="General">General</option>
                <option value="SC/ST">SC / ST</option>
                <option value="OBC">OBC</option>
                <option value="Women Owned">Women owned</option>
                <option value="Physically Handicapped">Differently abled</option>
              </select>
            </div>
          </div>
        </form>
      </Modal>

      {/* Match Results Modal */}
      <Modal
        open={showMatchResults}
        onClose={() => setShowMatchResults(false)}
        title="Eligibility report"
        maxWidth="max-w-2xl"
      >
        {matchMutation.isPending ? (
          <div className="flex items-center justify-center py-12 gap-3 text-ink-muted text-[13px]">
            <Loader2 className="h-5 w-5 animate-spin" strokeWidth={1.5} />
            <span>Evaluating eligibility criteria...</span>
          </div>
        ) : (
          <div className="whitespace-pre-line text-[13px] text-ink-secondary leading-relaxed">
            {matchMutation.data?.data || fallbackMatchReport}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Schemes;
