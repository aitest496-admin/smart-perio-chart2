import React, { useRef, useState } from 'react';
import html2canvas from 'html2canvas';

const CopyablePreview: React.FC<{ label: string; children: React.ReactNode; scale?: number }> = ({ label, children, scale = 2 }) => {
    const ref = useRef<HTMLDivElement>(null);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState('');
    const copy = async () => {
        if (!ref.current || busy) return;
        setBusy(true);
        setMessage('');
        const element = ref.current;
        const blob = (async () => {
            await document.fonts.ready;
            const canvas = await html2canvas(element, {
                backgroundColor: '#ffffff', scale,
                onclone: (doc, target) => {
                    for (let node: HTMLElement | null = target; node; node = node.parentElement) node.style.transform = 'none';
                    // Tailwind 4 uses OKLCH; normalize colors for the canvas renderer.
                    const pixel = doc.createElement('canvas'); pixel.width = pixel.height = 1;
                    const ctx = pixel.getContext('2d')!;
                    const cache = new Map<string, string>();
                    const properties = ['color', 'background-color', 'border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color', 'outline-color', 'text-decoration-color', '-webkit-text-stroke-color'];
                    const nodes = [doc.documentElement, doc.body, target, ...Array.from(target.querySelectorAll<HTMLElement>('*'))];
                    for (const node of nodes) {
                        node.style.setProperty('box-shadow', 'none');
                        node.style.setProperty('text-shadow', 'none');
                        const styles = doc.defaultView!.getComputedStyle(node);
                        for (const property of properties) {
                            const color = styles.getPropertyValue(property);
                            if (!/oklch|oklab|\blab\(|\blch\(|color\(/.test(color)) continue;
                            if (!cache.has(color)) {
                                ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = color; ctx.fillRect(0, 0, 1, 1);
                                const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
                                cache.set(color, `rgba(${r},${g},${b},${a / 255})`);
                            }
                            node.style.setProperty(property, cache.get(color)!);
                        }
                    }
                }
            });
            return await new Promise<Blob>((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error('画像の作成に失敗しました')), 'image/png'));
        })();
        try {
            if (navigator.clipboard?.write && typeof ClipboardItem !== 'undefined') {
                // Start the clipboard operation during the tap for iPad Safari.
                await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
                setMessage('クリップボードにコピーしました');
            } else {
                const url = URL.createObjectURL(await blob);
                const link = document.createElement('a'); link.href = url; link.download = `${label}.png`; link.click();
                setTimeout(() => URL.revokeObjectURL(url), 1000);
                setMessage('このブラウザーは画像コピー非対応のため、画像を保存しました');
            }
        } catch (error) {
            console.error('Preview image copy failed', error);
            await blob.catch(renderError => console.error('Preview image rendering failed', renderError));
            setMessage('コピーできませんでした。ブラウザーのクリップボード許可を確認してください');
        } finally { setBusy(false); }
    };
    return <div className="w-full">
        <div className="flex items-center justify-end gap-3 p-2 print:hidden">
            <span role="status" className="text-xs text-slate-600">{message}</span>
            <button onClick={copy} disabled={busy} className="min-h-11 rounded-lg bg-blue-600 px-4 text-sm font-bold text-white disabled:opacity-50" aria-label={`${label}をクリップボードにコピー`}>{busy ? 'コピー中…' : '画像をコピー'}</button>
        </div>
        <div ref={ref} className="w-full bg-white">{children}</div>
    </div>;
};

export default CopyablePreview;
