const PlayingIndicator = ({ className }: {className?: string}) => {
    return (
        <div className={"w-2 h-2 rounded-full bg-blue-400 animate-playing-pulse " + className}>
        </div>
    )
}
export default PlayingIndicator