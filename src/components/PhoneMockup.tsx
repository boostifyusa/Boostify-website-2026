// A real-looking phone for showing client sites: graded aluminium rail with a
// highlight, side buttons, black bezel, Dynamic Island, a status bar in the
// site's own header colour, and a faint glass sheen. The screenshots are
// 390x844 captures, so the screen keeps the 9:19.5 ratio of the device.

type Props = {
    src: string;
    alt: string;
    /** status bar colour, matched to the site's header */
    bar?: 'light' | 'dark';
    className?: string;
    eager?: boolean;
};

export function PhoneMockup({ src, alt, bar = 'light', className = '', eager }: Props) {
    const ink = bar === 'light' ? 'text-black' : 'text-white';
    return (
        // Positioned by the caller (absolute in a fan) or relative by default;
        // passing both would let Tailwind's `relative` win and break the fan.
        <div className={/\b(absolute|fixed|sticky)\b/.test(className) ? className : `relative ${className}`}>
            {/* side buttons sit just outside the rail */}
            <span className="absolute -left-[2px] top-[17%] h-[5%] w-[3px] rounded-l-sm bg-gradient-to-b from-[#9a9aa0] to-[#3a3a3d]" aria-hidden="true" />
            <span className="absolute -left-[2px] top-[25%] h-[9%] w-[3px] rounded-l-sm bg-gradient-to-b from-[#9a9aa0] to-[#3a3a3d]" aria-hidden="true" />
            <span className="absolute -left-[2px] top-[36%] h-[9%] w-[3px] rounded-l-sm bg-gradient-to-b from-[#9a9aa0] to-[#3a3a3d]" aria-hidden="true" />
            <span className="absolute -right-[2px] top-[27%] h-[13%] w-[3px] rounded-r-sm bg-gradient-to-b from-[#9a9aa0] to-[#3a3a3d]" aria-hidden="true" />

            {/* aluminium rail */}
            <div className="rounded-[15%/7%] p-[2.5px] bg-[linear-gradient(145deg,#b4b4ba_0%,#5c5c61_14%,#2a2a2d_40%,#1d1d1f_62%,#6e6e74_100%)] ring-1 ring-white/15 shadow-[0_0_0_1px_rgba(0,0,0,0.6),0_50px_90px_-35px_rgba(0,0,0,0.95),0_20px_40px_-20px_rgba(0,0,0,0.7)]">
                {/* bezel */}
                <div className="rounded-[14%/6.5%] bg-black p-[4%]">
                    {/* screen */}
                    <div className="relative rounded-[11%/5.2%] overflow-hidden bg-white aspect-[9/19.5] flex flex-col">
                        <div className={`relative shrink-0 h-[6.2%] ${bar === 'light' ? 'bg-white' : 'bg-[#141414]'} ${ink} flex items-end justify-between px-[9%] pb-[1.5%]`}>
                            <span className="text-[7px] font-semibold leading-none tracking-tight">9:41</span>
                            <span className="flex items-center gap-[3px]" aria-hidden="true">
                                <svg width="9" height="6" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></svg>
                                <svg width="12" height="6" viewBox="0 0 25 12" fill="none"><rect x="0.5" y="0.5" width="21" height="11" rx="3" stroke="currentColor" strokeOpacity="0.45" /><rect x="2" y="2" width="16" height="8" rx="1.8" fill="currentColor" /><rect x="22.5" y="4" width="2" height="4" rx="1" fill="currentColor" fillOpacity="0.45" /></svg>
                            </span>
                        </div>
                        <img
                            src={src}
                            alt={alt}
                            width={780}
                            height={1688}
                            loading={eager ? 'eager' : 'lazy'}
                            decoding="async"
                            className="w-full flex-1 min-h-0 object-cover object-top"
                        />
                        {/* Dynamic Island */}
                        <span className="absolute top-[1.6%] left-1/2 -translate-x-1/2 w-[31%] h-[3.6%] rounded-full bg-black" aria-hidden="true" />
                        {/* glass sheen */}
                        <span className="absolute inset-0 pointer-events-none bg-[linear-gradient(115deg,rgba(255,255,255,0.14)_0%,rgba(255,255,255,0)_38%)]" aria-hidden="true" />
                    </div>
                </div>
            </div>
        </div>
    );
}
