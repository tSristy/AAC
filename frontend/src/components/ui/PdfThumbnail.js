'use client';
// Renders page 1 of a PDF as a crisp image that fills the card width at A4 proportions —
// no browser PDF viewer, so no scrollbars, toolbars or grey background.
// PDF.js is loaded only when the card scrolls near the screen.
import { useEffect, useRef, useState } from 'react';
import { Box, Skeleton } from '@mui/material';
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';

const A4_RATIO = '1 / 1.4142';
let pdfjsPromise;

function loadPdfJs() {
    if (!pdfjsPromise) {
        pdfjsPromise = import('pdfjs-dist').then((pdfjs) => {
            pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
            return pdfjs;
        });
    }
    return pdfjsPromise;
}

export default function PdfThumbnail({ url, title }) {
    const boxRef = useRef(null);
    const canvasRef = useRef(null);
    const [state, setState] = useState('idle'); // idle | loading | done | error

    useEffect(() => {
        const box = boxRef.current;
        if (!box) return undefined;
        let cancelled = false;
        let task;
        let doc;

        const render = async () => {
            setState('loading');
            try {
                const pdfjs = await loadPdfJs();
                doc = await pdfjs.getDocument({ url, disableAutoFetch: true, disableStream: false }).promise;
                const page = await doc.getPage(1);
                if (cancelled) return;

                const width = box.clientWidth || 300;
                const base = page.getViewport({ scale: 1 });
                const dpr = Math.min(window.devicePixelRatio || 1, 2);
                const viewport = page.getViewport({ scale: (width / base.width) * dpr });

                const canvas = canvasRef.current;
                canvas.width = Math.floor(viewport.width);
                canvas.height = Math.floor(viewport.height);
                task = page.render({ canvas, viewport, background: 'white' });
                await task.promise;
                if (!cancelled) setState('done');
            } catch (err) {
                if (!cancelled && err?.name !== 'RenderingCancelledException') setState('error');
            }
        };

        const io = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                io.disconnect();
                render();
            }
        }, { rootMargin: '300px' });
        io.observe(box);

        return () => {
            cancelled = true;
            io.disconnect();
            task?.cancel?.();
            doc?.destroy?.();
        };
    }, [url]);

    return (
        <Box
            ref={boxRef}
            sx={{
                position: 'relative',
                width: '100%',
                aspectRatio: A4_RATIO,
                bgcolor: 'white',
                overflow: 'hidden',
            }}
        >
            <canvas
                ref={canvasRef}
                aria-label={title ? `First page of ${title}` : 'PDF preview'}
                role="img"
                style={{ width: '100%', height: 'auto', display: state === 'done' ? 'block' : 'none' }}
            />
            {(state === 'idle' || state === 'loading') && (
                <Skeleton variant="rectangular" animation="wave" sx={{ position: 'absolute', inset: 0, height: '100%', bgcolor: '#f3f4f3' }} />
            )}
            {state === 'error' && (
                <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'text.disabled' }}>
                    <PictureAsPdfOutlinedIcon sx={{ fontSize: 64 }} />
                </Box>
            )}
        </Box>
    );
}
