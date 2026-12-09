import { useState } from 'react';
import { Plus, Search, Trash2, X } from 'lucide-react';
import type { DecisionAnalysis } from '../types/decision';
import { formatShortDate } from '../utils/scoring';

interface SidebarProps {
  decisions: DecisionAnalysis[];
  activeId: string | null;
  onSelectDecision: (id: string) => void;
  onNewDecision: () => void;
  onDeleteDecision: (id: string) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  decisions,
  activeId,
  onSelectDecision,
  onNewDecision,
  onDeleteDecision,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const [query, setQuery] = useState('');

  const filtered = query.trim()
    ? decisions.filter(
        (d) =>
          d.title.toLowerCase().includes(query.toLowerCase()) ||
          d.prompt.toLowerCase().includes(query.toLowerCase()),
      )
    : decisions;

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      {/* Brand header — single clean wordmark */}
      <div className="flex items-center justify-between px-5 h-16 border-b border-slate-200 shrink-0">
        <button
          type="button"
          onClick={() => {
            onNewDecision();
            onCloseMobile();
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-900 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded"
        >
          The Tiebreaker
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation drawer"
          className="lg:hidden p-2 -mr-2 text-slate-500 hover:text-slate-900 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Primary Sidebar CTA */}
      <div className="p-4 border-b border-slate-100">
        <button
          type="button"
          onClick={() => {
            onNewDecision();
            onCloseMobile();
          }}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 active:bg-blue-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>New Decision</span>
        </button>
      </div>

      {/* Saved Decisions List */}
      <div className="flex-1 overflow-y-auto px-3 py-4">
        <div className="flex items-center justify-between px-2 mb-3">
          <span className="text-xs font-semibold text-slate-500">
            Saved Decisions
          </span>
          <span className="text-xs font-mono tabular-nums text-slate-400">
            {decisions.length}
          </span>
        </div>

        {decisions.length > 1 && (
          <div className="relative px-1 mb-3">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter decisions..."
              aria-label="Filter saved decisions"
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-md text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 transition-colors"
            />
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="px-2 py-6 text-xs text-slate-500 leading-relaxed">
            {decisions.length === 0
              ? 'Your analyzed decisions will be saved here automatically.'
              : 'No saved decisions match that filter.'}
          </div>
        ) : (
          <ul className="space-y-1">
            {filtered.map((item) => {
              const isSelected = item.id === activeId;
              return (
                <li key={item.id} className="group relative">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectDecision(item.id);
                      onCloseMobile();
                    }}
                    className={`w-full text-left px-3 py-2.5 pr-9 rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                      isSelected
                        ? 'bg-slate-100 text-slate-900'
                        : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <div
                      className={`text-sm truncate ${
                        isSelected ? 'font-semibold text-slate-900' : 'font-medium'
                      }`}
                    >
                      {item.title}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 tabular-nums">
                      <span>{item.options.length} options</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatShortDate(item.updatedAt)}</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteDecision(item.id);
                    }}
                    aria-label={`Delete ${item.title}`}
                    title="Delete decision"
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-md opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Quiet local storage note */}
      <div className="px-5 py-3.5 border-t border-slate-100 text-xs text-slate-400">
        Stored locally in this browser
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block w-[264px] shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/35 transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] h-full shadow-xl z-10">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
