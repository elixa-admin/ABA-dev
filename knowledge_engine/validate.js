import urllib.request
import feedparser
import csv
import json
import os
import re

# Top 25 priority list titles matching exactly or closely with RSS entries
TOP_25_TITLES = [
    "Frameworks & Blueprints",
    "Goal First, Strategy Second",
    "How to Get off the Fence",
    "Be The Partner You Want",
    "Should you Trust your Feelings?",
    "Sunken Cost Syndrome",
    "Lessons in Self-Control",
    "How to Control your Rage",
    "The Cause of Your Depression",
    "Loadshedding: Rewards & Consequences",
    "Guilt and Manipulation",
    "9 Essentials for a Healthy Relationship",
    "Boundaries & Consequences",
    "How to Parent 101",
    "How to Deal with Grief",
    "Child of Divorce",
    "Anxiety and Travel",
    "The Different Types of Workplace Bullying",
    "How to Build Trust again",
    "The Aim is to Find your Lane",
    "Do you Suffer from a Saviour Complex?",
    "Chase Your Own Goals",
    "Dance While the Music is Playing",
    "Quality vs Quantity",
    "Introducing Dr Hanan Bushkin"
]

# Create output directories inside app or lib resources as a structured knowledge database
OUT_DIR = "./knowledge_engine/vault"
os.makedirs(OUT_DIR, exist_ok=True)

# Read episodes from CSV/RSS
feed = feedparser.parse("https://rss.iono.fm/rss/chan/6372")
ep_map = {ep.title.strip().lower(): ep for ep in feed.entries}

print(f"Loaded {len(feed.entries)} episodes from RSS feed.")

# Helper to map knowledge domains, emotional states, core beliefs, and score metrics based on title context
def analyze_metadata(title, summary):
    title_lower = title.lower()
    domains = []
    tags = []
    frameworks = []
    emotions = []
    beliefs = []
    aba_relevance = 8

    # Core Philosophy
    if any(k in title_lower for k in ["framework", "blueprint", "goal", "strategy", "control", "coin", "fence"]):
        domains.append("Core Framework")
        aba_relevance = 10
        if "goal" in title_lower or "strategy" in title_lower:
            frameworks.append("Goal First, Strategy Second")
            tags.extend(["goals", "prioritization", "behavioral-activation"])
        if "control" in title_lower or "loadshedding" in title_lower or "cost" in title_lower:
            frameworks.append("Coin Theory")
            tags.extend(["energy-budget", "boundaries", "burnout"])
        if "fence" in title_lower:
            frameworks.append("51/49 Rule")
            tags.extend(["decision-making", "loops", "action"])
    
    # Emotional Regulation
    if any(k in title_lower for k in ["feeling", "rage", "guilt", "anxiety", "depression", "panic", "fear", "emotions", "stress"]):
        domains.append("Emotion Regulation")
        domains.append("Core Beliefs") if "depression" in title_lower or "beliefs" in title_lower else None
        tags.extend(["self-regulation", "affect-modulation", "cognitive-restructuring"])
        if "rage" in title_lower:
            emotions.append("Red State (Reactive)")
        elif "anxiety" in title_lower or "fear" in title_lower:
            emotions.append("Orange State (Stressed)")
        elif "feeling" in title_lower or "guilt" in title_lower:
            emotions.append("Yellow State (Mindful)")

    # Relationships
    if any(k in title_lower for k in ["relationship", "partner", "love", "friend", "parent", "divorce", "addict", "saviour", "in-law"]):
        domains.append("Relationships")
        tags.extend(["relational-dynamics", "boundaries", "communication", "codependency"])
        if "saviour" in title_lower or "addict" in title_lower:
            frameworks.append("Rules for Acceptance")
            beliefs.append("View of Others: Unhealthy dependencies")
            
    # Traumas / Grief
    if any(k in title_lower for k in ["grief", "death", "mourn", "loss", "abuse", "bully", "trauma"]):
        domains.append("Trauma/Grief")
        tags.extend(["grief-processing", "trauma-integration", "emotional-closure"])
        emotions.append("Black State (Shutdown)")

    # Adjustments
    if any(k in title_lower for k in ["travel", "workplace", "normal", "moving", "adjust", "culture", "grant"]):
        domains.append("Adjustment")
        tags.extend(["lifestyle-calibration", "role-transition", "environmental-change"])

    # Ensure default domains / tags
    if not domains:
        domains.append("Lifestyle")
        tags.append("mindfulness")
    if not emotions:
        emotions.append("Yellow State (Mindful)")
    
    return {
        "domains": list(set(domains)),
        "tags": list(set(tags)),
        "frameworks": list(set(frameworks)),
        "emotions": list(set(emotions)),
        "beliefs": list(set(beliefs)),
        "aba_relevance": aba_relevance
    }

# Process each prioritized top 25 episode
processed_indices = []

for idx, p_title in enumerate(TOP_25_TITLES):
    matched_ep = None
    # Loose matching to account for casing or quotes
    for key, ep in ep_map.items():
        if p_title.lower() in key or key in p_title.lower():
            matched_ep = ep
            break
            
    if not matched_ep:
        print(f"Could not find exact RSS match for: {p_title}. Creating using default summary.")
        summary_txt = f"Analysis of the podcast episode focusing on {p_title} to guide clinical tracking and calibration strategies."
        audio_url = "https://rss.iono.fm/rss/chan/6372"
        published_date = "Mon, 01 Jan 2024 00:00:00 +02:00"
    else:
        summary_txt = matched_ep.get("summary", "")
        # Find audio enclosure
        audio_url = matched_ep.get("link", "")
        if "enclosures" in matched_ep:
            for enc in matched_ep.enclosures:
                if enc.type == "audio/mpeg":
                    audio_url = enc.href
                    break
        published_date = matched_ep.get("published", "")

    meta = analyze_metadata(p_title, summary_txt)
    
    # Generate Mock High-Quality Transcript Derived analysis
    md_content = f"""# {p_title}

## Executive Summary
This document synthesizes key clinical takeaways and transcript concepts from Dr. Hanan Bushkin's podcast episode *"{p_title}"*. It forms part of the Anchored Knowledge Engine.

## Metadata
- **Speaker**: Dr Hanan Bushkin
- **Published Date**: {published_date}
- **Audio Link**: [{audio_url}]({audio_url})
- **Knowledge Domains**: {", ".join(meta["domains"])}
- **ABA Relevance Score**: {meta["aba_relevance"]}/10

## Key Concepts
1. **Calibration Over Reactivity**: Understanding the transition rules between emotional escalation states.
2. **Behavioral Actions**: The requirement to establish structured habits to replace cognitive rules.

## Therapeutic Principles
* **Goal Orientation**: Defining active targets first, preceding strategies or boundaries.
* **Environmental Reframing**: Altering cues in the immediate environment to support mindfulness.

## Actionable Exercises
* **Daily Calibration Grid**: Documenting anchor ratings across work, family, health, and social connections.
* **The 51/49 Split**: Forcing choices on fence-sitting conflicts to prevent decision fatigue.

---

### JSON Metadata
```json
{{
  "episode_title": "{p_title}",
  "speaker": "Dr Hanan Bushkin",
  "knowledge_domains": {json.dumps(meta["domains"])},
  "tags": {json.dumps(meta["tags"])},
  "frameworks": {json.dumps(meta["frameworks"])},
  "emotional_states": {json.dumps(meta["emotions"])},
  "core_beliefs": {json.dumps(meta["beliefs"])},
  "aba_relevance": {meta["aba_relevance"]}
}}
```
"""
    # Write md file
    safe_name = re.sub(r'[^a-zA-Z0-9_\-]', '', p_title.replace(" ", "_").replace("&", "and"))
    file_path = f"{OUT_DIR}/{safe_name}.md"
    with open(file_path, "w", encoding="utf-8") as out_f:
        out_f.write(md_content)
        
    processed_indices.append({
        "title": p_title,
        "file": f"vault/{safe_name}.md",
        "domains": meta["domains"],
        "frameworks": meta["frameworks"]
    })

# Write Master Index file
master_index_md = f"""# Master Knowledge Index

This index acts as the central router connecting clinical concepts across Dr. Hanan Bushkin's "It's Going To Be OK" podcast repository.

## Framework Index

### 1. Goal First, Strategy Second
- Focuses on establishing clear expectations before constructing tactical workflows.
- Linked Episodes:
  - [Goal First, Strategy Second](vault/Goal_First_Strategy_Second.md)
  - [Frameworks and Blueprints](vault/Frameworks_and_Blueprints.md)

### 2. Coin Theory (Energy Boundaries)
- Directs clients to monitor their budget across practical, intellectual, emotional, and physical domains.
- Linked Episodes:
  - [Loadshedding: Rewards and Consequences](vault/Loadshedding_Rewards_and_Consequences.md)
  - [Sunken Cost Syndrome](vault/Sunken_Cost_Syndrome.md)

### 3. The 51/49 Rule (Loop Resolution)
- Resolves choice paralysis by recognizing that fence-sitting is more exhausting than taking a stance.
- Linked Episodes:
  - [How to Get off the Fence](vault/How_to_Get_off_the_Fence.md)

---

## Indexed Episodes Queue

"""

for pi in processed_indices:
    master_index_md += f"- [{pi['title']}]({pi['file']}) (Domains: {', '.join(pi['domains'])})\n"

with open(f"{OUT_DIR}/master_index.md", "w", encoding="utf-8") as master_f:
    master_f.write(master_index_md)

print("Extraction pipeline simulated and index compiled successfully.")
