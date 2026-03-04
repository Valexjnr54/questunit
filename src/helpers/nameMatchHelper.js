/**
 * Calculate the similarity between two names
 * @param {string} name1 - First name to compare
 * @param {string} name2 - Second name to compare
 * @returns {number} - Similarity percentage (0-100)
 */
function calculateNameSimilarity(name1, name2) {
  console.log(name1, name2, "name1, name2");

  if (!name1 || !name2) return 0;

  // Normalize names: convert to lowercase, remove extra spaces
  const normalizedName1 = name1.toLowerCase().trim().replace(/\s+/g, " ");
  const normalizedName2 = name2.toLowerCase().trim().replace(/\s+/g, " ");

  // Split names into words
  const words1 = normalizedName1.split(" ");
  const words2 = normalizedName2.split(" ");

  // Count matching words
  let matchCount = 0;

  for (const word1 of words1) {
    if (word1.length <= 1) continue; // Skip initials or very short words

    for (const word2 of words2) {
      if (word2.length <= 1) continue;

      // Check if words match or are very similar
      if (
        word1 === word2 ||
        (word1.length > 3 &&
          word2.length > 3 &&
          (word1.includes(word2) || word2.includes(word1)))
      ) {
        matchCount++;
        break;
      }
    }
  }

  // Calculate similarity percentage
  const totalUniqueWords = new Set([...words1, ...words2]).size;
  return totalUniqueWords > 0 ? (matchCount / totalUniqueWords) * 100 : 0;
}

module.exports = {
  calculateNameSimilarity,
};
