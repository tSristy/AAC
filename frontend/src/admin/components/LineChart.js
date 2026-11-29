'use client';
// Small dependency-free smooth line chart with hover tooltip.
import { useMemo, useRef, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { A } from './AdminShell';

const W = 640;
const H = 220;
const PAD = { top: 16, right: 12, bottom: 28, left: 32 };

function smoothPath(points) {
    if (points.length < 2) return '';
    let d = `M${points[0][0]},${points[0][1]}`;
    for (let i = 0; i < points.length - 1; i++) {
        const [x0, y0] = points[i - 1] || points[i];
        const [x1, y1] = points[i];
        const [x2, y2] = points[i + 1];
        const [x3, y3] = points[i + 2] || points[i + 1];
        const t = 0.18;
        d += ` C${x1 + (x2 - x0) * t},${y1 + (y2 - y0) * t} ${x2 - (x3 - x1) * t},${y2 - (y3 - y1) * t} ${x2},${y2}`;
    }
    return d;
}

export default function LineChart({ data, label = 'Messages', color = A.accent }) {
    const ref = useRef(null);
    const [hover, setHover] = useState(null);

    const { points, yTicks, max } = useMemo(() => {
        const maxVal = Math.max(4, ...data.map((d) => d.count));
        const niceMax = Math.ceil(maxVal / 4) * 4;
        const iw = W - PAD.left - PAD.right;
        const ih = H - PAD.top - PAD.bottom;
        const pts = data.map((d, i) => [PAD.left + (data.length > 1 ? (i / (data.length - 1)) * iw : iw / 2), PAD.top + ih - (d.count / niceMax) * ih]);
        return { points: pts, yTicks: [0, 1, 2, 3, 4].map((i) => (niceMax / 4) * i), max: niceMax };
    }, [data]);

    const line = smoothPath(points);
    const area = line ? `${line} L${points[points.length - 1][0]},${H - PAD.bottom} L${points[0][0]},${H - PAD.bottom} Z` : '';
    const ih = H - PAD.top - PAD.bottom;

    const onMove = (e) => {
        const rect = ref.current.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * W;
        let best = 0;
        points.forEach((p, i) => { if (Math.abs(p[0] - x) < Math.abs(points[best][0] - x)) best = i; });
        setHover(best);
    };

    const fmt = (day) => new Date(`${day}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

    return (
        <Box sx={{ position: 'relative' }}>
            <svg ref={ref} viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`${label} per day over the last ${data.length} days`} onMouseMove={onMove} onMouseLeave={() => setHover(null)} style={{ display: 'block', overflow: 'visible' }}>
                <defs>
                    <linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor={color} stopOpacity="0.28" />
                        <stop offset="100%" stopColor={color} stopOpacity="0" />
                    </linearGradient>
                </defs>
                {yTicks.map((t) => {
                    const y = PAD.top + ih - (t / max) * ih;
                    return (
                        <g key={t}>
                            <line x1={PAD.left} x2={W - PAD.right} y1={y} y2={y} stroke="#eef1ef" />
                            <text x={PAD.left - 8} y={y} dy="0.32em" textAnchor="end" fontSize="11" fill="#98a29d">{t}</text>
                        </g>
                    );
                })}
                {data.map((d, i) => (i % 2 === 0 || i === data.length - 1) && (
                    <text key={d.day} x={points[i][0]} y={H - 8} textAnchor="middle" fontSize="11" fill={hover === i ? A.text : '#98a29d'} fontWeight={hover === i ? 600 : 400}>{fmt(d.day)}</text>
                ))}
                {hover !== null && <rect x={points[hover][0] - 14} y={PAD.top} width="28" height={ih} rx="6" fill="rgba(24,123,61,0.06)" />}
                <path d={area} fill="url(#chartFill)" />
                <path d={line} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
                <path d={line} fill="none" stroke={A.primary} strokeWidth="1" strokeOpacity="0.35" transform="translate(0,2)" />
                {hover !== null && <circle cx={points[hover][0]} cy={points[hover][1]} r="5" fill="white" stroke={A.primary} strokeWidth="2.5" />}
            </svg>
            {hover !== null && (
                <Box sx={{ position: 'absolute', left: `${(points[hover][0] / W) * 100}%`, top: `${(points[hover][1] / H) * 100}%`, transform: 'translate(-50%, calc(-100% - 12px))', bgcolor: 'white', border: `1px solid ${A.border}`, boxShadow: '0 4px 12px rgba(0,0,0,0.08)', borderRadius: '8px', px: 1.25, py: 0.5, pointerEvents: 'none', whiteSpace: 'nowrap' }}>
                    <Typography sx={{ fontSize: '0.8rem', fontWeight: 600 }}>{data[hover].count} {label.toLowerCase()}</Typography>
                </Box>
            )}
        </Box>
    );
}
