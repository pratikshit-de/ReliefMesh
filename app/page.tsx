"use client";
import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// 1. Define the shape of our data
interface ReliefData {
  location: string;
  item: string;
  total_quantity_needed: number;
  critical_alert_count?: number; // Optional because not all rows might have it
}

export default function Home() {
  // 2. Tell useState that this is an array of ReliefData
  const [data, setData] = useState<ReliefData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/data')
      .then(res => res.json())
      .then(fetchedData => {
        setData(fetchedData);
        setLoading(false);
      })
      .catch(err => console.error(err));
  }, []);

  if (loading) return <div className="p-10 text-xl font-bold">Loading Relief Data...</div>;

  return (
    <main className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-6xl mx-auto">
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900">ReliefMesh 🇮🇳</h1>
          <p className="text-slate-600 mt-2">Real-time Disaster Logistics Dashboard</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Chart Card */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h2 className="text-xl font-semibold mb-4">Resource Gap (Live)</h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data}>
                  <XAxis dataKey="location" tick={{fontSize: 12}} />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="total_quantity_needed" fill="#3b82f6" name="Units Needed" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Stats Card */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h2 className="text-xl font-semibold mb-4">Critical Alerts</h2>
            <div className="space-y-4">
              {data.slice(0, 5).map((item, idx) => (
                <div key={idx} className="flex justify-between items-center p-3 bg-red-50 rounded-lg border border-red-100">
                  <div>
                    <span className="font-bold text-slate-800">{item.location}</span>
                    <p className="text-sm text-slate-500">Missing: {item.item}</p>
                  </div>
                  <span className="px-3 py-1 bg-red-500 text-white text-xs font-bold rounded-full">
                    CRITICAL
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}