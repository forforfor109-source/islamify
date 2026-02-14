// Mock implementation - in production, connect to real Pinecone or similar vector DB

export interface RetrievedSource {
  id: string;
  text: string;
  metadata: {
    type: "quran" | "hadith" | "fiqh";
    reference: string;
    grade?: string;
  };
  score: number;
}

// Mock knowledge base for demonstration
const mockKnowledgeBase: RetrievedSource[] = [
  {
    id: "quran-2-183",
    text: "O you who have believed, decreed upon you is fasting as it was decreed upon those before you that you may become righteous.",
    metadata: { type: "quran", reference: "Al-Baqarah, 2:183" },
    score: 0.92,
  },
  {
    id: "quran-2-185",
    text: "The month of Ramadhan [is that] in which was revealed the Quran, a guidance for the people and clear proofs of guidance and criterion. So whoever sights [the new moon of] the month, let him fast it.",
    metadata: { type: "quran", reference: "Al-Baqarah, 2:185" },
    score: 0.89,
  },
  {
    id: "hadith-bukhari-38",
    text: "The Prophet (peace be upon him) said: 'Whoever fasts during Ramadan with faith and seeking his reward from Allah will have his past sins forgiven.'",
    metadata: { type: "hadith", reference: "Sahih al-Bukhari, 38", grade: "SAHIH" },
    score: 0.88,
  },
  {
    id: "hadith-bukhari-1901",
    text: "The Prophet (peace be upon him) said: 'Fasting is a shield (from sins and the Hell-fire).'",
    metadata: { type: "hadith", reference: "Sahih al-Bukhari, 1901", grade: "SAHIH" },
    score: 0.86,
  },
  {
    id: "hadith-muslim-1151",
    text: "The Prophet (peace be upon him) said: 'The five daily prayers, and from one Friday prayer to the next, and from Ramadan to Ramadan are expiation for sins committed in between, so long as major sins are avoided.'",
    metadata: { type: "hadith", reference: "Sahih Muslim, 1151", grade: "SAHIH" },
    score: 0.84,
  },
  {
    id: "quran-5-6",
    text: "O you who have believed, when you rise to [perform] prayer, wash your faces and your forearms to the elbows and wipe over your heads and wash your feet to the ankles...",
    metadata: { type: "quran", reference: "Al-Ma'idah, 5:6" },
    score: 0.82,
  },
  {
    id: "hadith-bukhari-164",
    text: "The Prophet (peace be upon him) said: 'The key to Paradise is prayer, and the key to prayer is ablution (wudu).'",
    metadata: { type: "hadith", reference: "Sunan at-Tirmidhi, 4", grade: "HASAN" },
    score: 0.80,
  },
  {
    id: "quran-4-103",
    text: "Indeed, prayer has been decreed upon the believers at specified times.",
    metadata: { type: "quran", reference: "An-Nisa, 4:103" },
    score: 0.78,
  },
  {
    id: "hadith-bukhari-528",
    text: "The Prophet (peace be upon him) said: 'The most burdensome prayers for the hypocrites are the Isha prayer and the Fajr prayer, but if they only knew what they contain, they would come even if they had to crawl.'",
    metadata: { type: "hadith", reference: "Sahih al-Bukhari, 528", grade: "SAHIH" },
    score: 0.76,
  },
  {
    id: "quran-17-78",
    text: "Establish prayer at the decline of the sun [from its meridian] until the darkness of the night and [also] the Quran of dawn. Indeed, the recitation of dawn is ever witnessed.",
    metadata: { type: "quran", reference: "Al-Isra, 17:78" },
    score: 0.74,
  },
  {
    id: "hadith-muslim-1074",
    text: "The Prophet (peace be upon him) said: 'The first matter that the slave will be brought to account for on the Day of Judgment is the prayer. If it is sound, then the rest of his deeds will be sound.'",
    metadata: { type: "hadith", reference: "Sunan at-Tirmidhi, 413", grade: "HASAN" },
    score: 0.72,
  },
  {
    id: "quran-2-255",
    text: "Allah - there is no deity except Him, the Ever-Living, the Sustainer of existence. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and whatever is on the earth...",
    metadata: { type: "quran", reference: "Al-Baqarah, 2:255 (Ayat al-Kursi)" },
    score: 0.70,
  },
];

function simpleSimilarity(query: string, text: string): number {
  const queryLower = query.toLowerCase();
  const textLower = text.toLowerCase();
  const queryWords = queryLower.split(/\s+/);
  const textWords = textLower.split(/\s+/);
  
  let matchCount = 0;
  for (const qWord of queryWords) {
    if (qWord.length < 3) continue;
    for (const tWord of textWords) {
      if (tWord.includes(qWord) || qWord.includes(tWord)) {
        matchCount++;
        break;
      }
    }
  }
  
  return matchCount / queryWords.length;
}

export async function retrieveRelevantSources(
  query: string,
  madhab: string,
  topK: number = 8
): Promise<RetrievedSource[]> {
  // Score all sources based on simple similarity
  const scoredSources = mockKnowledgeBase.map(source => ({
    ...source,
    score: simpleSimilarity(query, source.text) * 0.8 + Math.random() * 0.2,
  }));
  
  // Sort by score and return top K
  const sortedSources = scoredSources
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
  
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 100));
  
  return sortedSources;
}

export function formatSourceForContext(source: RetrievedSource): string {
  const gradeInfo = source.metadata.grade ? ` (Grade: ${source.metadata.grade})` : "";
  return `[${source.metadata.type.toUpperCase()}] ${source.metadata.reference}${gradeInfo}:\n${source.text}`;
}
