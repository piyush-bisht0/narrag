import React from 'react';
import { GitCommit, AlertTriangle, ArrowRight, Zap, Play } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip as ReTooltip, ResponsiveContainer } from 'recharts';

const MutationTimeline = ({ data }) => {
    if (!data) return null;

    const { original_narrative, mutations, mutation_timeline, hotspot_alert } = data;

    return (
        <div className="grid gap-6">
            {hotspot_alert && (
                <div className="card border-l-4 border-error bg-error/10">
                    <div className="flex items-center gap-2 text-error font-bold mb-1">
                        <AlertTriangle size={20} />
                        COORDINATED NARRATIVE DETECTED
                    </div>
                    <p className="text-sm opacity-80">
                        High frequency pattern mutations detected ({mutations.length} variants).
                        This suggests an active evolution or manipulation campaign.
                    </p>
                </div>
            )}

            {/* Original vs Latest */}
            <div className="grid grid-2">
                <div className="card bg-surface-2 border-primary/20">
                    <div className="text-xs uppercase tracking-wider text-secondary mb-2">Original Seed</div>
                    <h3 className="text-lg font-bold mb-2">"{original_narrative.framing}"</h3>
                    <div className="tag tag-primary mb-3">Tone: {original_narrative.tone}</div>
                    <p className="text-sm opacity-80 italic">"{original_narrative.text}"</p>
                </div>

                <div className="card bg-surface-2">
                    <div className="text-xs uppercase tracking-wider text-secondary mb-2">Mutation Velocity</div>
                    <div className="h-32 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={mutation_timeline}>
                                <XAxis dataKey="date" hide />
                                <YAxis hide />
                                <ReTooltip
                                    contentStyle={{ background: '#1a1a1a', border: '1px solid #333' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="count"
                                    stroke="#ec4899"
                                    strokeWidth={3}
                                    dot={{ fill: '#ec4899' }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Timeline */}
            <div className="relative border-l-2 border-white/10 ml-4 pl-8 space-y-8 py-4">
                {mutations.map((mut, idx) => (
                    <div key={idx} className="relative">
                        {/* Dot */}
                        <div className={`absolute -left-[41px] top-4 w-5 h-5 rounded-full border-4 border-background ${mut.severity > 7 ? 'bg-error' : 'bg-primary'
                            }`} />

                        <div className="card card-glass group hover:bg-white/5 transition-colors">
                            <div className="flex justify-between items-start mb-2">
                                <div className="flex items-center gap-2">
                                    <span className={`tag ${mut.severity > 7 ? 'tag-error' : 'tag-secondary'}`}>
                                        {mut.type}
                                    </span>
                                    <span className="text-xs text-secondary">
                                        {new Date(mut.timestamp * 1000).toLocaleDateString()}
                                    </span>
                                </div>
                                <div className="flex items-center gap-1 text-xs font-mono opacity-50">
                                    <ActivityIcon score={mut.severity} />
                                    SEV: {mut.severity}/10
                                </div>
                            </div>

                            <p className="text-sm font-medium mb-3 text-white/90">
                                <span className="opacity-50 mr-2">Explanation:</span>
                                {mut.explanation}
                            </p>

                            <div className="bg-black/20 p-3 rounded text-sm text-secondary italic border-l-2 border-primary/20">
                                "{mut.variant_text}"
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const ActivityIcon = ({ score }) => {
    if (score > 7) return <Zap size={14} className="text-error" />;
    return <GitCommit size={14} />;
}

export default MutationTimeline;
