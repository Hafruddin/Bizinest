import React from 'react';

const PageHeader = ({ title, description, meta, actions }) => (
  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-hairline">
    <div className="space-y-1">
      <div className="flex items-baseline gap-3 flex-wrap">
        <h2 className="text-[28px] font-medium tracking-[-0.02em] leading-[1.15] text-ink">
          {title}
        </h2>
        {meta && (
          <span className="text-[13px] font-mono text-ink-muted">{meta}</span>
        )}
      </div>
      {description && (
        <p className="text-[13px] text-ink-secondary max-w-2xl leading-relaxed">
          {description}
        </p>
      )}
    </div>
    {actions && (
      <div className="flex items-center gap-3 shrink-0">{actions}</div>
    )}
  </div>
);

export default PageHeader;
