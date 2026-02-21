// shuffle the array using the Durstenfield shuffle
export const shuffleArray = (array: unknown[]) => {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1)); // find a random index

        // swap the elements of the current index and the randomly selected index
        [array[i], array[j]] = [array[j], array[i]]; 
    }

    return array
}