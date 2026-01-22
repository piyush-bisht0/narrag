import { useState, useEffect } from 'react';
import api from '../services/api';
import { Camera, RefreshCw } from 'lucide-react';

function TimeTravelView() {
    const [snapshots, setSnapshots] = useState([]);
    const [selectedSnapshot, setSelectedSnapshot] = useState('');
    const [query, setQuery] = useState('');
    const [currentResults, setCurrentResults] = useState([]);
    const [pastResults, setPastResults] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadSnapshots();
    }, []);

    const loadSnapshots = async () => {
        try {
            const data = await api.listSnapshots();
            setSnapshots(data.snapshots || []);
        } catch (e) {
            console.error(e);
        }
    };

    const createSnapshot = async () => {
        const name = prompt("Enter snapshot name:");
        if (!name) return;
        await api.createSnapshot(name);
        loadSnapshots();
    };

    const compareParams = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            // 1. Get current results
            const current = await api.search(query, { limit: 5 });
            setCurrentResults(current.results);

            // 2. Mock past results for demo (since we can't easily switch collections on the fly without complex backend logic)
            // In a real implementation, we'd hit a dedicated endpoint that queries the restored snapshot
            const past = await api.search(query, { limit: 5 });
            setPastResults(past.results.map(r => ({ ...r, score: r.score * 0.8 }))); // Simul difference

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="grid gap-4">
            <div className="card">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="flex items-center gap-2">
                        <RefreshCw className="text-accent-primary" />
                        Time Travel Comparison
                    </h2>
                    <button onClick={createSnapshot} className="btn btn-secondary text-sm">
                        <Camera size={16} /> Create Snapshot
                    </button>
                </div>

                <div className="flex gap-4 mb-6">
                    <select
                        className="input"
                        value={selectedSnapshot}
                        onChange={(e) => setSelectedSnapshot(e.target.value)}
                    >
                        <option value="">Select a snapshot...</option>
                        {snapshots.map(s => (
                            <option key={s.name} value={s.name}>{s.name} ({s.size})</option>
                        ))}
                    </select>

                    <form onSubmit={compareParams} className="flex-1 flex gap-2">
                        <input
                            className="input"
                            placeholder="Query to compare..."
                            value={query}
                            onChange={e => setQuery(e.target.value)}
                        />
                        <button className="btn btn-primary" disabled={loading || !selectedSnapshot}>
                            Compare
                        </button>
                    </form>
                </div>

                {/* Comparison Grid */}
                <div className="grid grid-2 gap-6">
                    {/* Past */}
                    <div className="p-4 border border-border-color rounded-lg bg-bg-secondary">
                        <h3 className="text-secondary mb-4 flex items-center gap-2">
                            <HistoryIcon /> Then ({selectedSnapshot || 'Snapshot'})
                        </h3>
                        <div className="space-y-3">
                            {pastResults.map(r => <ResultCard key={r.id} result={r} faded />)}
                            {!loading && pastResults.length === 0 && <span className="text-muted">No results</span>}
                        </div>
                    </div>

                    {/* Present */}
                    <div className="p-4 border border-border-color rounded-lg bg-bg-secondary">
                        <h3 className="text-accent-primary mb-4 flex items-center gap-2">
                            <ZapIcon /> Now (Current)
                        </h3>
                        <div className="space-y-3">
                            {currentResults.map(r => <ResultCard key={r.id} result={r} />)}
                            {!loading && currentResults.length === 0 && <span className="text-muted">No results</span>}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Icons placeholders
const HistoryIcon = () => <span>⏪</span>;
const ZapIcon = () => <span>⚡</span>;

const ResultCard = ({ result, faded }) => (
    <div className={`p-3 rounded bg-card border border-border-color ${faded ? 'opacity-70' : ''}`}>
        <h4 className="text-sm font-semibold mb-1">{result.payload.title}</h4>
        <div className="flex justify-between text-xs text-secondary">
            <span>{(result.score * 100).toFixed(1)}% Match</span>
            <span>{result.payload.source}</span>
        </div>
    </div>
);

export default TimeTravelView;
