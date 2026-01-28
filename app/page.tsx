"use client";
import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend, Label } from 'recharts';
import { motion } from 'framer-motion';
import { MetricCard } from "@/app/components/MetricCard";
import { HolographicChart } from "@/app/components/HolographicChart";
import { NeonBadge } from "@/app/components/NeonBadge";
import { ThreeDCard } from "@/app/components/ThreeDCard";
import { ChatBot } from "@/app/components/ChatBot";
import {
  Package,
  MapPin,
  AlertTriangle,
  Tag,
  Activity,
  BarChart3,
  Zap,
  Radio
} from "lucide-react";

interface InventoryItem {
  location: string;
  item: string;
  total_quantity_needed: number;
}

interface PriorityItem {
  location: string;
  critical_alert_count: number;
}

interface ChartDataPoint {
  location: string;
  [key: string]: string | number;
}

interface ApiResponse {
  inventory: InventoryItem[];
  priorities: PriorityItem[];
}

export default function Home() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [priorities, setPriorities] = useState<PriorityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/data')
      .then(res => {
        if (!res.ok) throw new Error(`Server Error: ${res.status}`);
        return res.json();
      })
      .then((data: ApiResponse) => {
        if (!data || typeof data !== 'object') {
          throw new Error("Received invalid data from server");
        }
        setInventory(Array.isArray(data.inventory) ? data.inventory.map(item => ({
          ...item,
          total_quantity_needed: Number(item.total_quantity_needed)
        })) : []);
        setPriorities(Array.isArray(data.priorities) ? data.priorities.map(item => ({
          ...item,
          critical_alert_count: Number(item.critical_alert_count)
        })) : []);
        setLoading(false);
      })
      .catch(err => {
        console.error("Fetch failed:", err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  // Prepare Data
  const resourceMap: { [key: string]: { [key: string]: number } } = {};
  const allItems = new Set<string>();

  inventory.forEach(item => {
    if (!resourceMap[item.location]) {
      resourceMap[item.location] = {};
    }
    resourceMap[item.location][item.item] = (resourceMap[item.location][item.item] || 0) + item.total_quantity_needed;
    allItems.add(item.item);
  });

  const resourceData: ChartDataPoint[] = Object.entries(resourceMap).map(([location, items]) => ({
    location,
    ...items
  }));

  const criticalAlerts = inventory.slice(0, 6);
  const totalResources = inventory.reduce((sum, item) => sum + item.total_quantity_needed, 0);
  const totalCriticalAlerts = priorities.reduce((sum, p) => sum + p.critical_alert_count, 0);

  // Animations
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        when: "beforeChildren"
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring" as const,
        stiffness: 100
      }
    }
  };

  // Clock State
  const [time, setTime] = useState<string>("");

  useEffect(() => {
    setTime(new Date().toLocaleTimeString());
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);



  return (
    <main className="min-h-screen p-6 lg:p-10 relative z-10">
      {/* Navigation */}
      <motion.nav
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="flex items-center justify-between mb-12 border-b border-white/5 pb-6 backdrop-blur-sm"
      >
        <div className="flex items-center gap-4">
          <div className="relative w-12 h-12 flex items-center justify-center bg-cyan-500/10 rounded-xl border border-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.3)]">
            <Radio className="text-cyan-400 animate-pulse" />
            <div className="absolute inset-0 border border-cyan-500/30 rounded-xl blur-sm" />
          </div>
          <div>
            <h1 className="text-3xl font-bold font-rajdhani text-white tracking-widest uppercase">
              Relief<span className="text-cyan-400">Mesh</span>
            </h1>
            <p className="text-xs text-cyan-200/50 tracking-[0.2em] font-medium">DISASTER INTELLIGENCE UNIT</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <NeonBadge color="green" className="animate-pulse">System Online</NeonBadge>
          <div className="text-right hidden md:block">
            <p className="text-xs text-slate-500 font-mono min-w-[80px]">{time}</p>
            <p className="text-xs text-cyan-500/70 font-mono">LAT: 28.6139° N | LNG: 77.2090° E</p>
          </div>
        </div>
      </motion.nav>

      {/* Main Content */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-8xl mx-auto space-y-8"
      >
        {/* Header Text */}
        <motion.div variants={itemVariants} className="mb-8">
          <h2 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-200 to-slate-400 font-rajdhani mb-2">
            COMMAND CENTER
          </h2>
          <p className="text-slate-400 max-w-2xl text-lg font-light leading-relaxed">
            Real-time logistics monitoring and artificial intelligence analysis of disaster zones.
          </p>
        </motion.div>

        {loading && (
          <div className="flex flex-col items-center justify-center h-96 gap-4">
            <div className="w-16 h-16 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin" />
            <p className="text-cyan-400 font-rajdhani text-xl animate-pulse">ESTABLISHING DATALINK...</p>
          </div>
        )}

        {error && (
          <div className="p-8 border border-red-500/50 bg-red-500/10 rounded-2xl text-center">
            <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-2xl font-rajdhani font-bold text-red-500">CONNECTION FAILURE</h3>
            <p className="text-red-300 mt-2">{error}</p>
          </div>
        )}

        {!loading && !error && (
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
            }}
            className="space-y-8"
          >
            {/* KPI Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <motion.div variants={itemVariants}>
                <MetricCard
                  label="Resources Deployed"
                  value={totalResources}
                  unit="UNITS"
                  icon={<Package size={24} />}
                  trend={12}
                />
              </motion.div>
              <motion.div variants={itemVariants}>
                <MetricCard
                  label="Active Zones"
                  value={new Set(inventory.map(i => i.location)).size}
                  icon={<MapPin size={24} />}
                  trend={-5}
                />
              </motion.div>
              <motion.div variants={itemVariants}>
                <MetricCard
                  label="Critical Alerts"
                  value={totalCriticalAlerts}
                  icon={<AlertTriangle size={24} />}
                  trend={8}
                />
              </motion.div>
              <motion.div variants={itemVariants}>
                <MetricCard
                  label="Categories"
                  value={new Set(inventory.map(i => i.item)).size}
                  icon={<Tag size={24} />}
                />
              </motion.div>
            </div>

            {/* Charts Section - Full Width Rows */}
            <div className="grid grid-cols-1 gap-8">
              {/* Crisis Intensity */}
              <motion.div variants={itemVariants} className="w-full">
                <HolographicChart
                  title="CRISIS INTENSITY"
                  subtitle="Critical alerts per location (Higher is more severe)"
                  icon={<Zap />}
                  color="red"
                  className="h-[600px]"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={priorities} margin={{ top: 20, right: 30, left: 40, bottom: 120 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" vertical={false} />
                      <XAxis
                        dataKey="location"
                        tick={{ fontSize: 12, fill: '#e2e8f0', fontFamily: 'var(--font-rajdhani)', fontWeight: 600, letterSpacing: '0.05em' }}
                        angle={-45}
                        textAnchor="end"
                        height={100}
                        interval={0}
                        tickMargin={10}
                        tickFormatter={(value) => value.length > 25 ? `${value.substring(0, 25)}...` : value}
                      />
                      <YAxis tick={{ fontSize: 11, fill: '#94a3b8', fontFamily: 'var(--font-rajdhani)' }} />
                      <Tooltip
                        wrapperStyle={{ zIndex: 1000 }}
                        allowEscapeViewBox={{ x: true, y: true }}
                        isAnimationActive={false}
                        cursor={{ fill: 'rgba(239, 68, 68, 0.1)' }}
                        content={({ active, payload, label }) => {
                          if (active && payload && payload.length) {
                            return (
                              <div className="bg-slate-900/90 border border-red-500/30 rounded-lg p-3 backdrop-blur-md shadow-xl">
                                <p className="text-white font-bold font-rajdhani mb-1">{label}</p>
                                <p className="text-red-400 text-sm">
                                  Critical Alerts: <span className="font-bold text-white ml-1">{payload[0].value}</span>
                                </p>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Bar dataKey="critical_alert_count" name="Critical Alerts" radius={[4, 4, 0, 0]}>
                        {priorities.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={['#ef4444', '#f97316', '#eab308'][index % 3]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </HolographicChart>
              </motion.div>

              {/* Resource Distribution */}
              <motion.div variants={itemVariants} className="w-full">
                <HolographicChart
                  title="RESOURCE VISIBILITY"
                  subtitle="Detailed breakdown of resources by location"
                  icon={<BarChart3 />}
                  color="purple"
                  className="h-[600px]"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={resourceData} margin={{ top: 20, right: 30, left: 40, bottom: 120 }}>
                      <defs>
                        <linearGradient id="colorBlankets" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#06b6d4" stopOpacity={1} />
                          <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.6} />
                        </linearGradient>
                        <linearGradient id="colorFlashlights" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#eab308" stopOpacity={1} />
                          <stop offset="95%" stopColor="#eab308" stopOpacity={0.6} />
                        </linearGradient>
                        <linearGradient id="colorFoodPackets" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#f97316" stopOpacity={1} />
                          <stop offset="95%" stopColor="#f97316" stopOpacity={0.6} />
                        </linearGradient>
                        <linearGradient id="colorMedicine" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#ef4444" stopOpacity={1} />
                          <stop offset="95%" stopColor="#ef4444" stopOpacity={0.6} />
                        </linearGradient>
                        <linearGradient id="colorMosquitoNets" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#14b8a6" stopOpacity={1} />
                          <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.6} />
                        </linearGradient>
                        <linearGradient id="colorLentils" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#f97316" stopOpacity={1} />
                          <stop offset="95%" stopColor="#f97316" stopOpacity={0.6} />
                        </linearGradient>
                        <linearGradient id="colorFood" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#22c55e" stopOpacity={1} />
                          <stop offset="95%" stopColor="#22c55e" stopOpacity={0.6} />
                        </linearGradient>
                        <linearGradient id="colorRice" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#22c55e" stopOpacity={1} />
                          <stop offset="95%" stopColor="#22c55e" stopOpacity={0.6} />
                        </linearGradient>
                        <linearGradient id="colorTents" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#d946ef" stopOpacity={1} />
                          <stop offset="95%" stopColor="#d946ef" stopOpacity={0.6} />
                        </linearGradient>
                        <linearGradient id="colorWater" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#94a3b8" stopOpacity={1} />
                          <stop offset="95%" stopColor="#94a3b8" stopOpacity={0.6} />
                        </linearGradient>
                      </defs>

                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" vertical={false} />
                      <XAxis
                        dataKey="location"
                        tick={{ fontSize: 12, fill: '#e2e8f0', fontFamily: 'var(--font-rajdhani)', fontWeight: 600, letterSpacing: '0.05em' }}
                        angle={-45}
                        textAnchor="end"
                        height={100}
                        interval={0}
                        tickMargin={10}
                        tickFormatter={(value) => value.length > 25 ? `${value.substring(0, 25)}...` : value}
                      >
                        <Label value="Location" offset={0} position="insideBottom" fill="#475569" style={{ fontFamily: 'var(--font-rajdhani)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em' }} />
                      </XAxis>
                      <YAxis tick={{ fontSize: 11, fill: '#94a3b8', fontFamily: 'var(--font-rajdhani)' }}>
                        <Label value="Total Quantity" angle={-90} position="insideLeft" fill="#64748b" style={{ fontFamily: 'var(--font-rajdhani)', fontSize: '12px' }} />
                      </YAxis>
                      <Tooltip
                        wrapperStyle={{ zIndex: 1000 }}
                        allowEscapeViewBox={{ x: true, y: true }}
                        isAnimationActive={false}
                        cursor={{ fill: 'rgba(168, 85, 247, 0.1)' }}
                        content={({ active, payload, label }) => {
                          if (active && payload && payload.length) {
                            // Sort payload by value descending for better readability
                            const sortedPayload = [...payload].sort((a: any, b: any) => b.value - a.value);
                            const total = sortedPayload.reduce((sum: number, entry: any) => sum + (Number(entry.value) || 0), 0);

                            return (
                              <div className="bg-white rounded-md p-3 shadow-[0_2px_10px_rgba(0,0,0,0.2)] min-w-[200px] border border-slate-100">
                                <p className="text-slate-900 font-bold text-sm mb-2">{label}</p>
                                <div className="space-y-1">
                                  {sortedPayload.map((entry: any, index: number) => (
                                    <div key={index} className="flex justify-between items-center text-xs">
                                      <div className="flex items-center gap-2">
                                        <div className="w-3 h-3 rounded-[2px]" style={{ backgroundColor: entry.color }} />
                                        <span className="text-slate-500">{entry.name}:</span>
                                      </div>
                                      <span className="text-slate-900 font-medium ml-4">{Number(entry.value).toLocaleString()}</span>
                                    </div>
                                  ))}
                                </div>
                                <div className="mt-2 pt-2 border-t border-slate-100 flex justify-between items-center text-xs text-slate-900 font-bold">
                                  <span>Total:</span>
                                  <span>{total.toLocaleString()}</span>
                                </div>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Legend
                        verticalAlign="top"
                        align="right"
                        wrapperStyle={{ paddingBottom: '20px', fontSize: '12px', fontFamily: 'var(--font-rajdhani)', color: '#94a3b8' }}
                        iconType="square"
                        iconSize={10}
                      />
                      {Array.from(allItems).map((item, index) => {
                        // Neon Palette matching the reference image style
                        const colorMap: { [key: string]: string } = {
                          "Blankets": "#06b6d4",     // Cyan
                          "Flashlight": "#eab308",   // Yellow/Gold
                          "Flashlights": "#eab308",
                          "Food": "#f97316",         // Orange
                          "Food Packets": "#f97316",
                          "Lentils": "#f97316",      // Orange 
                          "Medicine": "#ef4444",     // Red
                          "Mosquito Nets": "#14b8a6", // Teal/Green
                          "Rice": "#22c55e",         // Green
                          "Tents": "#d946ef",        // Magenta
                          "Water": "#94a3b8"         // Grey
                        };
                        const color = colorMap[item] || '#cbd5e1';
                        // Construct gradient ID based on item name (sanitized)
                        const gradientId = `color${item.replace(/\s+/g, '')}`;
                        // Fallback to solid color if gradient not defined, but we defined main ones
                        const fill = `url(#${gradientId})`;

                        return (
                          <Bar
                            key={item}
                            dataKey={item}
                            stackId="resources"
                            fill={color}
                            radius={[0, 0, 0, 0]}
                            barSize={60}
                            animationDuration={1500}
                            style={{ fill: fill }}
                          >

                          </Bar>
                        );
                      })}
                    </BarChart>
                  </ResponsiveContainer>
                </HolographicChart>
              </motion.div>
            </div>

            {/* Critical Alerts Rows */}
            <motion.div variants={itemVariants} className="perspective-1000">
              <ThreeDCard className="min-h-0" glowColor="rgba(239, 68, 68, 0.3)">
                <div className="flex items-center gap-3 mb-6">
                  <Activity className="text-red-500 animate-pulse" />
                  <h3 className="text-xl font-bold font-rajdhani text-white">PRIORITY ALERTS</h3>
                  <div className="flex-1 h-[1px] bg-gradient-to-r from-red-500/50 to-transparent" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {criticalAlerts.length === 0 ? (
                    <p className="text-slate-500 italic">No critical alerts detected.</p>
                  ) : (
                    criticalAlerts.map((item, idx) => (
                      <div key={idx} className="relative group overflow-hidden rounded-lg bg-red-500/5 border border-red-500/20 p-4 transition-all hover:bg-red-500/10 hover:border-red-500/40">
                        <div className="absolute top-0 right-0 p-2 opacity-50">
                          <AlertTriangle size={40} className="text-red-900/20" />
                        </div>
                        <div className="relative z-10">
                          <div className="flex justify-between items-start mb-2">
                            <NeonBadge color="red" className="text-[10px] py-0 px-1.5">CRITICAL</NeonBadge>
                            <span className="text-xs text-red-400 font-mono">#{String(idx + 1).padStart(3, '0')}</span>
                          </div>
                          <h4 className="text-lg font-bold font-rajdhani text-white mb-1">{item.location}</h4>
                          <p className="text-sm text-slate-400">
                            Required: <span className="text-red-300 font-medium">{item.total_quantity_needed} {item.item}</span>
                          </p>
                        </div>
                        <div className="absolute bottom-0 left-0 h-1 bg-red-500 w-full transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300" />
                      </div>
                    ))
                  )}
                </div>
              </ThreeDCard>
            </motion.div>
          </motion.div>
        )}
      </motion.div>

      <ChatBot dataContext={{ inventory, priorities }} />
    </main>
  );
}