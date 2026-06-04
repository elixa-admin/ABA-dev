import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const VAULT_DIR = path.join(__dirname, 'vault');
const SOURCES_DIR = path.join(VAULT_DIR, 'sources');
const DICTIONARY_DIR = path.join(VAULT_DIR, 'dictionary');

const VALID_SOURCE_TYPES = ['podcast', 'interview', 'handbook', 'article', 'workshop'];
const VALID_THEMES = [
  'Purpose', 'Meaning', 'Adjustment', 'Identity', 
  'Relationships', 'Resilience', 'Emotional Regulation', 'Growth'
];
const VALID_STORY_TYPES = ['analogy', 'metaphor', 'illustration', 'case_study'];

function validateMetadata(metadata, filePath) {
  if (!metadata || typeof metadata !== 'object') throw new Error('metadata is missing or not an object');
  if (typeof metadata.id !== 'string' || !metadata.id) throw new Error('metadata.id must be a non-empty string');
  if (typeof metadata.title !== 'string' || !metadata.title) throw new Error('metadata.title must be a non-empty string');
  if (typeof metadata.author !== 'string' || !metadata.author) throw new Error('metadata.author must be a non-empty string');
  if (typeof metadata.platform !== 'string') throw new Error('metadata.platform must be a string');
  if (typeof metadata.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(metadata.date)) throw new Error('metadata.date must be YYYY-MM-DD format');
  if (typeof metadata.url !== 'string') throw new Error('metadata.url must be a string');
  if (!Array.isArray(metadata.participants)) throw new Error('metadata.participants must be an array of strings');
  if (!VALID_SOURCE_TYPES.includes(metadata.sourceType)) throw new Error(`metadata.sourceType must be one of: ${VALID_SOURCE_TYPES.join(', ')}`);
  if (typeof metadata.abaAuthorityScore !== 'number' || metadata.abaAuthorityScore < 25 || metadata.abaAuthorityScore > 100) {
    throw new Error('metadata.abaAuthorityScore must be a number between 25 and 100');
  }
}

function validateSummary(summary, filePath) {
  if (!summary || typeof summary !== 'object') throw new Error('summary is missing or not an object');
  if (typeof summary.concise !== 'string' || !summary.concise) throw new Error('summary.concise must be a non-empty string');
  if (typeof summary.detailed !== 'string' || !summary.detailed) throw new Error('summary.detailed must be a non-empty string');
  if (typeof summary.briefing !== 'string' || !summary.briefing) throw new Error('summary.briefing must be a non-empty string');
}

function validateKeyConcepts(concepts, filePath) {
  if (!Array.isArray(concepts)) throw new Error('keyConcepts must be an array');
  concepts.forEach((concept, index) => {
    if (typeof concept.name !== 'string' || !concept.name) throw new Error(`keyConcepts[${index}].name must be a non-empty string`);
    if (typeof concept.description !== 'string' || !concept.description) throw new Error(`keyConcepts[${index}].description must be a non-empty string`);
    if (concept.sessionRelevance !== undefined) {
      if (typeof concept.sessionRelevance !== 'number' || concept.sessionRelevance < 1 || concept.sessionRelevance > 12) {
        throw new Error(`keyConcepts[${index}].sessionRelevance must be a number between 1 and 12`);
      }
    }
  });
}

function validateKeyThemes(themes, filePath) {
  if (!Array.isArray(themes)) throw new Error('keyThemes must be an array');
  themes.forEach((theme, index) => {
    if (!VALID_THEMES.includes(theme.theme)) throw new Error(`keyThemes[${index}].theme must be one of: ${VALID_THEMES.join(', ')}`);
    if (typeof theme.insight !== 'string' || !theme.insight) throw new Error(`keyThemes[${index}].insight must be a non-empty string`);
  });
}

function validateKeyQuotes(quotes, filePath) {
  if (!Array.isArray(quotes)) throw new Error('keyQuotes must be an array');
  quotes.forEach((quote, index) => {
    if (typeof quote.text !== 'string' || !quote.text) throw new Error(`keyQuotes[${index}].text must be a non-empty string`);
    if (typeof quote.speaker !== 'string' || !quote.speaker) throw new Error(`keyQuotes[${index}].speaker must be a non-empty string`);
    if (quote.context !== undefined && typeof quote.context !== 'string') {
      throw new Error(`keyQuotes[${index}].context must be a string`);
    }
  });
}

function validateKeyStories(stories, filePath) {
  if (!Array.isArray(stories)) throw new Error('keyStories must be an array');
  stories.forEach((story, index) => {
    if (typeof story.title !== 'string' || !story.title) throw new Error(`keyStories[${index}].title must be a non-empty string`);
    if (!VALID_STORY_TYPES.includes(story.type)) throw new Error(`keyStories[${index}].type must be one of: ${VALID_STORY_TYPES.join(', ')}`);
    if (typeof story.narrative !== 'string' || !story.narrative) throw new Error(`keyStories[${index}].narrative must be a non-empty string`);
  });
}

function validateSourceFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  let data;
  try {
    data = JSON.parse(content);
  } catch (err) {
    throw new Error(`Invalid JSON syntax: ${err.message}`);
  }

  validateMetadata(data.metadata, filePath);
  validateSummary(data.summary, filePath);
  validateKeyConcepts(data.keyConcepts, filePath);
  validateKeyThemes(data.keyThemes, filePath);
  validateKeyQuotes(data.keyQuotes, filePath);
  validateKeyStories(data.keyStories, filePath);
}

function validateDictionaryFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  let data;
  try {
    data = JSON.parse(content);
  } catch (err) {
    throw new Error(`Invalid JSON syntax: ${err.message}`);
  }

  if (typeof data.id !== 'string' || !data.id) throw new Error('id must be a non-empty string');
  if (typeof data.name !== 'string' || !data.name) throw new Error('name must be a non-empty string');
  if (typeof data.definition !== 'string' || !data.definition) throw new Error('definition must be a non-empty string');
  if (typeof data.explanation !== 'string' || !data.explanation) throw new Error('explanation must be a non-empty string');
  if (!Array.isArray(data.relatedAnchors)) throw new Error('relatedAnchors must be an array of strings');
  if (!Array.isArray(data.relatedSessions)) throw new Error('relatedSessions must be an array of numbers');
  if (data.foundersAttribution) {
    if (!Array.isArray(data.foundersAttribution.founders)) throw new Error('foundersAttribution.founders must be an array');
    if (!Array.isArray(data.foundersAttribution.quotes)) throw new Error('foundersAttribution.quotes must be an array');
  }
}

function main() {
  console.log('🔍 Starting knowledge vault schema verification...');
  let errorCount = 0;

  // Ensure directories exist
  if (!fs.existsSync(SOURCES_DIR)) fs.mkdirSync(SOURCES_DIR, { recursive: true });
  if (!fs.existsSync(DICTIONARY_DIR)) fs.mkdirSync(DICTIONARY_DIR, { recursive: true });

  const sourceFiles = fs.readdirSync(SOURCES_DIR).filter(file => file.endsWith('.json'));
  const dictionaryFiles = fs.readdirSync(DICTIONARY_DIR).filter(file => file.endsWith('.json'));

  console.log(`Found ${sourceFiles.length} source file(s) and ${dictionaryFiles.length} dictionary definition(s).`);

  sourceFiles.forEach(file => {
    const fullPath = path.join(SOURCES_DIR, file);
    try {
      validateSourceFile(fullPath);
      console.log(`✅ [Source] ${file} passed validation.`);
    } catch (err) {
      console.error(`❌ [Source] ${file} failed validation: ${err.message}`);
      errorCount++;
    }
  });

  dictionaryFiles.forEach(file => {
    const fullPath = path.join(DICTIONARY_DIR, file);
    try {
      validateDictionaryFile(fullPath);
      console.log(`✅ [Dictionary] ${file} passed validation.`);
    } catch (err) {
      console.error(`❌ [Dictionary] ${file} failed validation: ${err.message}`);
      errorCount++;
    }
  });

  if (errorCount > 0) {
    console.error(`\n🚨 Verification failed with ${errorCount} error(s).`);
    process.exit(1);
  } else {
    console.log('\n🌟 Schema verification completed successfully!');
  }
}

main();
