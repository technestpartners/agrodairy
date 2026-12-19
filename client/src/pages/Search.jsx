import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search as SearchIcon, Package, ShieldCheck, Hash, Compass,
  Image as ImageIcon, HelpCircle, BookOpen, ArrowRight,
  ExternalLink, FileText, X, Loader2, Sparkles
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { companyService } from '../services/api';
import CommodityCard from '../components/CommodityCard';
import { PageHeroDecorations, RealProductSectionFlanks } from '../components/ProductBackgroundDecorations';
import {
  POPULAR_SEARCH_TERMS,
  SITE_PAGES_AND_TOOLS,
  CERT_PDF_SHORTCUTS,
  buildLocalSearchResults,
  mergeSearchResults,
  countAllResults,
} from '../data/siteSearchIndex';

const TABS = [
  { id: 'all', label: 'All Results', icon: Sparkles },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'hsCodes', label: 'HS Codes', icon: Hash },
  { id: 'certifications', label: 'Certificates', icon: ShieldCheck },
  { id: 'pages', label: 'Pages & Tools', icon: Compass },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'faqs', label: 'FAQs', icon: HelpCircle },
  { id: 'blogs', label: 'Articles', icon: BookOpen },
];

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { commodities, gallery, faqs } = useSettings();

  const initialQ = searchParams.get('q') || '';
  const initialTab = searchParams.get('tab') || 'all';

  const [inputValue, setInputValue] = useState(initialQ);
  const [activeTab, setActiveTab] = useState(initialTab);
  const [apiData, setApiData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setInputValue(searchParams.get('q') || '');
    const urlTab = searchParams.get('tab');
    if (urlTab) setActiveTab(urlTab);
  }, [searchParams]);

  const activeQuery = (searchParams.get('q') || '').trim();

  useEffect(() => {
    if (activeQuery.length < 2) {
      setApiData(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    companyService
      .search(activeQuery)
      .then((res) => {
        if (!cancelled && res?.success) {
          setApiData(res.data);
        }
      })
      .catch((err) => {
        console.debug('Search page backend fallback to local index:', err?.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeQuery]);

  const localResults = useMemo(
    () => buildLocalSearchResults(activeQuery, { commodities, gallery, faqs }),
    [activeQuery, commodities, gallery, faqs]
  );

  const results = useMemo(
    () => mergeSearchResults(localResults, apiData),
    [localResults, apiData]
  );

  const totalCount = useMemo(() => countAllResults(results), [results]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) {
      setSearchParams({});
      return;
    }
    setSearchParams({ q: trimmed });
    setActiveTab('all');
  };

  const handleSelectChip = (term) => {
    setInputValue(term);
    setSearchParams({ q: term });
    setActiveTab('all');
  };

  const showSection = (sectionKey) =>
    (activeTab === 'all' || activeTab === sectionKey) && (results[sectionKey]?.length || 0) > 0;

  return (
    <div className="relative bg-[#FAFBF6] min-h-screen">
      <RealProductSectionFlanks
        leftType="kabuli-chickpeas"
        rightType="turmeric-fingers"
        opacity="opacity-20 lg:opacity-30"
      />

      {/* Hero Search Header */}
      <section className="relative overflow-hidden bg-[#F4F8EC] text-[#122414] pt-8 pb-12 sm:pt-12 sm:pb-16 border-b border-[#D4E4C5]">
        <PageHeroDecorations
          topRightType="cumin-seeds"
          bottomLeftType="pearl-millet"
          ticker="GLOBAL SITE SEARCH ➔ COMMODITIES ➔ HS CODES ➔ OFFICIAL CERTIFICATES"
        />

        <div className="section-container relative z-10 max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#D4E4C5] text-xs font-bold text-[#1E6B2B] shadow-2xs">
            <SearchIcon className="w-3.5 h-3.5 text-[#4FA82A]" />
            <span>Agro Dairy Export Search Engine</span>
          </div>

          <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl tracking-tight text-[#122414]">
            Find Commodities, <span className="text-[#1E6B2B]">HS Codes</span> &amp;{' '}
            <span className="text-[#E8A300]">Certificates</span>
          </h1>

          {/* Search Input Bar */}
          <form onSubmit={handleSubmit} className="relative max-w-2xl mx-auto">
            <div className="flex items-center gap-2 p-2 rounded-2xl bg-white border-2 border-[#D4E4C5] focus-within:border-[#4FA82A] shadow-lg shadow-[#1E6B2B]/5 transition">
              <SearchIcon className="w-5 h-5 text-[#1E6B2B] ml-2.5 shrink-0" />
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Search cow ghee, peanuts, HS 0405, ACPFA9664H, 10726997001350..."
                className="flex-1 bg-transparent py-2 px-2 text-sm sm:text-base text-[#122414] placeholder-[#7B8F7C] font-medium focus:outline-none"
              />
              {inputValue && (
                <button
                  type="button"
                  onClick={() => {
                    setInputValue('');
                    setSearchParams({});
                  }}
                  className="p-2 rounded-xl text-[#4B614D] hover:bg-[#EAF4DF] transition"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#4BA828] to-[#64BA31] hover:from-[#3F941E] hover:to-[#56A826] text-white font-display font-bold text-xs sm:text-sm tracking-wide shadow-md transition flex items-center gap-1.5"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Search</span>}
              </button>
            </div>
          </form>

          {/* Quick Pick Chips */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs font-semibold text-[#4B614D] mr-1">Popular:</span>
            {POPULAR_SEARCH_TERMS.map((chip) => (
              <button
                key={chip.query}
                type="button"
                onClick={() => handleSelectChip(chip.query)}
                className={`px-3 py-1 rounded-full text-xs font-semibold border transition ${
                  activeQuery.toLowerCase() === chip.query.toLowerCase()
                    ? 'bg-[#1E6B2B] text-white border-[#1E6B2B]'
                    : 'bg-white text-[#122414] border-[#D4E4C5] hover:border-[#4FA82A] hover:bg-[#EAF4DF]'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Results Container */}
      <section className="section-container relative z-10 py-10 sm:py-14 space-y-8">
        {activeQuery.length < 2 ? (
          <div className="space-y-8 max-w-5xl mx-auto">
            <div className="text-center space-y-2">
              <h2 className="font-display font-bold text-2xl text-[#122414]">
                Quick Access Export Directory
              </h2>
              <p className="text-sm text-[#4B614D]">
                Enter at least 2 characters above, or jump directly into verified certificates and export tools.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {CERT_PDF_SHORTCUTS.map((cert) => (
                <a
                  key={cert.id}
                  href={cert.file_path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-5 rounded-2xl bg-white border border-[#D4E4C5] hover:border-[#4FA82A] shadow-sm hover:shadow-md transition flex items-start justify-between gap-4 group"
                >
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#1E6B2B] bg-[#EAF4DF] px-2.5 py-0.5 rounded-full">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{cert.certificate_no}</span>
                    </div>
                    <h3 className="font-display font-bold text-base text-[#122414] group-hover:text-[#1E6B2B]">
                      {cert.title}
                    </h3>
                    <p className="text-xs text-[#4B614D]">{cert.description}</p>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E6B2B] pt-1">
                      <FileText className="w-3.5 h-3.5" />
                      Click to open certificate PDF
                    </span>
                  </div>
                  <ExternalLink className="w-4 h-4 text-[#4FA82A] shrink-0 mt-1" />
                </a>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {SITE_PAGES_AND_TOOLS.slice(0, 9).map((page) => (
                <Link
                  key={page.id}
                  to={page.path}
                  className="p-4 rounded-2xl bg-white border border-[#D4E4C5] hover:border-[#4FA82A] transition flex flex-col justify-between gap-2 group"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#E8A300]">
                      {page.group}
                    </span>
                    <h3 className="font-display font-bold text-sm text-[#122414] group-hover:text-[#1E6B2B] mt-0.5">
                      {page.title}
                    </h3>
                    <p className="text-xs text-[#4B614D] mt-1 line-clamp-2">{page.description}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1E6B2B]">
                    Open <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Result Summary + Filter Tabs */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#D4E4C5]">
              <div>
                <h2 className="font-display font-bold text-xl sm:text-2xl text-[#122414]">
                  Search results for &ldquo;<span className="text-[#1E6B2B]">{activeQuery}</span>&rdquo;
                </h2>
                <p className="text-xs sm:text-sm text-[#4B614D] mt-0.5">
                  Found {totalCount} matching {totalCount === 1 ? 'record' : 'records'} across commodities, certificates, HS codes, and site tools.
                </p>
              </div>
              {loading && (
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#1E6B2B] bg-[#EAF4DF] px-3 py-1.5 rounded-full">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Syncing live database...
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const count = tab.id === 'all' ? totalCount : results[tab.id]?.length || 0;
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`shrink-0 px-3.5 py-2 rounded-full text-xs font-bold transition flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-[#1E6B2B] text-white shadow-sm'
                        : 'bg-white text-[#4B614D] border border-[#D4E4C5] hover:border-[#4FA82A] hover:text-[#1E6B2B]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                        isSelected ? 'bg-white/20 text-white' : 'bg-[#EAF4DF] text-[#1E6B2B]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Empty Search Result State */}
            {totalCount === 0 && !loading && (
              <div className="bg-white border border-[#D4E4C5] rounded-3xl p-10 text-center max-w-2xl mx-auto space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-[#EAF4DF] text-[#1E6B2B] mx-auto flex items-center justify-center">
                  <SearchIcon className="w-7 h-7" />
                </div>
                <h3 className="font-display font-bold text-xl text-[#122414]">
                  No results found for &ldquo;{activeQuery}&rdquo;
                </h3>
                <p className="text-sm text-[#4B614D]">
                  Try another commodity name, HS code prefix (like 0405, 1202, 0909), or certificate ID (ACPFA9664H, 10726997001350).
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <Link
                    to="/products"
                    className="px-5 py-2.5 rounded-full bg-[#1E6B2B] text-white text-xs font-bold hover:bg-[#195424] transition"
                  >
                    View All Products
                  </Link>
                  <Link
                    to="/rfq"
                    className="px-5 py-2.5 rounded-full bg-[#F4F8EC] border border-[#D4E4C5] text-[#122414] text-xs font-bold hover:border-[#4FA82A] transition"
                  >
                    Request Custom Quote
                  </Link>
                </div>
              </div>
            )}

            {/* 1. Products Section */}
            {showSection('products') && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-lg text-[#122414] flex items-center gap-2">
                    <Package className="w-5 h-5 text-[#1E6B2B]" />
                    <span>Export Commodities ({results.products.length})</span>
                  </h3>
                  <Link to="/products" className="text-xs font-bold text-[#1E6B2B] hover:underline flex items-center gap-1">
                    Full Catalog <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {results.products.map((product) => (
                    <CommodityCard key={product.slug || product.id} product={product} />
                  ))}
                </div>
              </div>
            )}

            {/* 2. Certificates Section */}
            {showSection('certifications') && (
              <div className="space-y-4">
                <h3 className="font-display font-bold text-lg text-[#122414] flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#E8A300]" />
                  <span>Official Licenses &amp; Certificates ({results.certifications.length})</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {results.certifications.map((cert, idx) => (
                    <div
                      key={cert.certificate_no || cert.slug || idx}
                      className="p-5 rounded-2xl bg-white border border-[#D4E4C5] shadow-2xs flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#EAF4DF] text-[#1E6B2B]">
                            {cert.certificate_no || 'Verified'}
                          </span>
                          <span className="text-[11px] font-bold uppercase text-[#4FA82A]">
                            {cert.status || 'Active'}
                          </span>
                        </div>
                        <h4 className="font-display font-bold text-base text-[#122414]">
                          {cert.title}
                        </h4>
                        {cert.issuing_body && (
                          <p className="text-xs font-semibold text-[#1E6B2B]">{cert.issuing_body}</p>
                        )}
                        {cert.description && (
                          <p className="text-xs text-[#4B614D]">{cert.description}</p>
                        )}
                      </div>

                      <div>
                        {cert.file_path ? (
                          <a
                            href={cert.file_path}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E6B2B] hover:underline"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>Click to open certificate</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        ) : (
                          <Link
                            to="/quality/certifications"
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E6B2B] hover:underline"
                          >
                            <span>View Certification Dossier</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3. HS Codes Section */}
            {showSection('hsCodes') && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-lg text-[#122414] flex items-center gap-2">
                    <Hash className="w-5 h-5 text-[#1E6B2B]" />
                    <span>ITC-HS Export Tariff Codes ({results.hsCodes.length})</span>
                  </h3>
                  <Link
                    to="/tools/hs-code-finder"
                    className="text-xs font-bold text-[#1E6B2B] hover:underline flex items-center gap-1"
                  >
                    Open HS Finder <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <div className="bg-white border border-[#D4E4C5] rounded-2xl overflow-hidden shadow-2xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="bg-[#F4F8EC] text-[#143A1C] border-b border-[#D4E4C5]">
                        <tr>
                          <th className="px-4 py-3 font-bold">HS Code</th>
                          <th className="px-4 py-3 font-bold">Commodity</th>
                          <th className="px-4 py-3 font-bold">Category</th>
                          <th className="px-4 py-3 font-bold">GST / Incentive</th>
                          <th className="px-4 py-3 font-bold text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#D4E4C5]/60">
                        {results.hsCodes.map((row) => (
                          <tr key={row.id || row.hs_code} className="hover:bg-[#FAFBF6]">
                            <td className="px-4 py-3 font-mono font-bold text-[#1E6B2B]">
                              {row.hs_code}
                            </td>
                            <td className="px-4 py-3 font-semibold text-[#122414]">
                              {row.product_name}
                            </td>
                            <td className="px-4 py-3 text-[#4B614D]">{row.category || '—'}</td>
                            <td className="px-4 py-3 text-[#4B614D]">
                              {row.gst_export_incentive || '—'}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <Link
                                to="/rfq"
                                className="inline-flex items-center gap-1 text-xs font-bold text-[#1E6B2B] hover:underline"
                              >
                                Quote <ArrowRight className="w-3 h-3" />
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 4. Pages & Tools Section */}
            {showSection('pages') && (
              <div className="space-y-4">
                <h3 className="font-display font-bold text-lg text-[#122414] flex items-center gap-2">
                  <Compass className="w-5 h-5 text-[#4FA82A]" />
                  <span>Pages &amp; Export Tools ({results.pages.length})</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {results.pages.map((page) => (
                    <Link
                      key={page.id}
                      to={page.path}
                      className="p-4 rounded-2xl bg-white border border-[#D4E4C5] hover:border-[#4FA82A] transition flex flex-col justify-between gap-2 group"
                    >
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#E8A300]">
                          {page.group}
                        </span>
                        <h4 className="font-display font-bold text-sm text-[#122414] group-hover:text-[#1E6B2B] mt-0.5">
                          {page.title}
                        </h4>
                        <p className="text-xs text-[#4B614D] mt-1">{page.description}</p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1E6B2B]">
                        Visit Page <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* 5. Gallery Section */}
            {showSection('gallery') && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-lg text-[#122414] flex items-center gap-2">
                    <ImageIcon className="w-5 h-5 text-[#4FA82A]" />
                    <span>Infrastructure &amp; Visual Gallery ({results.gallery.length})</span>
                  </h3>
                  <Link to="/gallery" className="text-xs font-bold text-[#1E6B2B] hover:underline flex items-center gap-1">
                    View Gallery <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {results.gallery.map((item, idx) => (
                    <Link
                      key={item.id || idx}
                      to="/gallery"
                      className="rounded-2xl overflow-hidden bg-white border border-[#D4E4C5] hover:border-[#4FA82A] transition group"
                    >
                      {item.image && (
                        <div className="h-40 overflow-hidden bg-[#F4F8EC]">
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                          />
                        </div>
                      )}
                      <div className="p-4">
                        <span className="text-[10px] font-bold uppercase text-[#4FA82A]">
                          {item.category}
                        </span>
                        <h4 className="font-display font-bold text-sm text-[#122414] mt-0.5">
                          {item.title}
                        </h4>
                        <p className="text-xs text-[#4B614D] mt-1 line-clamp-2">
                          {item.description || item.desc || item.location}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* 6. FAQs Section */}
            {showSection('faqs') && (
              <div className="space-y-4">
                <h3 className="font-display font-bold text-lg text-[#122414] flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-[#1E6B2B]" />
                  <span>Frequently Asked Questions ({results.faqs.length})</span>
                </h3>
                <div className="space-y-3">
                  {results.faqs.map((faq, idx) => (
                    <div
                      key={faq.id || idx}
                      className="p-4 sm:p-5 rounded-2xl bg-white border border-[#D4E4C5] space-y-1.5"
                    >
                      <h4 className="font-display font-bold text-sm sm:text-base text-[#122414]">
                        {faq.question || faq.q}
                      </h4>
                      <p className="text-xs sm:text-sm text-[#4B614D] leading-relaxed">
                        {faq.answer || faq.a}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 7. Articles Section */}
            {showSection('blogs') && (
              <div className="space-y-4">
                <h3 className="font-display font-bold text-lg text-[#122414] flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-[#1E6B2B]" />
                  <span>Trade Insights &amp; Articles ({results.blogs.length})</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {results.blogs.map((blog) => (
                    <Link
                      key={blog.slug || blog.id}
                      to={`/blogs/${blog.slug}`}
                      className="p-5 rounded-2xl bg-white border border-[#D4E4C5] hover:border-[#4FA82A] transition space-y-1.5"
                    >
                      {blog.category_name && (
                        <span className="text-[10px] font-bold uppercase text-[#E8A300]">
                          {blog.category_name}
                        </span>
                      )}
                      <h4 className="font-display font-bold text-base text-[#122414]">
                        {blog.title}
                      </h4>
                      {blog.excerpt && (
                        <p className="text-xs text-[#4B614D] line-clamp-2">{blog.excerpt}</p>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
