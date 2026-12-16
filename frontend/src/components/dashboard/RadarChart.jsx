import React, { useState } from "react";

const SIZE = 300;
const CENTER = SIZE / 2;
const RADIUS = 78;
const LABEL_RADIUS = RADIUS + 26;
const RINGS = [0.25, 0.5, 0.75, 1];

const pointAt = (index, total, ratio) => {
    // start at the top and go clockwise
    const angle = (Math.PI * 2 * index) / total - Math.PI / 2;

    return {
        x: CENTER + Math.cos(angle) * RADIUS * ratio,
        y: CENTER + Math.sin(angle) * RADIUS * ratio,
        lx: CENTER + Math.cos(angle) * LABEL_RADIUS,
        ly: CENTER + Math.sin(angle) * LABEL_RADIUS,
        cos: Math.cos(angle)
    };
};

// data: [{ label: "Clarity", value: 0-100 }]
const RadarChart = ({ data = [] }) => {
    const [hovered, setHovered] = useState(null);

    const total = data.length;
    if (!total) return null;

    const ringPath = ratio =>
        data
            .map((_, i) => {
                const { x, y } = pointAt(i, total, ratio);
                return `${i === 0 ? "M" : "L"}${x},${y}`;
            })
            .join(" ") + " Z";

    const points = data.map((d, i) =>
        pointAt(i, total, Math.max(0, Math.min(100, d.value || 0)) / 100)
    );

    const valuePath =
        points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ") +
        " Z";

    const hasData = data.some(d => d.value > 0);
    const active = hovered !== null ? points[hovered] : null;

    return (
        <svg
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            className="w-full h-full max-h-[260px]"
            role="img"
            aria-label="Skill radar chart"
        >
            {/* rings */}
            {RINGS.map(r => (
                <path
                    key={r}
                    d={ringPath(r)}
                    fill="none"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="1"
                />
            ))}

            {/* axes */}
            {data.map((_, i) => {
                const { x, y } = pointAt(i, total, 1);
                return (
                    <line
                        key={i}
                        x1={CENTER}
                        y1={CENTER}
                        x2={x}
                        y2={y}
                        stroke="rgba(255,255,255,0.1)"
                        strokeWidth="1"
                    />
                );
            })}

            {/* value area */}
            {hasData && (
                <path
                    d={valuePath}
                    fill="rgba(255,255,255,0.14)"
                    stroke="#ffffff"
                    strokeWidth="2"
                    strokeLinejoin="round"
                />
            )}

            {/* centre dot when empty */}
            {!hasData && (
                <circle cx={CENTER} cy={CENTER} r="2.5" fill="rgba(255,255,255,0.5)" />
            )}

            {/* labels */}
            {data.map((d, i) => {
                const { lx, ly, cos } = pointAt(i, total, 1);
                const anchor =
                    Math.abs(cos) < 0.2 ? "middle" : cos > 0 ? "start" : "end";

                return (
                    <text
                        key={d.label}
                        x={lx}
                        y={ly}
                        textAnchor={anchor}
                        dominantBaseline="middle"
                        fontSize="8.5"
                        fill="rgba(255,255,255,0.45)"
                    >
                        {d.label}
                    </text>
                );
            })}

            {/* hover points */}
            {hasData &&
                points.map((p, i) => (
                    <g
                        key={i}
                        onMouseEnter={() => setHovered(i)}
                        onMouseLeave={() => setHovered(null)}
                        onClick={() => setHovered(hovered === i ? null : i)}
                        style={{ cursor: "pointer" }}
                    >
                        <circle cx={p.x} cy={p.y} r="12" fill="transparent" />
                        <circle
                            cx={p.x}
                            cy={p.y}
                            r={hovered === i ? 4.5 : 2.5}
                            fill="#ffffff"
                        />
                    </g>
                ))}

            {/* tooltip */}
            {active && (
                <g pointerEvents="none">
                    <rect
                        x={active.x - 28}
                        y={active.y + 8}
                        width="56"
                        height="34"
                        rx="7"
                        fill="#111114"
                        stroke="rgba(255,255,255,0.15)"
                    />
                    <text
                        x={active.x}
                        y={active.y + 21}
                        textAnchor="middle"
                        fontSize="8.5"
                        fill="rgba(255,255,255,0.6)"
                    >
                        {data[hovered].label}
                    </text>
                    <text
                        x={active.x}
                        y={active.y + 34}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="700"
                        fill="#ffffff"
                    >
                        {Math.round(data[hovered].value)}%
                    </text>
                </g>
            )}
        </svg>
    );
};

export default RadarChart;
