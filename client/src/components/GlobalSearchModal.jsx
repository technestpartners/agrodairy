import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, X, ArrowRight, Package, ShieldCheck, FileText,
  Hash, Compass, Image as ImageIcon, HelpCircle, BookOpen,
  ExternalLink, Loader2, Sparkles
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { companyService } from '../services/api';
import { getProductImage } from './CommodityCard';
import {
  POPULAR_SEARCH_TERMS,
  buildLocalSearchResults,
  mergeSearchResults,
  countAllResults,
} from '../data/siteSearchIndex';

const CATEGORY_TABS = [
  { id: 'all', label: 'All' },
  { id: 'products', label: 'Products' },
  { id: 'hsCodes', label: 'HS Codes' },
  { id: 'certifications', label: 'Certificates' },
  { id: 'pages', label: 'Pages & Tools' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'faqs', label: 'FAQs' },
];

export default function GlobalSearchModal({ isOpen, onClose }) {
  const navigate = useNavigate();
  const { commodities, gallery, faqs } = useSettings();
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [apiData, setApiData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);

  // Focus input & lock body scroll when modal opens
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = setTimeout(() => {
      inputRef.current?.focus();
    }, 30);
    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  // Debounced backend search
  useEffect(() => {
    if (!isOpen) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setApiData(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await companyService.search(trimmed);
        if (!cancelled && res?.success) {
          setApiData(res.data);
        }
      } catch (err) {
        console.debug('Global search backend fallback to local index:', err?.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 200);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, isOpen]);

  const localResults = useMemo(
    () => buildLocalSearchResults(query, { commodities, gallery, faqs }),
    [query, commodities, gallery, faqs]
  );

  const results = useMemo(
    () => mergeSearchResults(localResults, apiData),
    [localResults, apiData]
  );

  const totalCount = useMemo(() => countAllResults(results), [results]);

  // Flatten selectable items for keyboard navigation
  const flatItems = useMemo(() => {
    const items = [];
    const allow = (group) => activeTab === 'all' || activeTab === group;

    if (allow('products')) {
      results.products.slice(0, activeTab === 'all' ? 5 : 12).forEach((p) => {
        items.push({
          key: `prod-${p.slug || p.id}`,
          group: 'Products',
          title: p.name,
          subtitle: [p.category_name, p.hs_code ? `HS ${p.hs_code}` : '', p.origin].filter(Boolean).join(' • '),
          image: getProductImage(p),
          to: `/products/${p.slug}`,
        });
      });
    }

    if (allow('certifications')) {
      results.certifications.slice(0, activeTab === 'all' ? 4 : 10).forEach((c) => {
        items.push({
          key: `cert-${c.certificate_no || c.slug || c.id}`,
          group: 'Certificates',
          title: c.title,
          subtitle: `${c.certificate_no ? `Reg: ${c.certificate_no}` : ''}${c.issuing_body ? ` • ${c.issuing_body}` : ''}`,
          externalUrl: c.file_path || null,
          to: c.file_path ? null : '/quality/certifications',
        });
      });
    }

    if (allow('hsCodes')) {
      results.hsCodes.slice(0, activeTab === 'all' ? 4 : 10).forEach((h) => {
        items.push({
          key: `hs-${h.id || h.hs_code}`,
          group: 'HS Codes',
          title: `${h.hs_code} — ${h.product_name}`,
          subtitle: [h.category, h.gst_export_incentive].filter(Boolean).join(' • '),
          to: `/tools/hs-code-finder?q=${encodeURIComponent(h.hs_code)}`,
        });
      });
    }

    if (allow('pages')) {
      results.pages.slice(0, activeTab === 'all' ? 4 : 10).forEach((pg) => {
        items.push({
          key: `page-${pg.id}`,
          group: pg.group || 'Pages & Tools',
          title: pg.title,
          subtitle: pg.description,
          to: pg.path,
        });
      });
    }

    if (allow('gallery')) {
      results.gallery.slice(0, activeTab === 'all' ? 3 : 8).forEach((g) => {
        items.push({
          key: `gal-${g.id || g.title}`,
          group: 'Gallery',
          title: g.title,
          subtitle: [g.category, g.location].filter(Boolean).join(' • '),
          image: g.image,
          to: '/gallery',
        });
      });
    }

    if (allow('faqs')) {
      results.faqs.slice(0, activeTab === 'all' ? 3 : 8).forEach((f, idx) => {
        items.push({
          key: `faq-${f.id || idx}`,
          group: 'FAQs',
          title: f.question || f.q,
          subtitle: f.answer || f.a,
          to: `/search?q=${encodeURIComponent(query.trim())}&tab=faqs`,
        });
      });
    }

    if (activeTab === 'all' && results.blogs?.length) {
      results.blogs.slice(0, 3).forEach((b) => {
        items.push({
          key: `blog-${b.slug || b.id}`,
          group: 'Articles',
          title: b.title,
          subtitle: b.excerpt || b.category_name || 'Export Insights',
          to: `/blogs/${b.slug}`,
        });
      });
    }

    return items;
  }, [results, activeTab, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, activeTab]);

  const handleOpenItem = (item) => {
    if (!item) return;
    onClose();
    if (item.externalUrl) {
      window.open(item.externalUrl, '_blank', 'noopener,noreferrer');
    } else if (item.to) {
      navigate(item.to);
    }
  };

  const handleSubmitFullSearch = (e) => {
    e?.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    onClose();
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (flatItems.length > 0) {
        setActiveIndex((prev) => (prev + 1) % flatItems.length);
      }
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (flatItems.length > 0) {
        setActiveIndex((prev) => (prev - 1 + flatItems.length) % flatItems.length);
      }
      return;
    }
    if (e.key === 'Enter') {
      if (flatItems[activeIndex] && query.trim().length >= 2) {
        e.preventDefault();
        handleOpenItem(flatItems[activeIndex]);
      } else if (query.trim()) {
        handleSubmitFullSearch(e);
      }
    }
  };

  if (!isOpen) return null;

  const getGroupIcon = (group) => {
    switch (group) {
      case 'Products':
        return <Package className="w-4 h-4 text-[#1E6B2B]" />;
      case 'Certificates':
        return <ShieldCheck className="w-4 h-4 text-[#E8A300]" />;
      case 'HS Codes':
        return <Hash className="w-4 h-4 text-[#1E6B2B]" />;
      case 'Gallery':
        return <ImageIcon className="w-4 h-4 text-[#4FA82A]" />;
      case 'FAQs':
        return <HelpCircle className="w-4 h-4 text-[#1E6B2B]" />;
      case 'Articles':
        return <BookOpen className="w-4 h-4 text-[#1E6B2B]" />;
      default:
        return <Compass className="w-4 h-4 text-[#4FA82A]" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center pt-12 sm:pt-20 px-3 sm:px-6 bg-[#0F2413]/65 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Global Website Search"
    >
      <div
        className="w-full max-w-2xl bg-[#FAFBF6] rounded-2xl shadow-2xl border border-[#D4E4C5] overflow-hidden flex flex-col max-h-[82vh]"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Top Search Input Bar */}
        <form
          onSubmit={handleSubmitFullSearch}
          className="flex items-center gap-3 px-4 sm:px-5 py-3.5 bg-white border-b border-[#D4E4C5]"
        >
          <div className="w-9 h-9 rounded-xl bg-[#EAF4DF] text-[#1E6B2B] flex items-center justify-center shrink-0">
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
          </div>

          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search commodities, HS codes, IEC / FSSAI, ports, tools..."
            className="flex-1 bg-transparent text-[#122414] placeholder-[#7B8F7C] text-sm sm:text-base font-medium focus:outline-none"
          />

          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              className="p-1.5 rounded-lg text-[#4B614D] hover:bg-[#EAF4DF] transition"
              title="Clear query"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-lg bg-[#F4F8EC] hover:bg-[#EAF4DF] border border-[#D4E4C5] text-[11px] font-mono font-bold text-[#4B614D]"
          >
            ESC
          </button>
        </form>

        {/* Category Filter Tabs when query has >= 2 chars */}
        {query.trim().length >= 2 && (
          <div className="flex items-center gap-1.5 px-4 sm:px-5 py-2.5 bg-[#F4F8EC] border-b border-[#D4E4C5] overflow-x-auto no-scrollbar">
            {CATEGORY_TABS.map((tab) => {
              const count =
                tab.id === 'all' ? totalCount : results[tab.id]?.length || 0;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`shrink-0 px-3 py-1 rounded-full text-xs font-bold transition flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-[#1E6B2B] text-white shadow-sm'
                      : 'bg-white text-[#4B614D] border border-[#D4E4C5] hover:border-[#4FA82A] hover:text-[#1E6B2B]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-[#EAF4DF] text-[#1E6B2B]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Results / Quick Suggestions Area */}
        <div className="overflow-y-auto flex-1 p-4 sm:p-5 space-y-4">
          {query.trim().length < 2 ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-[#4B614D] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#E8A300]" />
                  Popular Export Searches
                </p>
                <span className="text-[11px] text-[#7B8F7C] font-mono">
                  Products • HS Codes • Certificates
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {POPULAR_SEARCH_TERMS.map((chip) => (
                  <button
                    key={chip.query}
                    type="button"
                    onClick={() => setQuery(chip.query)}
                    className="px-3.5 py-1.5 rounded-full bg-white hover:bg-[#EAF4DF] border border-[#D4E4C5] hover:border-[#4FA82A] text-xs font-semibold text-[#122414] transition shadow-2xs"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>

              <div className="pt-2 border-t border-[#D4E4C5]/70 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate('/products');
                  }}
                  className="flex items-center justify-between p-3 rounded-xl bg-white hover:bg-[#F4F8EC] border border-[#D4E4C5] text-left transition group"
                >
                  <div>
                    <div className="text-xs font-bold text-[#122414] group-hover:text-[#1E6B2B]">
                      Browse All Commodities
                    </div>
                    <div className="text-[11px] text-[#4B614D]">
                      Peanuts, Sesame, Spices, Pulses & Ghee
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#4FA82A]" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate('/quality/certifications');
                  }}
                  className="flex items-center justify-between p-3 rounded-xl bg-white hover:bg-[#F4F8EC] border border-[#D4E4C5] text-left transition group"
                >
                  <div>
                    <div className="text-xs font-bold text-[#122414] group-hover:text-[#1E6B2B]">
                      Verify Official Certificates
                    </div>
                    <div className="text-[11px] text-[#4B614D]">
                      DGFT IEC & FSSAI Central License PDFs
                    </div>
                  </div>
                  <FileText className="w-4 h-4 text-[#E8A300]" />
                </button>
              </div>
            </div>
          ) : flatItems.length === 0 && !loading ? (
            <div className="py-10 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#EAF4DF] text-[#1E6B2B] mx-auto flex items-center justify-center">
                <Search className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-display font-bold text-base text-[#122414]">
                  No direct match for &ldquo;{query.trim()}&rdquo;
                </h4>
                <p className="text-xs text-[#4B614D] mt-1 max-w-md mx-auto">
                  Try searching by commodity name (ghee, peanuts, sesame, cumin), 4-8 digit HS code, or license number (ACPFA9664H, 10726997001350).
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/rfq');
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1E6B2B] text-white text-xs font-bold hover:bg-[#195424] transition"
              >
                Request Custom Commodity Quote <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {flatItems.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => handleOpenItem(item)}
                    className={`w-full flex items-center gap-3.5 p-2.5 sm:p-3 rounded-xl border text-left transition ${
                      isActive
                        ? 'bg-[#EAF4DF] border-[#4FA82A] shadow-sm'
                        : 'bg-white border-[#D4E4C5]/80 hover:bg-[#F4F8EC]'
                    }`}
                  >
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-11 h-11 rounded-lg object-cover border border-[#D4E4C5] shrink-0"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-lg bg-[#F4F8EC] border border-[#D4E4C5] flex items-center justify-center shrink-0">
                        {getGroupIcon(item.group)}
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#1E6B2B]/10 text-[#1E6B2B]">
                          {item.group}
                        </span>
                        <span className="font-display font-bold text-sm text-[#122414] truncate">
                          {item.title}
                        </span>
                      </div>
                      {item.subtitle && (
                        <p className="text-xs text-[#4B614D] truncate mt-0.5">
                          {item.subtitle}
                        </p>
                      )}
                    </div>

                    <div className="shrink-0 text-[#1E6B2B]">
                      {item.externalUrl ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-white border border-[#D4E4C5]">
                          PDF <ExternalLink className="w-3 h-3" />
                        </span>
                      ) : (
                        <ArrowRight className="w-4 h-4 opacity-70" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Bar */}
        <div className="px-4 sm:px-5 py-3 bg-[#F4F8EC] border-t border-[#D4E4C5] flex items-center justify-between gap-3 text-xs">
          <div className="hidden sm:flex items-center gap-3 text-[#4B614D] text-[11px]">
            <span><kbd className="px-1.5 py-0.5 rounded bg-white border border-[#D4E4C5] font-mono">↑↓</kbd> Navigate</span>
            <span><kbd className="px-1.5 py-0.5 rounded bg-white border border-[#D4E4C5] font-mono">Enter</kbd> Open</span>
            <span><kbd className="px-1.5 py-0.5 rounded bg-white border border-[#D4E4C5] font-mono">Ctrl+K</kbd> Toggle</span>
          </div>

          {query.trim().length >= 2 ? (
            <button
              type="button"
              onClick={handleSubmitFullSearch}
              className="ml-auto inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#4BA828] to-[#64BA31] hover:from-[#3F941E] hover:to-[#56A826] text-white font-bold shadow-sm transition"
            >
              <span>View all {totalCount} results</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <span className="ml-auto text-[11px] font-semibold text-[#1E6B2B]">
              Agro Dairy Instant Search Engine
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
