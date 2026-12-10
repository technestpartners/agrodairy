import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';

const REVEAL_SELECTOR =
  '.reveal, .reveal-left, .reveal-right, .reveal-scale, .reveal-clip, .reveal-line';

function getSectionLabel(sec, idx) {
  if (!sec) return 'TOP';
  const id = (sec.id || '').toLowerCase();
  if (id.includes('about')) return 'ABOUT';
  if (id.includes('product')) return 'CATALOG';
  if (id.includes('why')) return 'WHY US';
  if (id.includes('process')) return 'PROCESS';
  if (id.includes('rfq')) return 'RFQ DESK';
  if (id.includes('faq')) return 'FAQ';
  if (idx === 0) return 'INTRO';

  const heading = sec.querySelector('h2, h1');
  if (heading) {
    const words = heading.textContent.trim().replace(/[^a-zA-Z0-9\s]/g, '').split(/\s+/).filter(Boolean);
    if (words.length) return words.slice(0, 2).join(' ').toUpperCase();
  }
  return `PART ${idx + 1}`;
}

/**
 * Creative scroll animation engine:
 * - Drives CSS `--scroll-y` + per-element `--p` (-1..+1) for GPU parallax, zoom-scrub & watermark drift
 * - Renders glowing comet-tip progress bar + live section chapter telemetry pill
 * - Auto-choreographs headings (curtain wipe), split columns (left/right), and grids (3D de-blur spring)
 */
export default function ScrollAnimations() {
  const { pathname, search } = useLocation();
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showGauge, setShowGauge] = useState(false);
  const [activeChapter, setActiveChapter] = useState('INTRO');

  // Scroll-linked parallax, per-element scrub (--p), and live chapter telemetry
  useEffect(() => {
    let rafId = null;

    const updateScrollState = () => {
      rafId = null;
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const vh = window.innerHeight || 800;
      const docHeight = document.documentElement.scrollHeight - vh;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

      document.documentElement.style.setProperty('--scroll-y', scrollTop.toFixed(1));
      setScrollProgress(progress);
      setShowGauge(scrollTop > 220);

      // Update per-element viewport scrub progress (--p: -1 entering bottom -> 0 center -> +1 leaving top)
      document.querySelectorAll('[data-scroll-scrub]').forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > vh + 120) return;
        const centerOffset = rect.top + rect.height * 0.5 - vh * 0.5;
        const normalized = Math.max(-1, Math.min(1, -centerOffset / (vh * 0.65 + rect.height * 0.5)));
        el.style.setProperty('--p', normalized.toFixed(3));
      });

      // Detect active scroll chapter for telemetry pill
      if (progress > 0.94) {
        setActiveChapter('FOOTER');
      } else {
        const sections = Array.from(document.querySelectorAll('main section'));
        let currentLabel = 'INTRO';
        sections.forEach((sec, idx) => {
          const rect = sec.getBoundingClientRect();
          if (rect.top <= vh * 0.42 && rect.bottom > vh * 0.15) {
            currentLabel = getSectionLabel(sec, idx);
          }
        });
        setActiveChapter(currentLabel);
      }
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateScrollState);
      }
    };

    updateScrollState();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [pathname, search]);

  // Choreographed IntersectionObserver + MutationObserver across all routes
  useEffect(() => {
    const hasRevealClass = (el) =>
      el.classList.contains('reveal') ||
      el.classList.contains('reveal-left') ||
      el.classList.contains('reveal-right') ||
      el.classList.contains('reveal-scale') ||
      el.classList.contains('reveal-clip') ||
      el.classList.contains('reveal-line');

    const revealIfVisible = (el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top <= window.innerHeight * 0.96) {
        el.classList.add('visible');
        return true;
      }
      return false;
    };

    const tagAutoRevealTargets = () => {
      const main = document.querySelector('main');
      if (!main) return;

      const sections = Array.from(main.querySelectorAll('section'));
      sections.forEach((sec, idx) => {
        if (idx === 0) return;

        // Curtain-wipe reveal for section headings
        sec.querySelectorAll('h2').forEach((heading) => {
          if (
            !hasRevealClass(heading) &&
            !heading.closest('[class*="opacity-0"]') &&
            !heading.closest('[data-no-reveal]')
          ) {
            heading.classList.add('reveal-clip');
          }
        });

        // Auto-attach cinematic Ken Burns scroll-zoom scrub to large framed showcase images
        sec.querySelectorAll('.overflow-hidden > img').forEach((img) => {
          if (img.closest('[class*="columns-"]') || img.closest('.product-card')) return;
          if (!img.hasAttribute('data-scroll-scrub') && img.getBoundingClientRect().height >= 180) {
            img.setAttribute('data-scroll-scrub', 'zoom');
            img.classList.add('scroll-zoom-scrub');
          }
        });

        const alreadyManaged =
          hasRevealClass(sec) ||
          sec.hasAttribute('data-no-reveal') ||
          sec.querySelector(`[class*="opacity-0"], ${REVEAL_SELECTOR}`);

        if (!alreadyManaged && sec.getBoundingClientRect().height < window.innerHeight * 1.5) {
          sec.classList.add('reveal');
        }
      });

      // Staggered 3D spring reveal for grids & masonry; left/right glide for 2-column splits
      const containers = main.querySelectorAll('.grid, [class*="columns-"]');
      containers.forEach((container) => {
        if (container.closest('[data-no-reveal]')) return;
        const children = Array.from(container.children);
        if (children.length < 2) return;

        const isTwoColSplit =
          children.length === 2 &&
          (container.className.includes('lg:grid-cols-12') ||
            container.className.includes('md:grid-cols-2') ||
            container.className.includes('lg:grid-cols-2'));

        children.forEach((child, index) => {
          if (
            hasRevealClass(child) ||
            child.classList.contains('visible') ||
            child.className.includes('opacity-0')
          ) {
            return;
          }

          if (isTwoColSplit) {
            child.classList.add(index === 0 ? 'reveal-left' : 'reveal-right');
            if (index === 1) child.classList.add('delay-1');
          } else {
            child.classList.add('reveal-scale');
            const delayStep = (index % 6) + 1;
            child.classList.add(`delay-${delayStep}`);
          }
        });
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.01,
        rootMargin: '80px 0px 80px 0px',
      }
    );

    const scanAndObserve = () => {
      tagAutoRevealTargets();
      document.querySelectorAll(REVEAL_SELECTOR).forEach((el) => {
        if (el.classList.contains('visible')) return;
        if (!revealIfVisible(el)) {
          observer.observe(el);
        }
      });
    };

    const initTimer = window.setTimeout(scanAndObserve, 40);

    const mutationObserver = new MutationObserver(() => {
      scanAndObserve();
    });

    const mainEl = document.querySelector('main');
    const footerEl = document.querySelector('footer');
    if (mainEl) {
      mutationObserver.observe(mainEl, { childList: true, subtree: true });
    }
    if (footerEl) {
      mutationObserver.observe(footerEl, { childList: true, subtree: true });
    }

    const onScrollCheck = () => {
      document.querySelectorAll(`${REVEAL_SELECTOR}:not(.visible)`).forEach((el) => {
        if (revealIfVisible(el)) {
          observer.unobserve(el);
        }
      });
    };
    window.addEventListener('scroll', onScrollCheck, { passive: true });

    return () => {
      window.clearTimeout(initTimer);
      observer.disconnect();
      mutationObserver.disconnect();
      window.removeEventListener('scroll', onScrollCheck);
    };
  }, [pathname, search]);

  const percent = Math.round(scrollProgress * 100);
  const ringRadius = 16;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - scrollProgress);

  return (
    <>
      {/* Top Glowing Scroll Progress Bar with Comet Tip */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[3px] z-[90] pointer-events-none bg-transparent"
      >
        <div
          className="relative h-full origin-left bg-gradient-to-r from-[#00A79D] via-[#10B981] to-[#F5B800] transition-transform duration-100 ease-out"
          style={{ width: `${scrollProgress * 100}%` }}
        >
          {scrollProgress > 0.01 && (
            <span className="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#F5B800] shadow-[0_0_12px_rgba(245,184,0,0.95)]" />
          )}
        </div>
      </div>

      {/* Creative Floating Circular Scroll & Chapter Telemetry Pill */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label={`Scroll progress ${percent}%, ${activeChapter}, click to return to top`}
        className={`fixed bottom-6 left-6 z-40 group flex items-center gap-2.5 pl-2 pr-4 py-2 rounded-full bg-[#0C2422]/90 backdrop-blur-md text-white border border-white/15 shadow-xl transition-all duration-300 cursor-pointer hover:bg-[#003732] hover:border-[#00A79D]/50 ${
          showGauge
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        <div className="relative w-9 h-9 flex items-center justify-center">
          <svg className="w-9 h-9 -rotate-90" viewBox="0 0 40 40">
            <circle
              cx="20"
              cy="20"
              r={ringRadius}
              fill="none"
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="2.5"
            />
            <circle
              cx="20"
              cy="20"
              r={ringRadius}
              fill="none"
              stroke="url(#scrollRingGrad)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringOffset}
            />
            <defs>
              <linearGradient id="scrollRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#00A79D" />
                <stop offset="100%" stopColor="#F5B800" />
              </linearGradient>
            </defs>
          </svg>
          <ArrowUp className="w-3.5 h-3.5 text-emerald-300 absolute group-hover:-translate-y-0.5 transition-transform" />
        </div>
        <div className="text-left leading-none space-y-0.5">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-mono font-bold text-white">{percent}%</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          </div>
          <div className="text-[9px] font-mono uppercase tracking-wider text-emerald-300/85 max-w-[92px] truncate">
            {activeChapter}
          </div>
        </div>
      </button>
    </>
  );
}
