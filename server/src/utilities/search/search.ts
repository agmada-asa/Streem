import { readFileSync } from "fs";

// Find similarity between the searchQuery and the current term to find their distance using the levenshtein distance algorithm
// This version is based on the Wagner-Fischer algorithm
const levenshteinDistance = (searchQuery: string, term: string) => {
    // If length of the string is zero then return length of other
    if (!searchQuery.length) {
        return term.length;
    } else if (!term.length) {
        return searchQuery.length
    }

    // Create an empty array
    const arr = [];

    // Iterate over letters over target string
    for (let i = 0; i <= term.length; i++) {
        arr[i] = [i];

        // Iterate over letters of search string
        for (let j = 1; j <= searchQuery.length; j++) {

            // Calculate cost of substitution for the letters corresponding to i - 1 and j - 1 
            // in the target and search respectively(0 if they are the same, 1 otherwise)
            if (i === 0) {
                arr[i][j] = j
            } else {
                // Populate each element in the 2D array with the minimum of the cell above incremented by one, 
                // the cell to the left incremented by one or the cell to the top left incremented by the previously calculated cost.
                arr[i][j] = Math.min(
                    arr[i - 1][j] + 1,
                    arr[i][j - 1] + 1,
                    arr[i - 1][j - 1] + (searchQuery[j - 1] === term[i - 1] ? 0 : 1)
                );
            }
        }
    }

    // Return the last element of the last row of the produced array, this is the Levenshtein distance between the two strings.
    return arr[term.length][searchQuery.length];
};

// general search algorithm
export const searchTrackGeneral = async (searchQuery: string): Promise<any[]> => {
    let distances: any[] = []

    // set to lower case for comparisons
    searchQuery = searchQuery.toLowerCase().trim()

    const data = readFileSync('minitracks.json', "utf-8")

    const docData = JSON.parse(data) // get all the songs


    // compare each track with the search term
    for (let i = 0; i < docData.length; i++) {
        let doc = docData[i] // get current song info
        let docName: string = doc["name"].toLowerCase()
        let docArtist: string = doc["artists"][0]["name"].toLowerCase()

        // remove from featuring parts of title to improve quality of search
        if (docName.includes("(ft.") || docName.includes("(feat.")) {
            docName = docName.replace(docName.slice(docName.indexOf("(ft.")), "")
            docName = docName.replace(docName.slice(docName.indexOf("(feat.")), "")
        }

        let distance = levenshteinDistance(searchQuery, docName) // find distance from search query to current song name
        let artistDistance = levenshteinDistance(searchQuery, docArtist)

        distances.push({
            id: doc["id"],
            name: doc["name"],
            artists: doc["artists"],
            imgUrl: doc["album"]["images"][0]["url"],
            distance: distance,
            artistDistance: artistDistance
        })
    }

    let highRank: any[] = []

    // split the search query into the individual words
    const splits = searchQuery.split(" ")

    distances.forEach((a) => {
        let points = 0

        // for each word....
        splits.forEach(split => {
            // add points for tracks if their title is the split or they contain the split
            if (split == a.name.toLowerCase() || a.name.toLowerCase().includes(split)) {
                points++
            }

            // add points for tracks if their artists are the split or they contain the split
            a.artists.forEach((artist: { name: string; }) => {
                if (split == artist.name.toLowerCase() || artist.name.toLowerCase().includes(split)) {
                    points++
                }
            })
        });

        // push highest ranking tracks with the most split points
        if (points > 1 && points >= 0.7 * splits.length && !highRank.includes(a)) {
            highRank.push(a)
        }

        // return tracks if their title is the search query or they contain the search query
        if ((searchQuery == a.name.toLowerCase() || a.name.toLowerCase().includes(searchQuery)) && !highRank.includes(a)) {
            highRank.push(a)
        }

        // return tracks if their artist is the search query in order to perform artist searches
        a.artists.forEach((artist: { name: string; }) => {
            if ((searchQuery == artist.name.toLowerCase() || artist.name.toLowerCase().includes(searchQuery)) && !highRank.includes(a)) {
                highRank.push(a)
            }
        })
    })

    highRank.sort((a, b) => {
        // sort tracks based on shortest total distance first with damping factor of 0.2 for the artist distance
        if (a.distance + a.artistDistance * 0.2 > b.distance + b.artistDistance * 0.2) {
            return 1
        } else if (a.distance + a.artistDistance * 0.2 < b.distance + b.artistDistance * 0.2) {
            return -1
        }
        return 0
    })

    distances.sort((a, b) => {
        // sort tracks based on shortest total distance first with damping factor of 0.2 for the artist distance
        if (a.distance + a.artistDistance * 0.2 > b.distance + b.artistDistance * 0.2) {
            return 1
        } else if (a.distance + a.artistDistance * 0.2 < b.distance + b.artistDistance * 0.2) {
            return -1
        }
        return 0
    })

    return [...highRank, ...distances]
}

// search algorithm for filtered searches
export const searchTrackTyped = async (searchQuery: string, type: string) => {
    const data = readFileSync('minitracks.json', "utf-8")

    const docData = JSON.parse(data) // get all the songs
    let tracks = []
    let secondaryTracks = []

    // search based on type
    switch (type) {
        case "artist":
            for (let i = 0; i < docData.length; i++) {
                const doc = docData[i]
                const artists = doc["artists"]

                // put tracks where the primary artist is the search query at the top
                if (artists[0]["name"].toLowerCase() == searchQuery) {
                    tracks.unshift(doc)
                }

                artists.forEach((artist: { [x: string]: string; }) => {
                    // exact artist match
                    if (artist["name"].toLowerCase() == searchQuery) {
                        tracks.push(doc)

                        // close artist match
                    } else if (artist["name"].toLowerCase().includes(searchQuery)) {
                        tracks.push(doc)
                    }
                })
            }
            break;
        case "album":
            for (let i = 0; i < docData.length; i++) {
                const doc = docData[i]
                const album = doc["album"]

                // exact album match
                if (album["name"].toLowerCase() == searchQuery) {
                    tracks.push(doc)

                    // close album match
                } else if (album["name"].toLowerCase().includes(searchQuery)) {
                    secondaryTracks.push(doc)
                }
            }
            break;
        case "title":
            // exact title match
            for (let i = 0; i < docData.length; i++) {
                const doc = docData[i]
                const title = doc["name"]

                if (title.toLowerCase() == searchQuery) {
                    tracks.push(doc)

                    // close title match
                } else if (title.toLowerCase().includes(searchQuery)) {
                    secondaryTracks.push(doc)
                }
            }
            break;
        default:
            break;
    }

    return [...tracks, ...secondaryTracks] // return combination of exact results followed by close results
}
