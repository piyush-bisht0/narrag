import { useState, useEffect } from 'react';
import api from '../services/api';
import { Network, Users, ArrowRight } from 'lucide-react';

function NarrativeExplorer() {
    const [families, setFamilies] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadFamilies();
    }, []);

    const loadFamilies = async () => {
        try {
            const data = await api.getFamilies(2, false);
            setFamilies(data.families);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="loading"><div className="spinner" /></div>;

    return (
        <div className="grid gap-4">
            <div className="card">
                <h2 className="mb-4 flex items-center gap-2">
                    <Network className="text-accent-primary" />
                    Narrative Families
                </h2>
                <p className="text-secondary mb-4">
                    Clustered narrative patterns sorted by total reinforcement count.
                </p>

                <div className="grid gap-4">
                    {families.map((family, idx) => (
                        <div key={idx} className="card card-glass">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-xl font-bold mb-1 flex items-center gap-2">
                                        {family.tag}
                                        <span className="tag tag-primary text-sm font-normal">
                                            {family.size} narratives
                                        </span>
                                    </h3>
                                    <div className="text-secondary text-sm flex gap-4">
                                        <span>Avg Reinforcement: {family.avg_reinforcement.toFixed(1)}</span>
                                        {family.anchor_count > 0 && (
                                            <span className="text-success flex items-center gap-1">
                                                ● {family.anchor_count} Anchors
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="text-2xl font-bold text-accent-primary">
                                    {family.total_reinforcement}
                                    <span className="text-xs text-secondary block text-right">impact score</span>
                                </div>
                            </div>

                            {/* Family Members Preview */}
                            <div className="space-y-2">
                                {family.members.slice(0, 3).map(member => (
                                    <div key={member.id} className="flex items-center gap-2 text-sm p-2 bg-tertiary rounded">
                                        {member.is_anchor && <span title="Anchor Point">⚓</span>}
                                        <span className="flex-1 truncate">{member.title}</span>
                                        <span className="text-secondary text-xs">x{member.reinforcement}</span>
                                    </div>
                                ))}

                                {family.members.length > 3 && (
                                    <button className="btn btn-ghost btn-sm w-full mt-2">
                                        Show {family.members.length - 3} more <ArrowRight size={14} />
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}

                    {families.length === 0 && (
                        <div className="text-center py-8 text-secondary">
                            No narrative families found. Try ingesting more data.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default NarrativeExplorer;
