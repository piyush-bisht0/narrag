import { useState, useEffect } from 'react';
import api from '../services/api';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Database, Activity, Archive, Play, RefreshCw } from 'lucide-react';

function MemoryDashboard() {
    const [stats, setStats] = useState(null);
    const [ingestionStatus, setIngestionStatus] = useState(null);

    useEffect(() => {
        loadData();
        const interval = setInterval(loadData, 5000);
        return () => clearInterval(interval);
    }, []);

    const loadData = async () => {
        const [s, i] = await Promise.all([
            api.getMemoryStats(),
            api.getIngestionStatus()
        ]);
        setStats(s);
        setIngestionStatus(i);
    };

    const triggerIngest = async () => {
        await api.triggerIngestion(true); // Skip LLM for speed in demo
        loadData(); // Reload immediately to show running status
    };

    const runDecay = async () => {
        if (confirm("Run decay simulation? This will fade old memories.")) {
            await api.runDecay();
            loadData();
        }
    };

    if (!stats) return <div className="loading"><div className="spinner" /></div>;

    return (
        <div className="grid gap-6">
            {/* Stats Overview */}
            <div className="grid grid-4 gap-4">
                <StatCard
                    icon={Database}
                    label="Total Memories"
                    value={stats.total_points}
                    color="text-info"
                />
                <StatCard
                    icon={Activity}
                    label="Active"
                    value={stats.active}
                    color="text-success"
                />
                <StatCard
                    icon={Archive}
                    label="Faded"
                    value={stats.faded}
                    color="text-secondary"
                />
                <StatCard
                    icon={RefreshCw}
                    label="Variants"
                    value={stats.variants}
                    color="text-warning"
                />
            </div>

            <div className="grid grid-2 gap-6">
                {/* Actions */}
                <div className="card">
                    <h3 className="mb-4">System Controls</h3>
                    <div className="flex gap-4">
                        <button
                            onClick={triggerIngest}
                            disabled={ingestionStatus?.running}
                            className={`btn ${ingestionStatus?.running ? 'btn-secondary' : 'btn-primary'}`}
                        >
                            <Play size={16} />
                            {ingestionStatus?.running ? 'Ingesting...' : 'Run Ingestion (Fast)'}
                        </button>
                        <button onClick={runDecay} className="btn btn-secondary">
                            <Archive size={16} /> Run Decay Sim
                        </button>
                    </div>

                    {ingestionStatus?.last_run && (
                        <div className="mt-4 text-sm text-secondary">
                            Last run: {new Date(ingestionStatus.last_run).toLocaleString()} <br />
                            New items: {ingestionStatus.last_stats?.new || 0}
                        </div>
                    )}
                </div>

                {/* Source Distribution */}
                <div className="card">
                    <h3 className="mb-4">Top Sources</h3>
                    <div className="space-y-3">
                        {Object.entries(stats.sources)
                            .sort(([, a], [, b]) => b - a)
                            .slice(0, 5)
                            .map(([source, count]) => (
                                <div key={source} className="flex justify-between text-sm">
                                    <span>{source}</span>
                                    <span className="text-secondary">{count}</span>
                                </div>
                            ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

const StatCard = ({ icon: Icon, label, value, color }) => (
    <div className="card text-center p-4">
        <div className={`inline-flex p-3 rounded-full bg-tertiary mb-3 ${color}`}>
            <Icon size={24} />
        </div>
        <div className="text-2xl font-bold mb-1">{value}</div>
        <div className="text-sm text-secondary">{label}</div>
    </div>
);

export default MemoryDashboard;
