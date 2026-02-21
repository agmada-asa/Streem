import { useEffect } from "react"
import { PageProps } from "../../interfaces/props/PageProps"

function Page({ children, className, title }: PageProps) {
    useEffect(() => {
        const audio: HTMLAudioElement | null = document.querySelector("audio")

        // only set the given title if audio is not playing
        if (audio && audio.paused) {
            document.title = title || "Streem"
        }
        
    }, [title])

    return (
        <div className={"bg-slate-900 p-2 rounded-md h-full flex flex-col " + className}>
            {children}
        </div>
    )
}

export default Page