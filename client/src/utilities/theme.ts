import store from "../redux/store";
import { updatePrimary } from "../redux/themeSlice";

const getLuminance = (rgbColor: number[]): number => {
    const [r, g, b] = rgbColor;

    // use algorithm to find luminance
    const lum = Math.sqrt(
        (0.299 * (r * r)) +
        (0.587 * (g * g)) +
        (0.114 * (b * b))
    );

    return lum
}

export const getPrimaryColour = (imgSrc: string) => {
    // Create a canvas element
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    // Load an image onto the canvas
    const img = new Image();
    img.src = imgSrc
    img.crossOrigin = ""

    // rgb array for most popular colour
    let popularRgb: number[] = [0, 0, 0]

    if (ctx) {
        img.onload = function () {
            canvas.width = img.width * 0.1
            canvas.height = img.height * 0.1
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

            // Get the pixel data for the entire canvas
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const pixelData = imageData.data; // An array containing RGBA values for each pixel

            const rgbVals: number[][] = []
            let popularityCount = 0

            for (let i = 0; i < pixelData.length; i += 4) {
                // get current rgb values from RGBA
                const currColRGB = [pixelData[i], pixelData[i + 1], pixelData[i + 2]]

                // // add the values to an array to check for popularity
                rgbVals.push([currColRGB[0], currColRGB[1], currColRGB[2]])
            }

            // sort based on luminance (highest first)
            rgbVals.sort((rgbValA, rgbValB) => {
                const lumA = getLuminance(rgbValA)
                const lumB = getLuminance(rgbValB)

                if (lumA > lumB) {
                    return -1 // place rgbValA before rgbValB
                } else {
                    return 1
                }
            })

            // find most popular colour by seeing how many matching colours there are in the image
            rgbVals.forEach((rgbVal) => {
                // choose values that are between the top 50 and 90% in brightness
                if ( rgbVals.indexOf(rgbVal) < rgbVals.length * 0.9 && rgbVals.indexOf(rgbVal) > rgbVals.length * 0.5) { 
                    const matchingVals = rgbVals.filter(val => val == rgbVal)
                    if (matchingVals.length > popularityCount) {
                        popularityCount = matchingVals.length
                        popularRgb = matchingVals[0] // set a new most popular colour
                    }
                }

            })

            // dispatch new values to redux store
            store.dispatch(updatePrimary({ rgbArray: popularRgb }))
        };
    }
}