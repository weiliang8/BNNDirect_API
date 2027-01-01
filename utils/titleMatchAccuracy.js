// Ignore case, apostrophes (the request sanitizer strips them) and punctuation around words
const toWords = (title) =>
  title
    .toLowerCase()
    .replace(/['‘’]/g, "")
    .split(/\s+/)
    .map((word) => word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ""))
    .filter(Boolean);

// Percentage of the words in title1 that also appear in title2
function titleMatchAccuracy(title1, title2) {
  const words1 = toWords(title1);
  const words2 = toWords(title2);
  if (words1.length === 0) return 0;

  const matchingWords = words1.filter((word) => words2.includes(word));
  return (matchingWords.length / words1.length) * 100;
}

module.exports = titleMatchAccuracy;
