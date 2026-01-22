# Agents Module Configuration

# Mutation Detection
MUTATION_SIBLING_LIMIT = 5
MUTATION_DESCENDANT_LIMIT = 10

# Outcome Tracing
OUTCOME_HISTORICAL_CUTOFF_DAYS = 90
OUTCOME_FORWARD_WINDOW_START_DAYS = 7
OUTCOME_FORWARD_WINDOW_END_DAYS = 120

# Evolution Analysis
EVOLUTION_WINDOWS = {
    "T0": 180,  # 6 months ago
    "T1": 90,   # 3 months ago
    "T2": 30,   # 1 month ago
    "T3": 0,    # Current
}

# Dominance Thresholds
DOMINANT_PREVALENCE_THRESHOLD = 0.4
RISING_VELOCITY_THRESHOLD = 2.0
ECHO_CHAMBER_DIVERSITY_THRESHOLD = 0.3
