import { useEffect, useState } from "react";
import Artist from "../../interfaces/utility/Artist"
import "./RollingSpan.css"

function RollingSpan({ artists, widthStyle }: { artists: Artist[], widthStyle?: string }) {
    const [shouldAnimate, setShouldAnimate] = useState(false)
    const uniqueArtistsId = "artists" + Math.random().toString(36)

    const isOverflowing = (element: HTMLElement) => {
        const elementRect = element.getBoundingClientRect();
        const containerRect = element.parentElement?.getBoundingClientRect();

        if (containerRect) {
            return (
                elementRect.width > containerRect.width ||
                elementRect.height > containerRect.height
            );
        }
    }

    // useEffect called on render and whenever artists change
    useEffect(() => {
        // get artists element
        const artistsElement = document.getElementById(uniqueArtistsId);

        // set whether elements should be animated
        if (artistsElement) {
            const elementOverflowing = isOverflowing(artistsElement);

            if (elementOverflowing) {
                setShouldAnimate(true)
            } else {
                setShouldAnimate(false)
            }
        }
    }, [uniqueArtistsId])


    return (
        <div className="wrapper">
            <div
                className={shouldAnimate ? `text-wrapper ${widthStyle}` : `${widthStyle}`}
                style={{
                    animation: shouldAnimate ? `wrapper-animated ${artists.length * 5}s linear infinite` : "" // set animation length to 5s for each name
                }}
                id={uniqueArtistsId}>
                {artists.map((artist: Artist) => {
                    if (artists.indexOf(artist) != artists.length - 1) {
                        return (
                            <span key={artist.id}><a>{artist.name}</a>, </span>
                        )
                    } else {
                        return (
                            <span key={artist.id}><a>{artist.name}</a></span>
                        )
                    }
                })}
            </div>
        </div>
    )
}

export default RollingSpan