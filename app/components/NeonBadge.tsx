"use client";

import { cn } from "@/lib/utils";

interface NeonBadgeProps {
    children: React.ReactNode;
    color?: "cyan" | "purple" | "green" | "red" | "orange";
    className?: string;
}

export const NeonBadge = ({ children, color = "cyan", className }: NeonBadgeProps) => {
    const colorStyles = {
        cyan: "border-cyan-500/50 text-cyan-300 bg-cyan-500/10 shadow-[0_0_10px_rgba(6,182,212,0.2)]",
        purple: "border-purple-500/50 text-purple-300 bg-purple-500/10 shadow-[0_0_10px_rgba(168,85,247,0.2)]",
        green: "border-green-500/50 text-green-300 bg-green-500/10 shadow-[0_0_10px_rgba(34,197,94,0.2)]",
        red: "border-red-500/50 text-red-300 bg-red-500/10 shadow-[0_0_10px_rgba(239,68,68,0.2)]",
        orange: "border-orange-500/50 text-orange-300 bg-orange-500/10 shadow-[0_0_10px_rgba(249,115,22,0.2)]",
    };

    return (
        <span className={cn(
            "px-3 py-1 rounded-sm border text-xs font-bold font-rajdhani uppercase tracking-wider backdrop-blur-md",
            colorStyles[color],
            className
        )}>
            {children}
        </span>
    );
};
