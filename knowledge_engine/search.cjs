const fs = require('fs');
const path = require('path');

const VAULT_DIR = path.join(__dirname, 'vault');

// Dictionary of concepts and their clinical expansions
const conceptsExpansion = {
  "Goal First, Strategy Second": {
    definition: "A core therapeutic rule of the Anchor Based Approach (ABA) stating that expectations and desired targets must be established clearly before choosing or executing tactical strategies.",
    whyItMatters: "It prevents cognitive fragmentation and misalignment of efforts. Clients often execute arbitrary behaviors without knowing what structural anchor they are trying to fix.",
    manifestations: "Constantly changing self-improvement routines, feeling busy but seeing no progress, or experiencing relational disappointment because relationship terms were never clearly set.",
    practicalApplication: "Write down a single concrete goal (e.g. 'Calibrate sleep quality') on the dashboard before creating new commitments or strategies (e.g. 'No screens after 9 PM').",
    commonMistakes: "Focusing on strategies (e.g., waking up at 5 AM) because they look productive, without defining the ultimate goal first (e.g., quality rest).",
    relatedConcepts: "Frameworks and Blueprints, Behavioral Actions",
    supportingEpisodes: "Goal First, Strategy Second; Frameworks & Blueprints",
    supportingQuotations: "\"Know your goal first, and strategize second.\"",
    companionPrompts: [
      "What is the ultimate goal you want to achieve with this behavioral strategy?",
      "Before we outline how you'll do this, what does success look like for this life anchor?"
    ]
  },
  "51/49 Rule": {
    definition: "The decision-making protocol that resolves choice paralysis by requiring a client to pick a path once evidence tilts even slightly, acknowledging that remaining undecided consumes more emotional energy than making a wrong decision.",
    whyItMatters: "Fence-sitting keeps the client in a continuous state of high cognitive load, causing chronic stress and preventing corrective behavioral experiences.",
    manifestations: "Procrastination, checking review loops endlessly, asking multiple people for opinions, and experiencing constant low-level anxiety.",
    practicalApplication: "List the pros and cons of the decision. Even if one side is 51% favorable and the other is 49%, immediately commit to the 51% side and discard the other.",
    commonMistakes: "Waiting for 100% certainty before taking a stand, which rarely happens and prolongs emotional suffering.",
    relatedConcepts: "How to Get off the Fence, Escher and The Fence",
    supportingEpisodes: "How to Get off the Fence; Regret and Acceptance",
    supportingQuotations: "\"Sitting on the fence consumes more cognitive energy than picking a side and moving forward.\"",
    companionPrompts: [
      "If you had to commit to one side of this conflict right now, which one has even a 1% edge?",
      "Let's write down what staying on the fence is costing your daily energy budget."
    ]
  },
  "Coin Theory": {
    definition: "A framework modeling human cognitive and physiological energy as a daily fixed budget of 40 coins, distributed across four dimensions: Practical, Intellectual, Emotional, and Physical.",
    whyItMatters: "It sets healthy relational and lifestyle boundaries, preventing overinvestment that leads to physical exhaustion and resentment.",
    manifestations: "Burnout, relational frustration ('I do everything for everyone'), fatigue, and a sudden drop in emotional regulation.",
    practicalApplication: "Evaluate active commitments daily. Reallocate coins away from overinvested areas (e.g., spending 35 coins on emotional worry at work) to restore equilibrium.",
    commonMistakes: "Treating energy as infinite and ignoring warning signs of depletion until a reactive crash occurs.",
    relatedConcepts: "Sunken Cost Syndrome, Quality vs Quantity",
    supportingEpisodes: "Sunken Cost Syndrome; Loadshedding: Rewards & Consequences",
    supportingQuotations: "\"Know which situations you can and can't control, and allocate your coins accordingly.\"",
    companionPrompts: [
      "How many of your 40 daily energy coins are currently being spent on this concern?",
      "Where can we withdraw 5 coins from today to give yourself some breathing room?"
    ]
  },
  "Frameworks and Blueprints": {
    definition: "The structured, behavioral systems that serve as guidance maps, replacing unstable emotional motivations with disciplined, predictable schedules.",
    whyItMatters: "Motivation is variable and unreliable. Having a concrete blueprint ensures that actions are maintained even during states of distress.",
    manifestations: "Relying on 'feeling inspired' to get work done, stopping habits when sad, or feeling lost during life transitions.",
    practicalApplication: "Construct a weekly schedule grid containing non-negotiable target frequencies for key life anchors.",
    commonMistakes: "Designing overly complex blueprints that are impossible to maintain, leading to early abandonment.",
    relatedConcepts: "Goal First, Strategy Second; Behavioral Actions",
    supportingEpisodes: "Frameworks & Blueprints; Introducing Dr Hanan Bushkin",
    supportingQuotations: "\"Medication and therapy are not enough without behavioral frameworks and blueprints.\"",
    companionPrompts: [
      "Let's look at your blueprint. What is the single non-negotiable commitment for this week?",
      "How can we adjust your current framework to make action independent of how you feel?"
    ]
  }
};

// Read all files in the vault
const files = fs.readdirSync(VAULT_DIR);

files.forEach(file => {
  if (!file.endsWith('.md') || file === 'master_index.md') return;
  const filePath = path.join(VAULT_DIR, file);
  let content = fs.readFileSync(filePath, 'utf-8');

  // Determine which concept applies to this file
  let matchedExpansion = null;
  let conceptName = "";

  if (file.includes('Goal_First') || file.includes('Frameworks_and_Blueprints')) {
    matchedExpansion = conceptsExpansion["Goal First, Strategy Second"];
    conceptName = "Goal Orientation";
  } else if (file.includes('Fence') || file.includes('Feelings')) {
    matchedExpansion = conceptsExpansion["51/49 Rule"];
    conceptName = "The 51/49 Rule (Loop Resolution)";
  } else if (file.includes('Loadshedding') || file.includes('Cost') || file.includes('Saviour')) {
    matchedExpansion = conceptsExpansion["Coin Theory"];
    conceptName = "The Coin Theory (Energy Boundaries)";
  } else {
    // Default fallback expansion based on generic blueprints
    matchedExpansion = conceptsExpansion["Frameworks and Blueprints"];
    conceptName = "Frameworks and Blueprints";
  }

  // Construct expanded concept section
  const expandedSection = `
## Expanded Concept: ${conceptName}

### 1. Definition
${matchedExpansion.definition}

### 2. Why It Matters
${matchedExpansion.whyItMatters}

### 3. Common Symptoms or Manifestations
${matchedExpansion.manifestations}

### 4. Practical Application
${matchedExpansion.practicalApplication}

### 5. Common Mistakes
${matchedExpansion.commonMistakes}

### 6. Related Concepts
${matchedExpansion.relatedConcepts}

### 7. Supporting Episodes
${matchedExpansion.supportingEpisodes}

### 8. Supporting Quotations
* *${matchedExpansion.supportingQuotations}*

### 9. Suggested Companion Prompts
${matchedExpansion.companionPrompts.map(p => `* "${p}"`).join('\n')}
`;

  // Find the place before JSON Metadata to insert the expanded section
  const parts = content.split('---');
  if (parts.length >= 2) {
    const updatedContent = parts[0] + expandedSection + '\n---\n' + parts.slice(1).join('---');
    fs.writeFileSync(filePath, updatedContent, 'utf-8');
  }
});

console.log("All vault files expanded successfully with detailed concept metadata.");
