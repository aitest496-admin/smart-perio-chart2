import React, { useEffect, useRef } from 'react';

export const closeHeaderMenu = (event: React.MouseEvent<HTMLElement>) => {
    event.currentTarget.closest('details')?.removeAttribute('open');
};

const HeaderMenu: React.FC<{ label: React.ReactNode; name: string; children: React.ReactNode; align?: 'left' | 'right' }> = ({ label, name, children, align = 'left' }) => {
    const ref = useRef<HTMLDetailsElement>(null);
    useEffect(() => {
        const closeOutside = (event: PointerEvent) => {
            if (!ref.current?.contains(event.target as Node)) ref.current?.removeAttribute('open');
        };
        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') ref.current?.removeAttribute('open');
        };
        document.addEventListener('pointerdown', closeOutside);
        document.addEventListener('keydown', closeOnEscape);
        return () => {
            document.removeEventListener('pointerdown', closeOutside);
            document.removeEventListener('keydown', closeOnEscape);
        };
    }, []);
    return (
        <details ref={ref} className="relative shrink-0 group">
            <summary aria-label={name} className="h-11 list-none cursor-pointer select-none rounded-lg border border-slate-200 bg-white px-3 flex items-center justify-center gap-1 text-xs font-bold text-slate-800 hover:bg-slate-50 group-open:bg-blue-50 group-open:border-blue-300 [&::-webkit-details-marker]:hidden">
                {label}<span aria-hidden="true" className="text-slate-400">▾</span>
            </summary>
            <div className={`absolute top-full mt-2 ${align === 'right' ? 'right-0' : 'left-0'} z-[80] min-w-44 rounded-xl border border-slate-200 bg-white p-2 shadow-xl text-sm text-slate-800`}>
                {children}
            </div>
        </details>
    );
};

export default HeaderMenu;
