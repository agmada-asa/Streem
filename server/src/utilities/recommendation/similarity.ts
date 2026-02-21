// Define a function that takes two 11×1 vectors as arguments and returns their cosine similarity
const cosineSimilarity = (vector1: number[], vector2: number[]) => {
    // Initialize two variables to store the dot product and the product of the magnitudes of the vectors
    let dotProduct = 0;
    let magnitude1 = 0;
    let magnitude2 = 0;

    // Loop through the elements of the vectors and update the variables accordingly
    for (let i = 0; i < 9; i++) {
        dotProduct += vector1[i] * vector2[i]; // Calculate the dot product
        magnitude1 += vector1[i] ** 2; // Calculate the squared magnitude of vector1
        magnitude2 += vector2[i] ** 2; // Calculate the squared magnitude of vector2
    }

    // Divide the dot product by the product of the magnitudes and return the result
    return dotProduct / (Math.sqrt(magnitude1) * Math.sqrt(magnitude2));
}

export const similarity = (features1: any, features2: any) => {
    // define the 2 vectors based on their audio features
    const vector1 = [
        features1?.tempo || 0,
        features1?.key || 0,
        features1?.loudness || 0,
        features1?.energy || 0,
        features1?.valence || 0,
        features1?.danceability || 0,
        features1?.brightness || 0,
        features1?.noisiness || 0,
        features1?.percussiveEnergy || 0
    ]

    const vector2 = [
        features2?.tempo || 0,
        features2?.key || 0,
        features2?.loudness || 0,
        features2?.energy || 0,
        features2?.valence || 0,
        features2?.danceability || 0,
        features2?.brightness || 0,
        features2?.noisiness || 0,
        features2?.percussiveEnergy || 0
    ]

    // find the similarity and return value
    const similarity = cosineSimilarity(vector1, vector2)

    return similarity
}