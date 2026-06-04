import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const VAULT_DIR = path.join(__dirname, 'vault');
const SOURCES_DIR = path.join(VAULT_DIR, 'sources');
const DICTIONARY_DIR = path.join(VAULT_DIR, 'dictionary');

function loadFiles() {
  const sources = [];
  if (fs.existsSync(SOURCES_DIR)) {
    const files = fs.readdirSync(SOURCES_DIR).filter(f => f.endsWith('.json'));
    files.forEach(file => {
      try {
        const data = JSON.parse(fs.readFileSync(path.join(SOURCES_DIR, file), 'utf-8'));
        sources.push({ file, type: 'source', ...data });
      } catch (err) {
        // Skip invalid JSON
      }
    });
  }

  const dictionary = [];
  if (fs.existsSync(DICTIONARY_DIR)) {
    const files = fs.readdirSync(DICTIONARY_DIR).filter(f => f.endsWith('.json'));
    files.forEach(file => {
      try {
        const data = JSON.parse(fs.readFileSync(path.join(DICTIONARY_DIR, file), 'utf-8'));
        dictionary.push({ file, type: 'dictionary', ...data });
      } catch (err) {
        // Skip invalid JSON
      }
    });
  }

  return { sources, dictionary };
}

function search(query, isConceptOnly = false) {
  const { sources, dictionary } = loadFiles();
  const lowerQuery = query.toLowerCase();

  const matchedDict = [];
  const matchedSources = [];

  // Search Dictionary
  dictionary.forEach(item => {
    let match = false;
    if (isConceptOnly) {
      if (item.name.toLowerCase().includes(lowerQuery) || item.id.toLowerCase().includes(lowerQuery)) {
        match = true;
      }
    } else {
      if (
        item.name.toLowerCase().includes(lowerQuery) ||
        item.definition.toLowerCase().includes(lowerQuery) ||
        item.explanation.toLowerCase().includes(lowerQuery) ||
        item.relatedAnchors.some(a => a.toLowerCase().includes(lowerQuery))
      ) {
        match = true;
      }
    }
    if (match) {
      matchedDict.push(item);
    }
  });

  // Search Sources
  sources.forEach(item => {
    let match = false;
    let matchScore = 0;

    if (isConceptOnly) {
      const conceptMatch = item.keyConcepts.some(c => c.name.toLowerCase().includes(lowerQuery));
      if (conceptMatch) {
        match = true;
      }
    } else {
      // General text keyword search
      const fieldsToSearch = [
        item.metadata.title,
        item.metadata.author,
        item.metadata.platform,
        item.metadata.sourceType,
        item.summary.concise,
        item.summary.detailed,
        item.summary.briefing,
        ...item.metadata.participants,
        ...item.keyConcepts.map(c => `${c.name} ${c.description}`),
        ...item.keyThemes.map(t => `${t.theme} ${t.insight}`),
        ...item.keyQuotes.map(q => `${q.text} ${q.speaker}`),
        ...item.keyStories.map(s => `${s.title} ${s.narrative}`)
      ];

      fieldsToSearch.forEach(field => {
        if (field && field.toLowerCase().includes(lowerQuery)) {
          match = true;
          matchScore += (field.toLowerCase().split(lowerQuery).length - 1);
        }
      });
    }

    if (match) {
      matchedSources.push({ ...item, matchScore });
    }
  });

  // Sort matched sources by ABA Authority Score (primary) and keyword frequency/relevance (secondary)
  matchedSources.sort((a, b) => {
    if (b.metadata.abaAuthorityScore !== a.metadata.abaAuthorityScore) {
      return b.metadata.abaAuthorityScore - a.metadata.abaAuthorityScore;
    }
    return b.matchScore - a.matchScore;
  });

  return { matchedDict, matchedSources };
}

function printResults(query, isConceptOnly, matchedDict, matchedSources) {
  console.log(`\n🔎 Search Query: "${query}" ${isConceptOnly ? '(Concept Mode)' : ''}`);
  console.log(`Found ${matchedDict.length} dictionary entry/entries and ${matchedSources.length} source reference(s).\n`);

  if (matchedDict.length > 0) {
    console.log(`=== 📖 DICTIONARY ENTRIES ===`);
    matchedDict.forEach(item => {
      console.log(`\n• **${item.name}** (${item.id})`);
      console.log(`  _Definition:_ ${item.definition}`);
      console.log(`  _Explanation:_ ${item.explanation}`);
      console.log(`  _Related Anchors:_ ${item.relatedAnchors.join(', ')}`);
      console.log(`  _Related Sessions:_ ${item.relatedSessions.map(s => `Session ${s}`).join(', ')}`);
      if (item.foundersAttribution && item.foundersAttribution.quotes.length > 0) {
        console.log(`  _Attribution:_ ${item.foundersAttribution.founders.join(', ')}`);
        item.foundersAttribution.quotes.forEach(q => {
          console.log(`    > "${q}"`);
        });
      }
    });
    console.log();
  }

  if (matchedSources.length > 0) {
    console.log(`=== 📑 SOURCE REFERENCES ===`);
    matchedSources.forEach(item => {
      console.log(`\n■ **${item.metadata.title}**`);
      console.log(`  _Author(s):_ ${item.metadata.author} | _Type:_ ${item.metadata.sourceType} | _Authority Score:_ ${item.metadata.abaAuthorityScore}/100`);
      if (item.metadata.url) console.log(`  _URL:_ ${item.metadata.url}`);
      console.log(`  _Briefing:_ ${item.summary.briefing}`);
      
      const matchingQuotes = item.keyQuotes.filter(q => 
        q.text.toLowerCase().includes(query.toLowerCase()) || 
        q.speaker.toLowerCase().includes(query.toLowerCase())
      );
      if (matchingQuotes.length > 0) {
        console.log(`  _Matching Quotes:_`);
        matchingQuotes.forEach(q => {
          console.log(`    > "${q.text}" — *${q.speaker}*`);
        });
      }
      
      const matchingStories = item.keyStories.filter(s => 
        s.title.toLowerCase().includes(query.toLowerCase()) || 
        s.narrative.toLowerCase().includes(query.toLowerCase())
      );
      if (matchingStories.length > 0) {
        console.log(`  _Matching Stories/Metaphors:_`);
        matchingStories.forEach(s => {
          console.log(`    * [${s.type.toUpperCase()}] ${s.title}: ${s.narrative}`);
        });
      }
    });
    console.log();
  }

  if (matchedDict.length === 0 && matchedSources.length === 0) {
    console.log(`❌ No matching records found in the knowledge vault.`);
  }
}

function main() {
  const args = process.argv.slice(2);
  let isConceptOnly = false;
  let queryArgs = [];

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--concept' || args[i] === '-c') {
      isConceptOnly = true;
    } else {
      queryArgs.push(args[i]);
    }
  }

  const query = queryArgs.join(' ');
  if (!query) {
    console.log(`
Usage:
  npm run search "<search_term>"
  npm run search -- --concept "<concept_name>"

Options:
  --concept, -c    Search for matching concepts by name
`);
    process.exit(1);
  }

  const { matchedDict, matchedSources } = search(query, isConceptOnly);
  printResults(query, isConceptOnly, matchedDict, matchedSources);
}

main();
