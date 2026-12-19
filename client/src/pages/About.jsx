import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2, ChevronRight, ShieldCheck, Users, Award,
  MapPin, CheckCircle2, ArrowRight, Ship, Globe2,
  FileText, Anchor, Layers, Scale, Truck, Phone, Mail,
  ExternalLink, Search, Sparkles, Check, MessageCircle, Clock,
  BadgeCheck, Compass, Warehouse, FlaskConical, Download,
  CheckCircle, ArrowUpRight, ShieldAlert, Cpu, Share2, Leaf
} from 'lucide-react';
import { companyService } from '../services/api';
import { useSettings } from '../context/SettingsContext';
import {
  AboutHeroDecorations,
  AboutTeamDecorations,
  AboutExpertiseDecorations,
  RealProductSectionFlanks
} from '../components/ProductBackgroundDecorations';

// Verified Executive Leadership (Managing Partners)
const VERIFIED_TEAM = [
  {
    id: 1,
    name: 'J.P. Vora',
    position: 'Managing Partner',
    bio: '10+ years of agricultural commodities procurement, export development, and global trade across Asia, Middle East, and Europe.',
    initials: 'JV',
    email: 'agrodairyexportllp@gmail.com',
    phone: '+91 90233 63680',
    roleCategory: 'Global Trade & Desk',
    experience: '10+ Years Experience',
    specialty: 'International Trade Contracts & Maritime Incoterms'
  },
  {
    id: 2,
    name: 'Kalpesh Thummar',
    position: 'Managing Partner',
    bio: 'Oversees strategic agricultural sourcing, international supply chain operations, processing facility quality control, optical Sortex grading, and port dispatch management.',
    initials: 'KT',
    email: 'info@agrodairyexportllp.com',
    phone: '+91 76984 76178',
    roleCategory: 'Supply Chain & Operations',
    experience: '10+ Years Experience',
    specialty: 'Buhler Sortex Processing & Port Dispatch'
  }
];

// 4-Stage Export Execution Pipeline
const EXPORT_PIPELINE = [
  {
    step: '01',
    phase: 'Origination & Mandi Selection',
    timeline: 'Days 1 – 3',
    icon: Search,
    headline: 'Farmgate APMC Mandi Sourcing',
    points: [
      'Pre-purchase core moisture and count calibration at APMC auction yards.',
      'Batch traceability registration mapping farmer cluster to final container ID.',
      'Rejection of lots exceeding 8% moisture or showing fungal presence.'
    ],
    tag: 'APEDA Origin Traceable'
  },
  {
    step: '02',
    phase: 'Sortex Optical Grading & QC',
    timeline: 'Days 4 – 6',
    icon: FlaskConical,
    headline: 'Precision Buhler Sorting & Lab COA',
    points: [
      'Multi-pass optical color sorting and high-speed gravity separation.',
      'Independent accredited HPLC lab analysis for EU aflatoxin limits (<4 ppb).',
      'Microbiological screening, purity certification, and grading stamp.'
    ],
    tag: '99.9% Sortex Purity'
  },
  {
    step: '03',
    phase: 'Packaging & Fumigation',
    timeline: 'Days 7 – 8',
    icon: Warehouse,
    headline: 'Tamper-Evident Multiwall Packing',
    points: [
      'Food-grade 25 kg/50 kg PP bags, Jute bags, or 25 kg vacuum preservation.',
      'Custom buyer mark stenciling, batch codes, barcodes, and manufacture dates.',
      'Government authorized Methyl Bromide fumigation under trained supervision.'
    ],
    tag: 'Custom Buyer Stenciling'
  },
  {
    step: '04',
    phase: 'Port Transit & Vessel Staging',
    timeline: 'Days 9 – 11',
    icon: Ship,
    headline: 'All India Port Customs Gate-In',
    points: [
      'Direct highway & rail corridor transit to major All India port terminals.',
      'Customs inspection, container bolt sealing, and clean on-board Bill of Lading.',
      'Complete digitized export documentation dispatch via courier and EDI portal.'
    ],
    tag: 'Port Customs Bolt-Sealed'
  }
];

export default function About() {
  const { settings } = useSettings();
  const [team, setTeam] = useState(VERIFIED_TEAM);
  const [activeTab, setActiveTab] = useState('sourcing');
  const [activeTransitPort, setActiveTransitPort] = useState(0);

  useEffect(() => {
    companyService.getTeam()
      .then(res => {
        if (res.success && Array.isArray(res.data) && res.data.length > 0) {
          const filtered = [];
          const seen = new Set();
          for (const item of res.data) {
            const lower = (item.name || '').toLowerCase();
            const isVora = lower.includes('vora');
            const isKalpesh = lower.includes('kalpesh');
            if (isVora || isKalpesh) {
              const key = isVora ? 'vora' : 'kalpesh';
              if (!seen.has(key)) {
                seen.add(key);
                const fallback = VERIFIED_TEAM.find(t => t.name.toLowerCase().includes(key)) || {};
                const nameParts = (item.name || '').replace(/\./g, ' ').trim().split(/\s+/).filter(Boolean);
                const computedInitials =
                  nameParts.length >= 2
                    ? `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`.toUpperCase()
                    : (item.name || 'AD').slice(0, 2).toUpperCase();
                filtered.push({
                  ...fallback,
                  ...item,
                  position: 'Managing Partner',
                  initials: fallback.initials || computedInitials,
                  bio: (item.bio || fallback.bio || '').replace(/\b\d+\+\s*years\b/gi, '10+ years'),
                  roleCategory: 'Managing Partner',
                  experience: '10+ Years Experience',
                  specialty: fallback.specialty || 'International Trade & Sourcing',
                  phone: item.phone || fallback.phone || '+91 90233 63680'
                });
              }
            }
          }
          setTeam(filtered.length > 0 ? filtered : VERIFIED_TEAM);
        }
      })
      .catch(e => console.warn('Using verified team fallback:', e));
  }, []);

  return (
    <div className="relative bg-[#FAFBF6] text-[#122414] min-h-screen selection:bg-[#1E6B2B]/15 selection:text-[#122414] font-sans">
      {/* Real commodity photographic background flanks */}
      <RealProductSectionFlanks leftType="turmeric-fingers" rightType="cumin-seeds" opacity="opacity-20 lg:opacity-25" />

      {/* =========================================================================
          1. ENTERPRISE HERO SECTION: Clean & Minimal Trade Showcase (Home Standard)
          ========================================================================= */}
      <section className="relative overflow-hidden bg-[#F4F8EC] text-[#122414] pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-14 lg:pb-16 border-b border-[#D4E4C5]">
        {/* Rich Background Elements: Trade Grid, Grains Watermark, Peanuts, Compass & Ambient Halos */}
        <AboutHeroDecorations />
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#EAF4DF]/60 rounded-full blur-3xl pointer-events-none" aria-hidden="true" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#E8A300]/10 rounded-full blur-3xl pointer-events-none" aria-hidden="true" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

          {/* Breadcrumb Navigation */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-semibold text-[#4B614D] mb-5 font-mono">
            <Link to="/" className="hover:text-brand-primary transition-colors flex items-center gap-1">
              <span>Home</span>
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-brand-primary/60" />
            <span className="text-brand-primary font-bold">About Agro Dairy Export LLP</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">

            {/* Left Column: Authoritative Corporate Overview */}
            <div className="lg:col-span-7 space-y-6">

              {/* Institutional Registration Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EAF4DF] border border-[#BED9A7] text-brand-primary text-xs font-ui font-bold shadow-xs">
                <Leaf className="w-3.5 h-3.5 text-brand-primary shrink-0" />
                <span>Govt. of India Recognized Merchant Exporter</span>
              </div>

              {/* Main Headline */}
              <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-[3.25rem] leading-[1.12] tracking-tight text-[#122414]">
                Connecting India’s Finest Agricultural Commodities to{' '}
                <span className="text-brand-primary">
                  Global Trade Corridors
                </span>
              </h1>

              {/* Mission Narrative */}
              <p className="text-base sm:text-lg text-[#4B614D] leading-relaxed font-normal max-w-2xl font-sans">
                Headquartered in Surat with direct procurement desks across Gujarat and Saurashtra farming belts,
                <strong className="text-[#122414] font-semibold"> {settings?.company_name || 'Agro Dairy Export LLP'}</strong> delivers international commodity buyers calibrated Bold Peanuts, Whole Spices, Pulses, Grains, and pure Indian Dairy Ghee backed by rigorous optical Sortex grading and accredited laboratory analysis.
              </p>

              {/* Action Buttons & Fast RFQ Desk */}
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to="/rfq"
                  className="px-7 py-3.5 rounded-full bg-brand-primary hover:bg-brand-primary-dark text-white font-ui font-bold text-sm shadow-md shadow-brand-primary/25 hover:shadow-lg transition-all flex items-center gap-2 group"
                >
                  <span>Request Proforma Quotation</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>

                <Link
                  to="/products"
                  className="px-7 py-3.5 rounded-full bg-white hover:bg-[#EAF4DF] text-[#122414] font-ui font-bold text-sm border-2 border-[#122414] transition-all shadow-sm flex items-center gap-2"
                >
                  <span>View Export Commodities</span>
                  <ArrowUpRight className="w-4 h-4 text-brand-primary" />
                </Link>

                <a
                  href={`https://wa.me/${(settings?.contact_whatsapp || '919023363680').replace(/[^0-9]/g, '')}?text=Hello%20${encodeURIComponent(settings?.company_name || 'Agro Dairy Export LLP')},%20we%20are%20interested%20in%20importing%20agricultural%20commodities.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-3.5 rounded-full bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-300 font-ui font-bold text-sm transition-all flex items-center gap-2 shadow-sm"
                >
                  <MessageCircle className="w-4 h-4 text-[#25D366] fill-current" />
                  <span className="hidden sm:inline">WhatsApp Trade Desk</span>
                </a>
              </div>

              {/* Verified Institutional Strip */}
              <div className="pt-6 sm:pt-8 mt-6 sm:mt-8 border-t border-[#D4E4C5] grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <a
                  href="/certificates/dgft-iec-ACPFA9664H.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 group hover:opacity-90 transition-opacity"
                  title="Click to open DGFT IEC Certificate (PDF)"
                >
                  <div className="w-9 h-9 rounded-full bg-[#EAF4DF] text-brand-primary flex items-center justify-center shrink-0 border border-[#BED9A7] group-hover:bg-brand-primary group-hover:text-white transition-colors">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-ui font-bold text-xs text-[#122414] leading-tight group-hover:text-brand-primary transition-colors flex items-center gap-1">
                      <span>DGFT License</span>
                      <ExternalLink className="w-3 h-3 text-brand-primary" />
                    </div>
                    <div className="text-[11px] font-mono text-[#4B614D]">IEC: {settings?.company_iec || settings?.iec_code || 'ACPFA9664H'}</div>
                  </div>
                </a>
                <a
                  href="/certificates/fssai-central-license-10726997001350.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 group hover:opacity-90 transition-opacity"
                  title="Click to open FSSAI Central License (PDF)"
                >
                  <div className="w-9 h-9 rounded-full bg-[#EAF4DF] text-brand-primary flex items-center justify-center shrink-0 border border-[#BED9A7] group-hover:bg-brand-primary group-hover:text-white transition-colors">
                    <Award className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-ui font-bold text-xs text-[#122414] leading-tight group-hover:text-brand-primary transition-colors flex items-center gap-1">
                      <span>Food Authority</span>
                      <ExternalLink className="w-3 h-3 text-brand-primary" />
                    </div>
                    <div className="text-[11px] font-mono text-[#4B614D]">FSSAI: {settings?.company_fssai || settings?.fssai_licence || '10726997001350'}</div>
                  </div>
                </a>
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-[#EAF4DF] text-brand-primary flex items-center justify-center shrink-0 border border-[#BED9A7]">
                    <Globe2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-ui font-bold text-xs text-[#122414] leading-tight">Export Authority</div>
                    <div className="text-[11px] text-[#4B614D]">APEDA Registered</div>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-[#EAF4DF] text-brand-primary flex items-center justify-center shrink-0 border border-[#BED9A7]">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-ui font-bold text-xs text-[#122414] leading-tight">Quality Standard</div>
                    <div className="text-[11px] text-[#4B614D]">ISO 22000 &amp; HACCP</div>
                  </div>
                </div>
              </div>

            </div>

            {/* Right Column: Hero High-Definition Visual Canvas (Clean & Minimal) */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-lg lg:max-w-none">

                {/* Subtle Ambient Glow */}
                <div className="absolute -inset-4 bg-gradient-to-tr from-[#1E6B2B]/15 via-[#E8A300]/10 to-[#EAF4DF] rounded-3xl blur-xl opacity-70 pointer-events-none" />

                {/* Primary Card Frame - Clean Minimal White Container */}
                <div className="relative rounded-3xl overflow-hidden bg-white border border-[#D4E4C5] shadow-lg">
                  <div className="relative h-72 sm:h-80 w-full overflow-hidden bg-slate-100">
                    <img
                      src="/images/about-commodities.jpg"
                      alt="Agro Dairy Export Indian Agricultural Commodities"
                      className="w-full h-full object-cover object-center transform hover:scale-105 transition-transform duration-700"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = '/images/hero-commodities.jpg';
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                    <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 backdrop-blur-md border border-[#D4E4C5] text-[#122414] text-xs font-bold font-mono shadow-xs">
                      <Anchor className="w-3.5 h-3.5 text-brand-primary" />
                      <span>ALL INDIA PORTS</span>
                    </div>
                    <div className="absolute top-4 right-4 inline-flex items-center px-2.5 py-1 rounded-full bg-[#122414]/85 backdrop-blur-md text-[#9AE66E] text-[11px] font-bold font-mono">
                      FOB · CFR · CIF
                    </div>
                  </div>

                  {/* Overlaid Operational Status Bar */}
                  <div className="p-6 bg-white space-y-3">
                    <h3 className="text-base sm:text-lg font-extrabold text-[#122414] leading-snug font-display">
                      Export Operations Command &amp; Container Logistics Desk
                    </h3>
                    <p className="text-xs text-[#4B614D] leading-relaxed font-sans">
                      Daily direct feeder vessel movements to Jebel Ali (3–5 days) and international mother vessel connectivity to Europe, Southeast Asia, and Africa.
                    </p>

                    <div className="pt-3 border-t border-[#D4E4C5] flex items-center justify-between text-xs text-[#4B614D]">
                      <div className="flex items-center gap-1.5 font-medium">
                        <CheckCircle className="w-4 h-4 text-brand-primary" />
                        <span>Pre-Shipment COA Testing</span>
                      </div>
                      <div className="flex items-center gap-1.5 font-medium">
                        <CheckCircle className="w-4 h-4 text-amber-600" />
                        <span>Buhler Sortex Clean</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Floating Metric Callout Pill */}
                <a
                  href="/certificates/dgft-iec-ACPFA9664H.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Click to open DGFT IEC Certificate (PDF)"
                  className="absolute -bottom-5 -left-3 sm:-bottom-5 sm:-left-5 bg-white text-[#122414] p-3.5 sm:p-4 rounded-2xl shadow-lg border border-[#D4E4C5] hover:border-brand-primary/60 flex items-center gap-3.5 z-20 transition-all group"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#EAF4DF] text-brand-primary flex items-center justify-center shrink-0 border border-[#BED9A7] group-hover:bg-brand-primary group-hover:text-white transition-colors">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[#4B614D] uppercase tracking-wider flex items-center gap-1 font-ui">
                      <span>IEC Verified Status</span>
                      <ExternalLink className="w-3 h-3 text-brand-primary" />
                    </span>
                    <span className="text-sm font-black text-[#122414] font-mono tracking-tight group-hover:text-brand-primary transition-colors">{settings?.company_iec || settings?.iec_code || 'ACPFA9664H'} (DGFT)</span>
                  </div>
                </a>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* =========================================================================
          3. OPERATIONAL SCALE & INFRASTRUCTURE (Clean High-Throughput Bento)
          ========================================================================= */}
      <section className="py-20 lg:py-28 bg-[#F4F8EC] border-b border-[#D4E4C5] relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EAF4DF] border border-[#BED9A7] text-brand-primary text-xs font-ui font-bold mb-3 shadow-xs">
              <Scale className="w-3.5 h-3.5" />
              <span>VERIFIED INFRASTRUCTURE &amp; THROUGHPUT</span>
            </div>
            <h2 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-[#122414] tracking-tight">
              Operational Scale Engineered for Global Export Volume
            </h2>
            <p className="text-base text-[#4B614D] mt-3 leading-relaxed font-sans">
              Consolidated procurement, processing, and multi-modal logistics capacity servicing large industrial importers and packaging distributors worldwide.
            </p>
          </div>

          {/* 3 Clean KPI Bento Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            <div className="bg-white rounded-3xl p-7 border border-[#D4E4C5] hover:border-brand-primary/50 shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group">
              <div className="w-12 h-12 rounded-2xl bg-[#EAF4DF] text-brand-primary flex items-center justify-center mb-5 border border-[#BED9A7]">
                <Warehouse className="w-6 h-6" />
              </div>
              <div className="text-3xl sm:text-4xl font-black text-[#122414] font-mono tracking-tight">
                500<span className="text-[#E8A300]">+</span> MT
              </div>
              <div className="text-sm font-bold text-slate-900 mt-1">Bold Peanuts &amp; Groundnuts</div>
              <p className="text-xs text-[#4B614D] mt-2 leading-relaxed font-sans">
                Calibrated bold and java groundnut kernels annually Sortex-graded and exported.
              </p>
              <div className="mt-4 pt-3 border-t border-[#D4E4C5] text-[11px] font-mono text-brand-primary font-bold">
                EU &amp; GCC Spec Compliant
              </div>
            </div>

            <div className="bg-white rounded-3xl p-7 border border-[#D4E4C5] hover:border-brand-primary/50 shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group">
              <div className="w-12 h-12 rounded-2xl bg-[#EAF4DF] text-brand-primary flex items-center justify-center mb-5 border border-[#BED9A7]">
                <Scale className="w-6 h-6" />
              </div>
              <div className="text-3xl sm:text-4xl font-black text-[#122414] font-mono tracking-tight">
                1,000<span className="text-[#E8A300]">+</span> MT
              </div>
              <div className="text-sm font-bold text-slate-900 mt-1">Grains &amp; Millets Capacity</div>
              <p className="text-xs text-[#4B614D] mt-2 leading-relaxed font-sans">
                Green Pearl Millet (Bajra), Sorghum (White Jowar), and Yellow Maize processed across Saurashtra centers.
              </p>
              <div className="mt-4 pt-3 border-t border-[#D4E4C5] text-[11px] font-mono text-brand-primary font-bold">
                Bulk &amp; Containerized Cargo
              </div>
            </div>

            <div className="bg-white rounded-3xl p-7 border border-[#D4E4C5] hover:border-brand-primary/50 shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group">
              <div className="w-12 h-12 rounded-2xl bg-[#EAF4DF] text-brand-primary flex items-center justify-center mb-5 border border-[#BED9A7]">
                <FlaskConical className="w-6 h-6" />
              </div>
              <div className="text-3xl sm:text-4xl font-black text-[#122414] font-mono tracking-tight">
                500<span className="text-[#E8A300]">+</span> MT
              </div>
              <div className="text-sm font-bold text-slate-900 mt-1">Pulses &amp; Chickpeas</div>
              <p className="text-xs text-[#4B614D] mt-2 leading-relaxed font-sans">
                Green Moong Beans, Moong Mogar split mung, Desi Chickpeas, and large caliber Kabuli Garbanzo.
              </p>
              <div className="mt-4 pt-3 border-t border-[#D4E4C5] text-[11px] font-mono text-brand-primary font-bold">
                Optical Sortex Clean 99%
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* =========================================================================
          4. EXECUTIVE LEADERSHIP & TRADE DESK (Corporate Profiles)
          ========================================================================= */}
      <section className="py-20 lg:py-28 bg-[#FFFFFF] border-b border-[#D4E4C5] relative overflow-hidden">
        <AboutTeamDecorations />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EAF4DF] border border-[#BED9A7] text-brand-primary text-xs font-ui font-bold mb-3 shadow-xs">
                <Users className="w-3.5 h-3.5" />
                <span>EXECUTIVE MANAGEMENT</span>
              </div>
              <h2 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-[#122414] tracking-tight">
                Experienced Leadership. Trusted Trade Partnerships.
              </h2>
            </div>
            <p className="text-sm text-[#4B614D] max-w-md leading-relaxed font-sans">
              Combining decades of agricultural mandi origination, optical Sortex engineering, ocean container logistics, and institutional regulatory compliance.
            </p>
          </div>

          {/* Clean, Balanced Executive Leadership Cards */}
          <div className={`grid gap-6 ${team.length === 1
            ? 'grid-cols-1 max-w-2xl mx-auto'
            : team.length === 2
              ? 'grid-cols-1 lg:grid-cols-2 gap-8'
              : team.length === 3
                ? 'grid-cols-1 md:grid-cols-3'
                : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'
            }`}>
            {team.map((member) => (
              <div
                key={member.id}
                className="bg-[#FAFBF6] rounded-3xl p-7 sm:p-8 border border-[#D4E4C5] hover:border-brand-primary/50 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  {/* Top Header: Avatar, Identity & Badges */}
                  <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#0D2812] to-[#1E6B2B] text-white flex items-center justify-center font-black text-xl shadow-sm group-hover:scale-105 transition-transform duration-200 shrink-0">
                        <span>{member.initials || member.name.charAt(0)}</span>
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-xl text-[#122414] group-hover:text-brand-primary transition-colors leading-snug">
                          {member.name}
                        </h3>
                        <p className="text-xs sm:text-sm text-brand-primary font-bold mt-0.5 leading-snug font-sans">
                          {member.position}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-mono font-semibold px-3 py-1 rounded-full bg-white text-[#122414] border border-[#D4E4C5] flex items-center gap-1.5 shadow-2xs">
                        <Clock className="w-3.5 h-3.5 text-[#E8A300]" />
                        <span>{member.experience || '10+ Years Experience'}</span>
                      </span>
                      <span className="text-[10px] font-bold font-mono uppercase px-2.5 py-1 rounded-full bg-[#EAF4DF] text-[#165320] border border-[#BED9A7]">
                        Executive
                      </span>
                    </div>
                  </div >

                  {/* Verified Biography */}
                  < p className="text-sm text-[#4B614D] leading-relaxed font-sans" >
                    {member.bio}
                  </p >
                </div >

                {/* Footer Official Communication */}
                < div className="pt-5 mt-6 border-t border-[#D4E4C5] flex flex-col sm:flex-row sm:items-center justify-between gap-3" >
                  {
                    member.email && (
                      <a
                        href={`mailto:${member.email}`}
                        className="flex items-center gap-2 text-xs text-[#4B614D] hover:text-brand-primary transition-colors font-mono"
                      >
                        <Mail className="w-3.5 h-3.5 text-brand-primary shrink-0" />
                        <span className="break-all">{member.email}</span>
                      </a>
                    )
                  }
                  {
                    member.phone && (
                      <a
                        href={`tel:${member.phone.replace(/[^0-9+]/g, '')}`}
                        className="flex items-center gap-2 text-xs text-[#122414] hover:text-brand-primary transition-colors font-mono font-bold shrink-0"
                      >
                        <Phone className="w-3.5 h-3.5 text-[#E8A300] shrink-0" />
                        <span>{member.phone}</span>
                      </a>
                    )
                  }
                </div >

              </div >
            ))
            }
          </div >

        </div >
      </section >

      {/* =========================================================================
          5. PROVEN 4-STAGE EXPORT QUALITY WORKFLOW
          ========================================================================= */}
      < section className="py-20 lg:py-28 bg-[#F4F8EC] border-b border-[#D4E4C5] relative overflow-hidden" >
        <AboutExpertiseDecorations />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EAF4DF] border border-[#BED9A7] text-brand-primary text-xs font-ui font-bold mb-3 shadow-xs">
              <FlaskConical className="w-3.5 h-3.5" />
              <span>SYSTEMATIC COMMODITY EXECUTION</span>
            </div>
            <h2 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-[#122414] tracking-tight">
              Our 4-Stage Quality &amp; Maritime Export Protocol
            </h2>
            <p className="text-base text-[#4B614D] mt-3 leading-relaxed font-sans">
              Every agricultural shipment adheres to standardized standard operating procedures from farmgate procurement through ocean vessel stowing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {EXPORT_PIPELINE.map((stage) => {
              const IconComponent = stage.icon;
              return (
                <div
                  key={stage.step}
                  className="bg-white rounded-3xl p-7 border border-[#D4E4C5] hover:border-brand-primary/40 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between group"
                >
                  <div>
                    {/* Step Number & Timeline */}
                    <div className="flex items-center justify-between mb-5">
                      <span className="w-10 h-10 rounded-2xl bg-[#0D2812] text-white flex items-center justify-center font-mono font-black text-sm shadow-sm">
                        {stage.step}
                      </span>
                      <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-[#EAF4DF] text-[#165320] border border-[#BED9A7]">
                        {stage.timeline}
                      </span>
                    </div>

                    <div className="text-[11px] font-mono uppercase tracking-wider text-brand-primary font-bold mb-1">
                      {stage.phase}
                    </div>
                    <h3 className="font-display font-bold text-base text-[#122414] mb-3 leading-snug">
                      {stage.headline}
                    </h3>

                    {/* Stage Bullet Points */}
                    <ul className="space-y-2 text-xs text-[#4B614D] leading-relaxed mb-4 font-sans">
                      {stage.points.map((pt, pIdx) => (
                        <li key={pIdx} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-brand-primary shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-[#D4E4C5] flex items-center justify-between text-[11px] font-mono text-[#165320]">
                    <span>Verification</span>
                    <span className="font-bold">{stage.tag}</span>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* =========================================================================
          8. CORPORATE RFQ CALL TO ACTION (Executive Direct Desk)
          ========================================================================= */}
      <section className="py-16 sm:py-20 bg-gradient-to-br from-[#0D2812] via-[#103216] to-[#081C0B] text-white relative overflow-hidden shadow-2xl border-t border-[#1E6B2B]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

          <div className="rounded-3xl bg-white/5 border border-white/15 p-8 sm:p-12 lg:p-16 backdrop-blur-xl relative overflow-hidden">

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">

              <div className="lg:col-span-8 space-y-5">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-mono font-bold text-[#E8A300]">
                  <span>ENTERPRISE COMMODITY EXPORT INQUIRIES</span>
                </div>

                <h2 className="font-display font-black text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight leading-tight">
                  Partner with India’s Premier Agricultural Exporter
                </h2>

                <p className="text-base text-emerald-100/80 max-w-2xl leading-relaxed font-sans">
                  Submit your required specifications, packaging preferences (PP bags, Jute, Vacuum pack), destination port, and delivery schedule. Our commercial trade desk prepares binding proforma quotes within 24 hours.
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-6 text-xs text-white/70 font-sans">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-[#1E6B2B]" />
                    <span>Incoterms: FOB, CIF &amp; CFR</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-[#1E6B2B]" />
                    <span>Mixed Container Consolidation</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-[#1E6B2B]" />
                    <span>Tamper-Proof Proforma PDF</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-4 flex flex-col gap-4">
                <Link
                  to="/rfq"
                  className="w-full py-4 px-8 rounded-2xl bg-brand-gold hover:bg-amber-400 text-[#0D2812] font-ui font-black text-center text-sm shadow-xl transition-all duration-200 active:scale-95"
                >
                  Create Request for Quotation (RFQ)
                </Link>

                <a
                  href="tel:+919023363680"
                  className="w-full py-4 px-8 rounded-2xl bg-white/10 hover:bg-white/20 text-white border border-white/25 font-ui font-bold text-center text-sm transition-all duration-200 flex items-center justify-center gap-2"
                >
                  <Phone className="w-4 h-4 text-[#9AE66E]" />
                  <span>Call J.P. Vora: +91 90233 63680</span>
                </a>

                <a
                  href="mailto:agrodairyexportllp@gmail.com"
                  className="w-full py-3.5 px-6 rounded-2xl bg-[#1E6B2B]/20 hover:bg-[#1E6B2B]/30 text-[#9AE66E] border border-[#1E6B2B]/30 font-mono text-center text-xs transition-all duration-200 truncate"
                >
                  agrodairyexportllp@gmail.com
                </a>
              </div>

            </div>

          </div>

        </div>
      </section >

    </div >
  );
}

