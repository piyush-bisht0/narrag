import React from 'react';
import { GitBranch, ArrowRight, Calendar, AlertCircle } from 'lucide-react';

const OutcomeSimulator = ({ outcomes, prediction }) => {
    if (!outcomes || outcomes.length === 0) return null;

    return (
        <div className="card border-l-4 border-warning bg-warning/5 mt-6">
            <div className="flex items-start gap-4 mb-4">
                <div className="p-2 bg-warning/20 rounded-lg text-warning">
                    <GitBranch size={24} />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        Predictive Outcome Model
                        <span className="tag tag-warning text-xs">Beta</span>
                    </h3>
                    <p className="text-secondary text-sm mt-1">
                        Based on {outcomes.length} historical precedents matching this narrative pattern.
                    </p>
                </div>
            </div>

            {/* Prediction Summary */}
            <div className="bg-black/40 p-4 rounded-lg border border-warning/20 mb-6">
                <div className="text-warning text-xs font-bold uppercase tracking-wider mb-2">
                    Forecast
                </div>
                <p className="text-lg font-medium text-white/90">
                    "{prediction}"
                </p>
            </div>

            {/* Historical Chains */}
            <div className="space-y-4">
                <div className="text-xs uppercase tracking-wider text-secondary">
                    Evidence Chains (Historical Data)
                </div>

                {outcomes.map((chain, idx) => (
                    <div key={idx} className="relative pl-6 border-l border-white/10 pb-2">
                        {/* Source (Historical) */}
                        <div className="mb-4 relative">
                            <div className="absolute -left-[29px] top-1 w-3 h-3 rounded-full bg-secondary" />
                            <div className="text-xs text-secondary mb-1 flex items-center gap-2">
                                <Calendar size={12} />
                                {new Date(chain.source_narrative.timestamp * 1000).toLocaleDateString()}
                                <span className="opacity-50">Precedent detected</span>
                            </div>
                            <div className="font-medium text-white/80">
                                "{chain.source_narrative.title || "Untitled Narrative"}"
                            </div>
                            <div className="text-sm opacity-60 italic mt-1">
                                {chain.source_narrative.framing}
                            </div>
                        </div>

                        {/* Arrow */}
                        <div className="absolute left-[10px] top-[40px] bottom-[20px] w-px bg-gradient-to-b from-white/0 via-warning/50 to-white/0" />

                        {/* Outcome (Future relative to source) */}
                        <div className="ml-4 space-y-3">
                            {chain.outcomes.map((outcome, oIdx) => (
                                <div key={oIdx} className="card card-glass text-sm">
                                    <div className="flex justify-between items-start mb-1 text-warning">
                                        <span className="flex items-center gap-1 font-bold text-xs uppercase">
                                            <ArrowRight size={12} />
                                            Consequence
                                        </span>
                                        <span className="text-xs opacity-70">
                                            {new Date(outcome.timestamp * 1000).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <div className="font-medium mb-1">{outcome.title}</div>
                                    <div className="opacity-70 text-xs">
                                        "{outcome.text}"
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default OutcomeSimulator;
