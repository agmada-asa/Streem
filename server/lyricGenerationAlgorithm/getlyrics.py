import whisper # type: ignore
from datetime import datetime

def format_timestamp(seconds: float) -> str:
    """
    Convert seconds to SRT format timestamp: hours:minutes:seconds,milliseconds
    """
    hours = int(seconds // 3600)
    minutes = int((seconds % 3600) // 60)
    seconds = int(seconds % 60)
    milliseconds = int((seconds - int(seconds)) * 1000)
    return f"{hours:02}:{minutes:02}:{seconds:02},{milliseconds:03}"

def transcribe_audio(audio_file_path: str) -> dict:
    model = whisper.load_model("medium")
    return model.transcribe(audio_file_path)

def write_srt_file(transcript: dict, srt_file_path: str):
    """
    Write the transcribed segments to an SRT file.
    """
    segments = transcript["segments"]
    
    with open(srt_file_path, "w", encoding="utf-8") as srt_file:
        for i, segment in enumerate(segments):
            start_time = format_timestamp(segment["start"])
            end_time = format_timestamp(segment["end"])
            text = segment["text"].strip()

            # Write each segment in the SRT format
            srt_file.write(f"{i + 1}\n")
            srt_file.write(f"{start_time} --> {end_time}\n")
            srt_file.write(f"{text}\n\n")

def transcribe(audioPath: str, audioFolder: str, songName: str):
    transcript = transcribe_audio(audioPath)

    srt_output_path = f"{audioFolder}/{songName} lyrics.srt"
    write_srt_file(transcript, srt_output_path)

    print(f"SRT file saved to {srt_output_path}")
