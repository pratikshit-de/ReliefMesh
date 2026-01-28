"use client";

import { ThreeDCard } from "./ThreeDCard";
import { ArrowUp, ArrowDown } from "lucide-react";

interface MetricCardProps {
    label: string;
    value: string | number;
    unit?: string;
    icon: React.ReactNode;
    trend?: number;
}

export const MetricCard = ({ label, value, unit, icon, trend }: MetricCardProps) => {
    const displayValue = typeof value === 'number' ? Math.floor(value) : value;

    return (
        <div className="h-40 perspective-1000">
            <ThreeDCard className="h-full">
                <div className="flex flex-col h-full justify-between">
                    <div className="flex justify-between items-start">
                        <h3 className="text-sm font-medium text-cyan-200/70 uppercase tracking-widest">{label}</h3>
                        <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
                            {icon}
                        </div>
                    </div>

                    <div className="flex items-end justify-between">
                        <div className="flex items-baseline gap-1">
                            <span className="text-4xl font-bold font-rajdhani text-white drop-shadow-[0_0_10px_rgba(0,243,255,0.5)]">
                                {displayValue}
                            </span>
                            {unit && <span className="text-sm text-slate-400 mb-1">{unit}</span>}
                        </div>

                        {trend !== undefined && (
                            <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${trend > 0 ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-green-500/10 text-green-400 border border-green-500/20'
                                }`}>
                                {trend > 0 ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
                                {Math.abs(trend)}%
                            </div>
                        )}
                    </div>
                </div>
            </ThreeDCard>
        </div>
    );
};
