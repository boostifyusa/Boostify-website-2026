import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Phone, ArrowRight } from 'lucide-react';
import { trackEvent } from '../lib/analytics';

// Phone-only action bar. On a phone the hero CTA scrolls away after the first
// screen, and most local buyers would rather tap to call than fill in a form,
// so both ways to reach us stay one thumb-reach away on every page. Calls only:
// the number takes texts but outbound texting is not A2P-registered.
//
// Hidden on pages that are already a single conversion step (contact, the QR
// /check flow, partner tools), where a second CTA would only compete.
// /lp/* (ads landing pages) carry their own bar that scrolls to the page's form.
const HIDDEN_PREFIXES = ['/contact', '/check', '/partners', '/referral', '/campaign', '/links', '/lp'];

const PHONE = '+15597853834';

export function shouldShowMobileActionBar(pathname: string) {
    return !HIDDEN_PREFIXES.some(p => pathname === p || pathname.startsWith(p + '/'));
}

export function MobileActionBar() {
    const { pathname } = useLocation();
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        // Appears once the first screen is scrolled past, and steps aside while
        // the page's own quote form is on screen so it never covers the form.
        const onScroll = () => {
            const form = document.getElementById('quote');
            let formOnScreen = false;
            if (form) {
                const r = form.getBoundingClientRect();
                formOnScreen = r.top < window.innerHeight && r.bottom > 0;
            }
            setVisible(window.scrollY > 520 && !formOnScreen);
        };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, [pathname]);

    if (!shouldShowMobileActionBar(pathname)) return null;

    const btn = 'h-12 inline-flex items-center justify-center gap-1.5 rounded-lg text-[15px] font-bold';

    return (
        <>
            <div
                className={`md:hidden fixed inset-x-0 bottom-0 z-40 bg-dark shadow-[0_-8px_24px_-12px_rgba(0,0,0,0.45)] transition-transform duration-300 ease-out ${
                    visible ? 'translate-y-0' : 'translate-y-[110%]'
                }`}
                style={{ paddingBottom: 'max(10px, env(safe-area-inset-bottom))' }}
                aria-hidden={!visible}
            >
                <div className="flex items-center gap-2 px-3 pt-2.5">
                    <a
                        href={`tel:${PHONE}`}
                        tabIndex={visible ? 0 : -1}
                        className={`${btn} px-5 border border-white/25 text-white active:bg-white/10`}
                    >
                        <Phone size={17} strokeWidth={2.5} />
                        Call (559) 785-3834
                    </a>
                    <Link
                        to="/contact"
                        tabIndex={visible ? 0 : -1}
                        onClick={() => trackEvent('sticky_cta_click', { page: pathname })}
                        className={`${btn} flex-1 bg-orange text-white active:bg-orange-hover`}
                    >
                        Free quote
                        <ArrowRight size={17} strokeWidth={2.75} />
                    </Link>
                </div>
            </div>
            {/* Keeps the bar from covering the last lines of the footer. Dark to
                match the footer it sits under. */}
            <div className="md:hidden bg-dark" style={{ height: 'calc(70px + env(safe-area-inset-bottom))' }} aria-hidden="true" />
        </>
    );
}
