# Tenth: song guessing game

Name the song from a tenth of a second of audio. Daily 5 (the same five songs for everyone each day, Helsinki time, from `daily.json`: 365 checked days, no Finnish songs), plus three modes: a 5-song run (Easy to Impossible), endless Unlimited (random difficulty), and 5-song games from 37 categories (plus 4 coming soon).

- Play: https://vkrtti.github.io/tenth/
- Audio: free 30-second Deezer previews, loaded with Deezer's public API (JSONP, no key, no server).
- Each category searches Deezer for on-topic playlists (by title), merges them, and keeps the best-known half; trending categories also take named artists' top tracks (DJ Mag Top 100).
- Before a song plays it is checked: release year (dated categories), album genre (genre categories), and in runs and Unlimited its most popular version decides the level.
- Difficulty in runs and Unlimited is worldwide fame (Deezer rank, lifted for songs found on many playlists); Finnish songs count double. A round never repeats an artist from the last 8 songs.
- Unlimited is English-only: no Finnish songs; exceptions are listed super hits and big electronic hits.
- Add `?audit` to the address to expose the song lists and filters in the browser console.
- Stats are kept in your browser (localStorage).

Single file: `index.html`. Open it via a web address (GitHub Pages or any static host), not straight from disk in an app preview, because some viewers block outside scripts.

## Privacy

No cookies, analytics or ads. Game stats, volume and cached song lists stay in the visitor's browser (localStorage). Fonts are self-hosted (Poppins, SIL OFL, see `fonts/OFL-LICENSE.txt`). Audio, covers and song data come straight from Deezer. Full notice: `privacy.html`.
