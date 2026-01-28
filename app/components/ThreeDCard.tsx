"use client";

import React, { useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";

interface ThreeDCardProps {
    children: React.ReactNode;
    className?: string;
    glowColor?: string;
    enableTilt?: boolean;
}

export const ThreeDCard = ({ children, className, glowColor = "rgba(0, 243, 255, 0.4)", enableTilt = true }: ThreeDCardProps) => {
    const ref = useRef<HTMLDivElement>(null);

    const x = useMotionValue(0);
    const y = useMotionValue(0);

    const mouseX = useSpring(x, { stiffness: 500, damping: 50 });
    const mouseY = useSpring(y, { stiffness: 500, damping: 50 });

    const rotateX = useTransform(mouseY, [-0.5, 0.5], enableTilt ? ["15deg", "-15deg"] : ["0deg", "0deg"]);
    const rotateY = useTransform(mouseX, [-0.5, 0.5], enableTilt ? ["-15deg", "15deg"] : ["0deg", "0deg"]);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!ref.current || !enableTilt) return;

        const rect = ref.current.getBoundingClientRect();

        const width = rect.width;
        const height = rect.height;

        const mouseXFromCenter = e.clientX - rect.left - width / 2;
        const mouseYFromCenter = e.clientY - rect.top - height / 2;

        const xPct = mouseXFromCenter / width;
        const yPct = mouseYFromCenter / height;

        x.set(xPct);
        y.set(yPct);
    };

    const handleMouseLeave = () => {
        x.set(0);
        y.set(0);
    };

    return (
        <motion.div
            ref={ref}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
            }}
            className={cn(
                "relative w-full h-full transition-all duration-200 ease-linear",
                className
            )}
        >
            <div
                style={{
                    transform: "translateZ(30px)",
                    transformStyle: "preserve-3d",
                }}
                className="absolute inset-4 -z-10 rounded-xl bg-cyan-500/10 blur-xl opacity-0 transition-opacity duration-500 group-hover:opacity-60"
            />

            <div
                className="relative h-full w-full rounded-xl border border-[rgba(255,255,255,0.05)] bg-[rgba(10,20,30,0.6)] backdrop-blur-md p-6 shadow-2xl"
                style={{
                    boxShadow: `0 0 0 1px ${glowColor.replace('0.4', '0.1')}, 0 10px 30px -10px black`
                }}
            >
                <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
                {children}
            </div>
        </motion.div>
    );
};
