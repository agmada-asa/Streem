import { useEffect, useState } from "react";
import "./RollingTitleSpan.css"

function RollingTitleSpan({ title, widthStyle }: { title: string, widthStyle?: string }) {
    const [shouldAnimate, setShouldAnimate] = useState(false)
    const calcTime = title.length * 0.25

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

    // useEffect called on render and whenever title changes
    useEffect(() => {
        // get title element
        const titleElement = document.getElementById('song-title-' + title);

        // set whether elements should be animated
        if (titleElement) {
            const elementOverflowing = isOverflowing(titleElement);

            if (elementOverflowing) {
                setShouldAnimate(true)
            } else {
                setShouldAnimate(false)
            }
        }
    }, [title])

    return (
        <div className="title-wrapper">
            <div
                className={shouldAnimate ? "title-text-wrapper" : ""}
                style={{
                    animation: shouldAnimate ? `title-wrapper-animated ${calcTime}s linear infinite` : "" // set animation length to 0.5s for each letter
                }}
            >
                <div className={`${widthStyle || "w-48"} h-6`}>
                <span id={"song-title-" + title} className="font-semibold">{title}</span>
                </div>
            </div>
        </div>
    )
}

export default RollingTitleSpan