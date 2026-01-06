export function extractKeywords(text: string): string[] {
  const words = text
    .toLowerCase()
    .split(/[\s\n,;.:()\[\]{}'"—–-]+/)
    .filter((word) => word.length > 2);

  const commonWords = new Set([
    'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'her',
    'was', 'one', 'our', 'out', 'day', 'get', 'has', 'him', 'his', 'how',
    'its', 'may', 'new', 'now', 'old', 'see', 'two', 'way', 'who', 'boy',
    'did', 'its', 'let', 'put', 'say', 'she', 'too', 'use', 'etc', 'via',
    'will', 'them', 'then', 'than', 'that', 'this', 'with', 'have', 'from',
    'they', 'been', 'have', 'such', 'able', 'your', 'also', 'work', 'which',
    'more', 'just', 'time', 'very', 'when', 'come', 'here', 'well', 'only',
    'over', 'such', 'even', 'most', 'into', 'year', 'other', 'about', 'would',
    'there', 'being', 'could', 'should', 'where', 'while', 'right', 'these',
    'think', 'first', 'after', 'those', 'their', 'years', 'make', 'people',
    'through', 'under', 'between', 'because', 'during', 'before', 'within',
  ]);

  const filtered = words.filter((word) => !commonWords.has(word));

  return [...new Set(filtered)];
}

export function calculateATSScore(
  resumeText: string,
  jobDescription: string
): { score: number; missingKeywords: string[] } {
  const jobKeywords = extractKeywords(jobDescription);
  const resumeKeywords = extractKeywords(resumeText);
  const resumeTextLower = resumeText.toLowerCase();

  const foundKeywords: string[] = [];
  const missingKeywords: string[] = [];

  jobKeywords.forEach((keyword) => {
    if (resumeTextLower.includes(keyword)) {
      foundKeywords.push(keyword);
    } else {
      missingKeywords.push(keyword);
    }
  });

  const score =
    jobKeywords.length > 0 ? (foundKeywords.length / jobKeywords.length) * 100 : 0;

  const sortedMissing = missingKeywords.sort((a, b) => b.length - a.length).slice(0, 5);

  return {
    score: Math.round(score),
    missingKeywords: sortedMissing,
  };
}
