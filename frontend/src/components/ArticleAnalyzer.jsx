import { useState } from 'react';
import { Search, ArrowRight, Activity, GitBranch, History, Network } from 'lucide-react';
import api from '../services/api';
import MutationTimeline from './MutationTimeline';
import OutcomeSimulator from './OutcomeSimulator';

function ArticleAnalyzer() {
    const [activeTab, setActiveTab] = useState('standard'); // 'standard' | 'mutation'
    const [query, setQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState(null);
    const [mutationResults, setMutationResults] = useState(null);
    const [error, setError] = useState(null);

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!query.trim()) return;

        setLoading(true);
        setError(null);

        try {
            if (activeTab === 'standard') {
                setResults(null);
                const data = await api.fullPipeline(query, { topK: 5 });
                setResults(data);
            } else {
                setMutationResults(null);
                const data = await api.findMutations(null, query);
                setMutationResults(data);
            }
        } catch (err) {
            setError('Failed to analyze. Ensure backend is running.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="grid gap-4">
            <div className="card">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">Narrative Engine</h2>

                    <div className="flex bg-surface-2 p-1 rounded-lg">
                        <button
                            onClick={() => setActiveTab('standard')}
                            className={`px-3 py-1 text-sm rounded-md transition-all ${activeTab === 'standard' ? 'bg-primary text-white shadow' : 'text-secondary hover:text-white'}`}
                        >
                            Standard Analysis
                        </button>
                        <button
                            onClick={() => setActiveTab('mutation')}
                            className={`px-3 py-1 text-sm rounded-md transition-all flex items-center gap-1 ${activeTab === 'mutation' ? 'bg-primary text-white shadow' : 'text-secondary hover:text-white'}`}
                        >
                            <Network size={14} />
                            Mutation History
                        </button>
                    </div>
                </div>

                <form onSubmit={handleSearch} className="flex gap-2">
                    <input
                        type="text"
                        className="input"
                        placeholder={activeTab === 'standard' ? "Use semantic search..." : "Analyze narrative evolution..."}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? <div className="spinner w-4 h-4" /> : <Search size={18} />}
                        Analyze
                    </button>
                </form>
            </div>

            {/* Standard Results */}
            {activeTab === 'standard' && results && (
                <div className="fade-in grid gap-4">
                    {/* Outcome Simulator (Predictive Model) */}
                    {results.outcomes && results.outcomes.length > 0 && (
                        <OutcomeSimulator
                            outcomes={results.outcomes}
                            prediction={results.prediction_summary || "Insufficient data for prediction."}
                        />
                    )}

                    <div className="card">
                        <h3 className="mb-4">Pattern Matches</h3>
                        <div className="grid grid-2">
                            {results.results.map((result, idx) => (
                                <div key={idx} className="card card-glass">
                                    <div className="flex justify-between items-start mb-2">
                                        <span className="text-secondary text-sm">
                                            {new Date(result.payload.timestamp * 1000).toLocaleDateString()}
                                        </span>
                                        <span className="tag tag-primary">
                                            Score: {(result.score * 100).toFixed(0)}%
                                        </span>
                                    </div>
                                    <h4 className="mb-2 font-bold">{result.payload.title}</h4>
                                    <p className="text-sm opacity-80 mb-2 line-clamp-3">{result.payload.text}</p>
                                    <div className="flex flex-wrap gap-2">
                                        {result.payload.tags?.slice(0, 3).map(tag => (
                                            <span key={tag} className="tag text-xs">{tag}</span>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Mutation Results */}
            {activeTab === 'mutation' && mutationResults && (
                <div className="fade-in">
                    <MutationTimeline data={mutationResults} />
                </div>
            )}

            {error && <div className="card text-error bg-error/10 border border-error/50">{error}</div>}
        </div>
    );
}

export default ArticleAnalyzer;
