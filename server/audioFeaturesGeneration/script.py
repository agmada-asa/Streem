from concurrent.futures import ThreadPoolExecutor
import json
import librosa
import numpy as np
import os

# Function to get music files and their parent folders
def get_music_files_with_parents(directory):
    music_files = []
    for root, dirs, files in os.walk(directory):
        for file in files:
            if file.endswith(('.mp3', '.wav', '.flac', '.m4a')):
                file_path = os.path.join(root, file)
                parent_folder = os.path.dirname(file_path)
                song_name = file.replace(".mp3", "")

                possible_features_path = os.path.join(root, f"{song_name} audio features.json")

                if not os.path.isfile(possible_features_path):
                   music_files.append((file_path, parent_folder, song_name))

            
    return music_files

def get_audio_features(audio_file):
  y, sr = librosa.load(audio_file)
  # Tempo
  tempo, beat_frames = librosa.beat.beat_track(y=y, sr=sr)

  chroma = librosa.feature.chroma_stft(y=y, sr=sr)
  chroma_mean = chroma.mean(axis=1)
  key_idx = np.argmax(chroma_mean)
  # KEYS ARE 0 - 11 (11 and 0 are clos)
  # keys = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
  # key = keys[key_idx]

  # 3. Estimate loudness (RMS energy)
  rms = librosa.feature.rms(y=y)
  loudness_db = librosa.amplitude_to_db(rms, ref=np.max)
  average_loudness = np.mean(loudness_db)

  # 4. Estimate energy (using the RMS energy)
  energy = np.mean(rms)

  print(tempo)

  # Valence (based on energy and tempo)
  if(type(tempo) != "_FloatLike_co"):
    try:
        valence = (energy + float(tempo[0])) / 2
    except:
        valence = (energy + float(tempo)) / 2
  else:
      valence = (energy + float(tempo)) / 2

  # 7. Danceability approximation (based on beat and rhythm analysis)
  onset_env = librosa.onset.onset_strength(y=y, sr=sr)
  danceability = np.mean(onset_env)

  # 1. Brightness: Spectral Centroid
  spectral_centroid = librosa.feature.spectral_centroid(y=y, sr=sr)
  brightness = np.mean(spectral_centroid)

  # 2. Noisiness: Zero Crossing Rate (ZCR)
  zcr = librosa.feature.zero_crossing_rate(y=y)
  noisiness = np.mean(zcr)

  # 3. Percussiveness: Harmonic/Percussive Source Separation (HPS)
  harmonic, percussive = librosa.effects.hpss(y)
  percussive_energy = np.mean(librosa.feature.rms(y=percussive))

  if(type(tempo) != "_FloatLike_co"):
      try:
          features = {
            "tempo": float(tempo[0]),
            "key": float(key_idx),
            "loudness": float(average_loudness),
            "energy": float(energy),
            "valence": float(valence),
            "danceability": float(danceability),
            "brightness": float(brightness),
            "noisiness": float(noisiness),
            "percussiveEnergy": float(percussive_energy)
            }
      except:
          features = {
            "tempo": float(tempo),
            "key": float(key_idx),
            "loudness": float(average_loudness),
            "energy": float(energy),
            "valence": float(valence),
            "danceability": float(danceability),
            "brightness": float(brightness),
            "noisiness": float(noisiness),
            "percussiveEnergy": float(percussive_energy)
            }

  else:
      features = {
      "tempo": float(tempo),
      "key": float(key_idx),
      "loudness": float(average_loudness),
      "energy": float(energy),
      "valence": float(valence),
      "danceability": float(danceability),
      "brightness": float(brightness),
      "noisiness": float(noisiness),
      "percussiveEnergy": float(percussive_energy)
    }

  return features

def generateFeatures(music_file, parent_folder, song_name):
    

    audioFeatures = get_audio_features(music_file)

    print(audioFeatures)

    output_path = f"{parent_folder}/{song_name} audio features.json"

    with open(output_path, 'w') as json_file:
        json.dump(audioFeatures, json_file)


    print(f"Audio Features File: {parent_folder}/{song_name} audio features.json")
    
        

def minimain(all_music_files):
    i = 0

    for item in all_music_files:
        generateFeatures(
            music_file=item[0],
            parent_folder=item[1],
            song_name=item[2]
            )
        
        i += 1

        print(f"Done {i} / {len(all_music_files)} ({(i / len(all_music_files)) * 100}%)")


if __name__ == "__main__":
    # Specify the music folder path relative to the script's location
    # The music folder should contain the raw audio files (.mp3, .wav, .flac, .m4a) to be processed
    script_dir = os.path.dirname(os.path.abspath(__file__))
    music_folder = os.path.join(script_dir, "../src/assets/music")
    
    all_music_files = get_music_files_with_parents(music_folder)

    minimain(all_music_files=all_music_files)