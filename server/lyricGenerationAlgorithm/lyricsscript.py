import os
from getlyrics import transcribe
from concurrent.futures import ThreadPoolExecutor

# Function to get music files and their parent folders
def get_music_files_with_parents(directory):
    music_files = []
    for root, dirs, files in os.walk(directory):
        for file in files:
            if file.endswith(('.mp3', '.wav', '.flac', '.m4a')):
                file_path = os.path.join(root, file)
                parent_folder = os.path.dirname(file_path)
                song_name = file.replace(".mp3", "")

                possible_lyrics_path = os.path.join(root, f"{song_name} lyrics.srt")

                if not os.path.isfile(possible_lyrics_path):
                   music_files.append((file_path, parent_folder, song_name))

                   
                
            if file == "lyrics.srt":
                file_path = os.path.join(root, file)
                try:
                    os.remove(file_path)
                except:
                    print("Error deleting lyrics.srt")
            
    return music_files

# Function to transcribe a list of music files
def transcribe_files(music_files):
    i = 0
    for music_file, parent_folder, song_name in music_files:
        transcribe(music_file, parent_folder, song_name)
        i += 1
        print(f"Transcribed File: {music_file}")
        print(f"Done {i} / {len(music_files)} ({(i / len(music_files)) * 100}%)")

# Main logic
if __name__ == "__main__":
    # Specify the music folder path relative to the script's location
    # The music folder should contain the raw audio files to be transcribed
    script_dir = os.path.dirname(os.path.abspath(__file__))
    music_folder = os.path.join(script_dir, "../src/assets/music")
    
    all_music_files = get_music_files_with_parents(music_folder)

    # Split music files into 5 roughly equal sections
    n = len(all_music_files)
    chunk_size = n // 5
    sections = [all_music_files[i:i + chunk_size] for i in range(0, n, chunk_size)]

    # Use ProcessPoolExecutor to transcribe sections concurrently
    with ThreadPoolExecutor(max_workers=5) as executor:
        executor.map(transcribe_files, sections)
