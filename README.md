# Tenth: song guessing game

Name the song from a tenth of a second of audio. Daily 5 (the same five songs for everyone each day, Helsinki time, from `daily.json`: 365 checked days, no Finnish songs), plus three modes: a 5-song run (Easy to Impossible), endless Unlimited (random difficulty), and 5-song games from 37 categories (plus 4 coming soon).

- Play: https://vkrtti.github.io/tenth/
- Audio: free 30-second Deezer previews, loaded with Deezer's public API (JSONP, no key, no server).
- Each category searches Deezer for on-topic playlists (by title), merges them, and keeps the best-known half; trending categories also take named artists' top tracks (DJ Mag Top 100).
- Before a song plays it is checked: release year (dated categories), album genre (genre categories), and in runs and Unlimited its most popular version decides the level.
- Difficulty in runs and Unlimited is worldwide fame (the best Deezer rank of any version of the song); Finnish songs count double. In categories mode it is the song's place in that category's ranking.
- Expert and Impossible never take a well-known song: not an artist's signature hit (one of the 3 biggest songs of an artist with 1.5M+ fans, 5 biggest with 700k+ for Impossible, or an artist's biggest song when it is a hit itself), not a song found in several categories' lists, and in categories mode not a song ranked 790k+ (Expert) or 720k+ (Impossible) anywhere. Deezer rank is today's streams, so older mega-hits sink; these signals catch them.
- No repeats: the last 800 songs heard in the browser and the last 8 artists are remembered across games (local storage only). New picks prefer unheard songs, then those heard longest ago; a level that runs out of songs widens its range instead of repeating.
- Unlimited is English-only: no Finnish songs; exceptions are listed super hits and big electronic hits.
- Add `?audit` to the address to expose the song lists and filters in the browser console.
- Stats are kept in your browser (localStorage).

Single file: `index.html`. Open it via a web address (GitHub Pages or any static host), not straight from disk in an app preview, because some viewers block outside scripts.

## Privacy

No cookies, analytics or ads. Game stats, volume and cached song lists stay in the visitor's browser (localStorage). Fonts are self-hosted (Poppins, SIL OFL, see `fonts/OFL-LICENSE.txt`). Audio, covers and song data come straight from Deezer. Full notice: `privacy.html`.
