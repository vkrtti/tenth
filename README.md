# Tenth: song guessing game

Name the song from a tenth of a second of audio. Three modes: a 5-song run (Easy to Impossible), endless Unlimited (random difficulty), and 5-song games from 55 categories.

- Play: https://vkrtti.github.io/tenth/
- Audio: free 30-second Deezer previews, loaded with Deezer's public API (JSONP, no key, no server).
- Each category searches Deezer for popular playlists, merges them, and keeps the up-to-2,500 songs that appear on the most lists.
- Stats are kept in your browser (localStorage).

Single file: `index.html`. Open it via a web address (GitHub Pages or any static host), not straight from disk in an app preview, because some viewers block outside scripts.
