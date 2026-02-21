# Streem - Audio Streaming Service

> [!NOTE]  
> **Showcase Repository:** This project was developed as an end-to-end A-Level coursework assignment and relies on specific local folder structures (e.g., `/music/Artist/Album/Song.mp3`) and a pre-configured Firebase database. While the code is provided here to showcase the architecture, algorithms, and implementation, fully running it locally requires recreating these exact data dependencies.

![Streem Demo](https://via.placeholder.com/800x400?text=Streem+Audio+Streaming+Service)

Streem is an end-to-end, web-based audio streaming platform with integrated song recommendation features and automated lyric generation. Designed originally for A-Level coursework, this project showcases a full-stack architecture combining a React frontend, Node.js backend, and Python-based Machine Learning pipelines for audio analysis.

## 🚀 Key Features

- **Full-Featured Audio Player**: Stream music directly from the Node.js backend to the React client.
- **Smart Song Recommendations**: Custom recommendation algorithm using Cosine Similarity to compare 9 different audio features (tempo, energy, danceability, etc.) to suggest musically similar tracks.
- **Automated Lyric Generation**: Python scripts leverage the OpenAI Whisper ML model to transcribe audio files and generate `.srt` files for synchronized lyrics.
- **Audio Feature Extraction**: Python ML pipeline utilizing `librosa` to analyze raw audio and extract metadata used by the recommendation engine.
- **User Authentication & Management**: Secure OAuth login flow and data storage via Firebase Authentication and Firestore. Users can create playlists, like songs, and track their listening history.
- **Modern UI/UX**: Designed initially in Figma and implemented beautifully with Tailwind CSS and React.

## 🏗️ Architecture

The codebase is split into three main parts:

### 1. Client (`/client`)
Built with **React**, **TypeScript**, **Tailwind CSS**, and **Vite**. Provides the user-facing interface, audio player, playlist management, and Redux for global state management.

### 2. Server (`/server`)
A **Node.js** and **Express** backend written in **TypeScript**. Responsibilities include:
- Streaming audio chunks to the frontend.
- Handling interactions with the Firebase database (playlists, user profiles, likes).
- Running the recommendation algorithm by calculating cosine similarity on audio features stored in Firestore.
- Fetching track metadata and images from Spotify APIs.

### 3. Machine Learning Pipelines (`/server/audioFeaturesGeneration` & `/server/lyricGenerationAlgorithm`)
**Python** scripts designed to preprocess raw audio files before they are served:
- **Feature Extraction (`script.py`)**: Uses `librosa` to extract features (tempo, key, loudness, energy, valence, danceability, brightness, noisiness, percussiveEnergy) and saves them as JSON.
- **Lyric Generation (`lyricsscript.py`)**: Uses OpenAI's `whisper` model to generate SubRip Subtitle (`.srt`) files for songs. 
*Note: Ensure raw audio files are placed in `/server/src/assets/music` before running these scripts.*

---

## 🛠️ Tech Stack

- **Frontend**: React.js, TypeScript, Tailwind CSS, Vite, Redux Toolkit
- **Backend**: Node.js, Express, TypeScript, Axios
- **Database & Auth**: Firebase (Firestore & Authentication)
- **Audio Processing / ML**: Python, Librosa, NumPy, OpenAI Whisper
- **Design Tools**: Figma

---

## 💻 Local Development Reference

The instructions below are provided as a reference to how the project was run during development.

### Prerequisites
- [Node.js](https://nodejs.org/) (v16+ recommended)
- [Python 3.8+](https://www.python.org/)
- A [Firebase Project](https://firebase.google.com/) with Authentication and Firestore enabled.
- A [Spotify Developer Account](https://developer.spotify.com/) (for API credentials).

### 1. Cloning the Repository
```bash
git clone https://github.com/agmada-asa/Streem.git
cd Streem
```

### 2. Server Setup
```bash
cd server
npm install
```
Create a `.env` file in the `server` root directory (see `.env.example` for reference):
```env
PORT=3000
SPOTIFY_CLIENT_ID=your_spotify_client_id_here
SPOTIFY_CLIENT_SECRET=your_spotify_client_secret_here
```
Run the development server:
```bash
npm run dev
```

### 3. Client Setup
Open a new terminal window:
```bash
cd client
npm install
```
Run the Vite development server:
```bash
npm run dev
```

### 4. Running Python Scripts (Optional)
If you are adding new music, you will need to process it through the Python scripts.
Ensure you install the required dependencies:
```bash
pip install librosa numpy openai-whisper
```
Place your raw audio files in `server/src/assets/music`. Then, run the scripts:
```bash
# Generate audio features JSON
python server/audioFeaturesGeneration/script.py

# Generate Lyrics (.srt)
python server/lyricGenerationAlgorithm/lyricsscript.py
```
