"use client";

import { ThreeDCard } from "./ThreeDCard";

interface HolographicChartProps {
    title: string;
    subtitle?: string;
    icon?: React.ReactNode;
    children: React.ReactNode;
    color?: "cyan" | "purple" | "green" | "red";
    className?: string; // Allow custom classes like height
}

export const HolographicChart = ({ title, subtitle, icon, children, color = "cyan", className = "h-96" }: HolographicChartProps) => {
    const glowMap = {
        cyan: "rgba(0, 243, 255, 0.4)",
        purple: "rgba(189, 0, 255, 0.4)",
        green: "rgba(34, 197, 94, 0.4)",
        red: "rgba(239, 68, 68, 0.4)"
    };

    return (
        <div className={`w-full perspective-1000 ${className}`}>
            <ThreeDCard glowColor={glowMap[color]} enableTilt={false}>
                <div className="flex flex-col h-full">
                    <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
                        <div className={`text-${color}-400`}>
                            {icon}
                        </div>
                        <div>
                            <h3 className="text-lg font-bold font-rajdhani tracking-wide text-white flex items-center gap-2">
                                {title}
                                <span className={`inline-block w-2 h-2 rounded-full bg-${color}-500 animate-pulse box-shadow-[0_0_10px_var(--color-${color})]`} />
                            </h3>
                            {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
                        </div>
                    </div>

                    <div className="flex-1 w-full min-h-0 relative">
                        {/* Grid overlay for holographic look */}
                        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none z-0" />
                        <div className="relative z-10 w-full h-full">
                            {children}
                        </div>
                    </div>
                </div>
            </ThreeDCard>
        </div>
    );
};
