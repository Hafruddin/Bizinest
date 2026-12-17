import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowRight } from 'lucide-react';
import Modal from './Modal';

const CommandPalette = ({ open, onClose, items }) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();

  const quickActions = useMemo(
    () => [
      ...items.map((item) => ({
        id: item.path,
        label: item.name,
        group: item.group,
        path: item.path,
        icon: item.icon,
      })),
    ],
    [items]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return quickActions;
    return quickActions.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [query, quickActions]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
    }
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleSelect = (item) => {
    navigate(item.path);
    onClose();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === 'Enter' && filtered[selectedIndex]) {
      e.preventDefault();
      handleSelect(filtered[selectedIndex]);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Go to workspace" maxWidth="max-w-md">
      <div className="space-y-4">
        <div className="relative">
          <Search className="h-4 w-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search pages and agents"
            aria-label="Search pages and agents"
            className="field-input pl-9"
          />
        </div>

        <div className="divide-y divide-hairline max-h-72 overflow-y-auto -mx-2 px-2">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-[13px] text-ink-muted">No matching workspace found</p>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item)}
                  className={`w-full flex items-center justify-between px-3 h-10 rounded-lg text-left transition-colors ${
                    isSelected ? 'bg-raised text-ink' : 'text-ink-secondary hover:bg-raised hover:text-ink'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon className="h-4 w-4 text-ink-muted shrink-0" strokeWidth={1.5} />
                    <span className="text-[13px] font-medium truncate">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[12px] text-ink-muted">{item.group}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.5} />
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </Modal>
  );
};

export default CommandPalette;
