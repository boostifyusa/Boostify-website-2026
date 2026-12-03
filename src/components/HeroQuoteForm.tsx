import { useState } from 'react';
import { ArrowRight, CheckCircle, Lock } from 'lucide-react';
import { leadContext } from '../lib/attribution';
import { trackLead, isRealLead } from '../lib/analytics';

// Four-field quote form for the first screen on phones. Posts to the same
// /api/contact endpoint as the contact page, so the lead takes the same path:
// logged to disk, reCAPTCHA, GoHighLevel, then email.
//
// reCAPTCHA loads on the first tap into the form, not on page load.

declare global {
    interface Window { grecaptcha?: any }
}

const RECAPTCHA_KEY = (import.meta.env.VITE_RECAPTCHA_SITE_KEY || '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI').trim();

let recaptchaLoad: Promise<void> | null = null;
function loadRecaptcha(): Promise<void> {
    if (typeof window === 'undefined') return Promise.resolve();
    if (window.grecaptcha?.execute) return Promise.resolve();
    if (!recaptchaLoad) {
        recaptchaLoad = new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.id = 'google-recaptcha-v3';
            s.src = `https://www.google.com/recaptcha/api.js?render=${RECAPTCHA_KEY}`;
            s.async = true;
            s.onload = () => window.grecaptcha.ready(() => resolve());
            s.onerror = () => { recaptchaLoad = null; reject(new Error('recaptcha')); };
            document.head.appendChild(s);
        });
    }
    return recaptchaLoad;
}

const SERVICES = [
    { value: 'web-design', label: 'A new website' },
    { value: 'website-fix', label: 'Fix or speed up my current site' },
    { value: 'local-seo', label: 'Show up on Google Maps' },
    { value: 'other', label: 'Not sure yet' },
];

const field = 'w-full h-12 px-4 rounded-lg border border-gray-light bg-white text-[16px] text-dark font-medium placeholder:text-gray/60 focus:outline-none focus:border-orange focus:ring-2 focus:ring-orange/15';

// `source` names the form in the lead email, GoHighLevel and the Ads/GA4 lead event, so a lead
// from the ads landing page can be told apart from one off the homepage. `formId` lets a page
// hold two copies without duplicate ids.
export function HeroQuoteForm({ className = '', formId = 'quote', source = 'Homepage Quote Form', note = 'No contract. Prices from $649.' }: { className?: string; formId?: string; source?: string; note?: string }) {
    const [data, setData] = useState({ name: '', phone: '', email: '', service: '' });
    const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
    const [error, setError] = useState<string | null>(null);

    const set = (k: keyof typeof data) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
        setData({ ...data, [k]: e.target.value });

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setState('sending');
        setError(null);
        try {
            await loadRecaptcha();
            const token: string = await window.grecaptcha.execute(RECAPTCHA_KEY, { action: 'quote_form' });
            const label = SERVICES.find(s => s.value === data.service)?.label || 'Not sure yet';
            const res = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: data.name,
                    phone: data.phone,
                    email: data.email,
                    service: data.service || 'other',
                    message: `Quote request from the ${source === 'Homepage Quote Form' ? 'homepage form' : source}. Needs: ${label}.`,
                    consentPromo: false,
                    consentService: false,
                    recaptchaToken: token,
                    ...leadContext(source),
                }),
            });
            if (!res.ok) {
                let msg = `Server error (${res.status}).`;
                try { msg = (await res.json()).error || msg; } catch { /* html error page */ }
                throw new Error(msg);
            }
            if (await isRealLead(res)) trackLead(source, data.service, { email: data.email, phone: data.phone });
            setState('sent');
        } catch (err: any) {
            setError(err?.message === 'recaptcha' ? 'The spam check did not load.' : (err?.message || 'Something went wrong.'));
            setState('idle');
        }
    };

    return (
        <div id={formId} className={`relative w-full scroll-mt-28 ${className}`}>
            {/* The person who calls back, straddling the card edge */}
            <div className="absolute left-1/2 -top-8 -translate-x-1/2 z-10 w-16 h-16 rounded-full overflow-hidden border-4 border-white shadow-lg">
                <img src="/1733568683912.jpg" alt="Victor Joaquin, Boostify USA" width={200} height={200} className="w-full h-full object-cover" />
            </div>

            <div className="rounded-xl bg-white border border-gray-light px-5 pb-5 pt-11 text-center">
                {state === 'sent' ? (
                    <div className="py-4">
                        <CheckCircle size={40} className="text-green-600 mx-auto mb-3" />
                        <p className="text-xl font-black text-dark tracking-tight mb-1">Got it, {data.name.split(' ')[0] || 'thanks'}.</p>
                        <p className="text-gray font-medium leading-relaxed">
                            Victor will call you at {data.phone || 'the number you gave'} within a few hours with a price.
                        </p>
                    </div>
                ) : (
                    <form onSubmit={onSubmit} onFocus={() => { loadRecaptcha().catch(() => {}); }}>
                        <p className="text-[1.4rem] font-black text-dark tracking-tight leading-tight">
                            Get a free website quote
                        </p>
                        <p className="text-[15px] text-gray font-medium mt-1 mb-4">
                            Victor calls you back within a few hours.
                        </p>

                        <div className="space-y-2.5 text-left">
                            <input className={field} name="name" autoComplete="name" placeholder="Your name" required value={data.name} onChange={set('name')} aria-label="Your name" />
                            <input className={field} name="phone" type="tel" autoComplete="tel" inputMode="tel" placeholder="Phone number" required value={data.phone} onChange={set('phone')} aria-label="Phone number" />
                            <input className={field} name="email" type="email" autoComplete="email" placeholder="Email" required value={data.email} onChange={set('email')} aria-label="Email" />
                            <select
                                className={`${field} appearance-none bg-no-repeat ${data.service ? '' : 'text-gray/70'}`}
                                style={{
                                    backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23666' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
                                    backgroundSize: '16px',
                                    backgroundPosition: 'right 14px center',
                                }}
                                name="service"
                                value={data.service}
                                onChange={set('service')}
                                aria-label="What do you need?"
                            >
                                <option value="">What do you need?</option>
                                {SERVICES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                            </select>
                        </div>

                        <button
                            type="submit"
                            disabled={state === 'sending'}
                            className="mt-3.5 w-full h-14 inline-flex items-center justify-center gap-2 rounded-lg bg-orange text-white text-[17px] font-bold shadow-lg shadow-orange/25 active:bg-orange-hover disabled:opacity-60"
                        >
                            {state === 'sending' ? 'Sending...' : <>Get My Free Quote <ArrowRight size={19} strokeWidth={2.75} /></>}
                        </button>

                        {error && (
                            <p className="mt-3 text-sm font-bold text-red-600">
                                {error} Call or text <a href="tel:+15597853834" className="underline">(559) 785-3834</a>.
                            </p>
                        )}

                        <p className="mt-3 flex items-center justify-center gap-1.5 text-[13px] text-gray font-medium">
                            <Lock size={12} strokeWidth={2.5} /> {note}
                        </p>
                    </form>
                )}
            </div>
        </div>
    );
}
