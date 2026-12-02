import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Menu,
  X,
  Globe,
  Search,
  MapPin,
  Wrench,
  ChevronDown,
  Rocket,
  Bot,
  Factory,
  ArrowRight,
  Phone
} from
  'lucide-react';

const serviceLinks = [
  {
    name: 'Web Design',
    href: '/web-design',
    icon: Globe,
    desc: 'Custom sites that convert'
  },
  {
    name: 'Local SEO',
    href: '/local-seo',
    icon: Search,
    desc: 'Dominate Google search'
  },
  {
    name: 'Local Marketing',
    href: '/local-marketing',
    icon: MapPin,
    desc: 'Google Ads & LSAs'
  },
  {
    name: 'App Development',
    href: '/app-development',
    icon: Rocket,
    desc: 'MVPs for startups'
  },
  {
    name: 'Maintenance',
    href: '/maintenance',
    icon: Wrench,
    desc: 'Keep your site healthy'
  },
  {
    name: 'AI Automation',
    href: '/ai-automation',
    icon: Bot,
    desc: '24/7 Auto-Reply Agents'
  }];


// Who we build for. Each one is a page built around that trade's buyers; the
// Services menu shows them beside the services so the bar stays the same width.
const industryLinks = [
  {
    name: 'Manufacturing & job shops',
    href: '/manufacturing-website-design',
    icon: Factory,
    desc: 'Machine, fab and welding shops'
  }];


const navLinks = [
  {
    name: 'Our Work',
    href: '/work'
  },
  {
    name: 'Services',
    href: '/services'
  },
  {
    name: 'About',
    href: '/about'
  },
  {
    name: 'Blog',
    href: '/blog',
    // The bar has no spare width at 768-799px and 1024-1279px (it already wraps at
    // 1024-1199px), so there Blog stays in the HTML but is not drawn, rather than
    // pushing the bar onto a second line. Everywhere else it sits with the others;
    // under 768px it is in the menu sheet, and the footer links it at every width.
    cls: 'hidden min-[800px]:max-[1023px]:inline xl:inline'
  },
  {
    name: 'Contact',
    href: '/contact'
  }];


// `inkOnPhone`: on phone widths the bar turns ink with a white lockup so it runs
// straight into a dark hero (the homepage). Desktop is always the white bar.
export function Navigation({ inkOnPhone = false }: { inkOnPhone?: boolean } = {}) {
  const [isOpen, setIsOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  // Services start open, as on SmartSites: the most useful links should not hide behind a tap
  const [svcOpen, setSvcOpen] = useState(true);
  const { pathname } = useLocation();
  // Phones on a dark-hero page: the bar is the hero's own surface at the top
  // (transparent, so it is the same grey, glow and texture), solid ink while
  // the hero is still under it, then white once white sections take over.
  // Always solid when it has a colour; never see-through over content.
  const [phase, setPhase] = useState<'top' | 'dark' | 'light'>('top');
  useEffect(() => {
    if (!inkOnPhone) return;
    const onScroll = () => {
      // every dark band at the top of the page counts (hero, then the logo band)
      const heroBottom = Math.max(0, ...[...document.querySelectorAll('[data-nav-dark]')]
        .filter(el => (el as HTMLElement).offsetHeight > 0)
        .map(el => el.getBoundingClientRect().bottom));
      setPhase(window.scrollY < 8 ? 'top' : heroBottom > 68 ? 'dark' : 'light');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, [inkOnPhone, pathname]);
  const ink = isOpen || (inkOnPhone && phase !== 'light');
  const phoneBar = isOpen
    ? 'bg-dark border-white/10'
    : !inkOnPhone || phase === 'light'
      ? 'bg-white border-gray-light shadow-[0_1px_12px_rgba(17,17,17,0.06)]'
      : phase === 'top'
        ? 'bg-transparent border-transparent'
        : 'bg-dark border-white/10';

  useEffect(() => { setIsOpen(false); }, [pathname]);
  useEffect(() => { if (!isOpen) setSvcOpen(true); }, [isOpen]);
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [isOpen]);

  return (
    <>
      <nav className={`fixed top-0 left-0 w-full z-50 border-b ${phoneBar} md:bg-white md:border-gray-light md:shadow-[0_1px_12px_rgba(17,17,17,0.06)]`}>
        <div className="max-w-7xl mx-auto pl-4 pr-3 md:px-6 py-3 md:py-4 flex justify-between items-center">
          <Link to="/" className="flex items-center gap-2 z-50 min-w-0">
            {ink &&
              <img
                src="/Group-116-white.webp"
                alt="Boostify Logo"
                width="1184"
                height="152"
                fetchPriority="high"
                className="md:hidden h-[21px] min-[370px]:h-[26px] sm:h-8 w-auto object-contain" />
            }
            <img
              src="/Group-116.webp"
              alt="Boostify Logo"
              width="1184"
              height="152"
              fetchPriority="high"
              className={`${ink ? 'hidden md:block' : ''} h-[21px] min-[370px]:h-[26px] sm:h-8 lg:h-10 w-auto object-contain`} />

          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-4 lg:gap-8">
            {navLinks.map((link) =>
              link.name === 'Services' ?
                <div
                  key={link.name}
                  className="relative"
                  onMouseEnter={() => setServicesOpen(true)}
                  onMouseLeave={() => setServicesOpen(false)}
                  onFocus={() => setServicesOpen(true)}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget)) {
                      setServicesOpen(false);
                    }
                  }}>

                  <Link
                    to={link.href}
                    className="text-dark font-semibold hover:text-orange transition-colors duration-200 tracking-tight flex items-center gap-1">

                    Services
                    <ChevronDown
                      size={14}
                      className={`transition-transform duration-200 ${servicesOpen ? 'rotate-180 text-orange' : ''}`} />

                  </Link>

                  {/* Always in the DOM (and so in the prerendered HTML) so crawlers see
                      the Services links. Closed = transparent and `invisible`, which also
                      takes the links out of the tab order and the hover area; the
                      visibility change is timed to the 150ms fade so it looks the same
                      as the old mount/unmount. */}
                  <motion.div
                    initial={false}
                    animate={{
                      opacity: servicesOpen ? 1 : 0,
                      y: servicesOpen ? 0 : 8,
                      x: '-42%'
                    }}
                    transition={{
                      duration: 0.15
                    }}
                    style={{ transition: 'visibility 0.15s' }}
                    className={`absolute top-full left-1/2 pt-3 ${servicesOpen ? 'visible' : 'invisible'}`}>

                        <div className="bg-white rounded-xl border border-gray-light shadow-xl w-[min(700px,calc(100vw-3rem))] grid grid-cols-[1fr_15.5rem] overflow-hidden">
                          <div className="p-3">
                            <p className="px-3 pt-1 pb-2 text-[11px] font-bold uppercase tracking-[0.13em] text-dark/40">Services</p>
                            <div className="grid grid-cols-2 gap-0.5">
                              {serviceLinks.map((service, i) =>
                                <Link
                                  key={i}
                                  to={service.href}
                                  className="flex items-start gap-3 px-3 py-2.5 rounded-lg hover:bg-light transition-colors group">

                                  <div className="w-8 h-8 bg-orange/10 rounded-lg flex items-center justify-center text-orange shrink-0 mt-0.5 group-hover:bg-orange group-hover:text-white transition-colors">
                                    <service.icon size={16} strokeWidth={2.5} />
                                  </div>
                                  <div>
                                    <div className="text-sm font-bold text-dark leading-tight">
                                      {service.name}
                                    </div>
                                    <div className="text-xs text-gray font-medium">
                                      {service.desc}
                                    </div>
                                  </div>
                                </Link>
                              )}
                            </div>
                            <div className="border-t border-gray-light mt-2 pt-1">
                              <Link
                                to="/services"
                                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold text-orange hover:bg-orange/5 transition-colors">

                                View all services <ArrowRight size={12} strokeWidth={3} />
                              </Link>
                            </div>
                          </div>

                          {/* Industries: one card per trade page, drawn from that page's own art */}
                          <div className="bg-light/70 border-l border-gray-light p-3">
                            <p className="px-1 pt-1 pb-2 text-[11px] font-bold uppercase tracking-[0.13em] text-dark/40">Industries</p>
                            {industryLinks.map((ind) =>
                              <Link
                                key={ind.href}
                                to={ind.href}
                                className="group block rounded-lg bg-white border border-gray-light overflow-hidden hover:border-dark/25 transition-colors">

                                {/* the page's hero drawing, cropped to the 3D view of the bracket */}
                                <div className="relative h-[104px] overflow-hidden border-b border-gray-light" aria-hidden="true">
                                  <div
                                    className="absolute inset-0 opacity-60 transition-transform duration-300"
                                    style={{
                                      backgroundImage: 'url(/section-art/manufacturing-website-design_hero-drawing.svg)',
                                      backgroundSize: '605px auto',
                                      backgroundPosition: '-388px -212px',
                                      backgroundRepeat: 'no-repeat'
                                    }} />
                                </div>
                                <div className="flex items-start gap-2.5 px-3 py-2.5">
                                  <ind.icon size={16} strokeWidth={2.5} className="text-orange shrink-0 mt-0.5" />
                                  <div>
                                    <div className="text-sm font-bold text-dark leading-tight group-hover:text-orange transition-colors">
                                      {ind.name}
                                    </div>
                                    <div className="text-xs text-gray font-medium">
                                      {ind.desc}
                                    </div>
                                  </div>
                                </div>
                              </Link>
                            )}
                          </div>
                        </div>
                  </motion.div>
                </div> :

                <Link
                  key={link.name}
                  to={link.href}
                  className={`text-dark font-semibold hover:text-orange transition-colors duration-200 tracking-tight${'cls' in link && link.cls ? ` ${link.cls}` : ''}`}>

                  {link.name}
                </Link>

            )}

            {/* Phone Number → or → Book a Call */}
            <a
              href="tel:+15597853834"
              className="hidden lg:flex items-center gap-2 group">

              <span className="text-xl font-black text-dark tracking-tight group-hover:text-orange transition-colors">
                (559) 785-3834
              </span>
              <span className="text-[8px] font-bold text-orange bg-orange/10 rounded px-1.5 py-0.5 uppercase tracking-widest leading-none">
                Call
              </span>
            </a>

            <span className="hidden lg:inline text-sm font-medium text-gray/40 italic">or</span>

            <Link
              to="/contact"
              className="px-4 py-2 lg:px-6 lg:py-2.5 bg-orange text-white font-bold text-sm lg:text-base rounded-lg hover:bg-orange-hover transition-colors duration-200 shadow-lg shadow-orange/20">

              Book a Call
            </Link>
          </div>

          {/* Mobile: tap-to-call sits beside the menu so the number is never
              more than one tap away, then the menu button. */}
          <div className="md:hidden flex items-center gap-1.5 z-50">
            <a
              href="tel:+15597853834"
              className="inline-flex items-center gap-1.5 h-10 pl-3 pr-3.5 rounded-lg bg-orange text-white text-sm font-bold active:bg-orange-hover"
              aria-label="Call Boostify USA at (559) 785-3834">
              <Phone size={15} strokeWidth={2.5} />
              Call
            </a>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className={`p-2 hover:text-orange transition-colors focus:outline-none ${ink ? 'text-white' : 'text-dark'}`}
              aria-label={isOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isOpen}>

              {isOpen ? <X size={26} /> : <Menu size={26} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile menu: a full-screen ink sheet under the header. Services are
          visible straight away as cards (the accordion hid the most useful
          links), then the pages, then calling and booking pinned at the bottom
          where a thumb already is. */}
      {/* Mobile menu, after the references (Clicks Geek, Hook): a plain list
          on the header's ink, hairlines between rows, Services opens in place,
          then the two ways to reach us right under the list. No icons, no
          descriptions, no cards. */}
      {isOpen &&
          <div
            className="md:hidden fixed inset-0 z-40 bg-dark text-white pt-[67px] overflow-y-auto overscroll-contain"
            role="dialog"
            aria-modal="true"
            aria-label="Menu">
            <nav className="px-6 pt-2 pb-8" aria-label="Mobile">
              <ul className="border-b border-white/10">
                <li>
                  <button
                    type="button"
                    onClick={() => setSvcOpen(v => !v)}
                    aria-expanded={svcOpen}
                    className="w-full flex items-center justify-between py-[18px] text-[22px] font-bold tracking-tight">
                    Services
                    <ChevronDown size={22} strokeWidth={2.25} className={`text-white/60 transition-transform duration-200 ${svcOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {svcOpen &&
                    <ul className="pb-4 -mt-1">
                      {[...serviceLinks, ...industryLinks].map((service) =>
                        <li key={service.href}>
                          <Link
                            to={service.href}
                            onClick={() => setIsOpen(false)}
                            className="block py-2.5 text-[17px] font-medium text-white/75 active:text-white">
                            {service.name}
                          </Link>
                        </li>
                      )}
                      <li>
                        <Link
                          to="/services"
                          onClick={() => setIsOpen(false)}
                          className="inline-flex items-center gap-1.5 pt-2.5 text-[15px] font-bold text-orange">
                          All services <ArrowRight size={15} strokeWidth={2.5} />
                        </Link>
                      </li>
                    </ul>
                  }
                </li>
                {[
                  { name: 'Our Work', href: '/work' },
                  { name: 'Pricing', href: '/#pricing' },
                  { name: 'About', href: '/about' },
                  { name: 'Blog', href: '/blog' },
                  { name: 'Contact', href: '/contact' },
                ].map(l =>
                  <li key={l.href} className="border-t border-white/10">
                    <Link
                      to={l.href}
                      onClick={() => setIsOpen(false)}
                      className="block py-[18px] text-[22px] font-bold tracking-tight active:text-orange">
                      {l.name}
                    </Link>
                  </li>
                )}
              </ul>

              <div className="mt-8">
                <Link
                  to="/contact"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center gap-2 h-14 rounded-lg bg-orange text-white text-[17px] font-bold active:bg-orange-hover">
                  Book a Free Call <ArrowRight size={19} strokeWidth={2.75} />
                </Link>
                <a
                  href="tel:+15597853834"
                  className="mt-3 flex items-center justify-center gap-2 h-14 rounded-lg border border-white/25 text-white text-[17px] font-bold active:bg-white/10">
                  <Phone size={18} strokeWidth={2.5} /> (559) 785-3834
                </a>
              </div>
            </nav>
          </div>
      }
    </>);

}