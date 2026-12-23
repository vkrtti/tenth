# Fixing a song that is in the wrong category

All of this is in `index.html`. Category numbers are the positions in `CATS`.

| Problem | Where |
|---|---|
| Artist doesn't belong in a category | `NOT_IN[number]`: the name in lower case with no spaces or marks (`ck(name)`) |
| One song doesn't belong | `NOT_SONG[number]`: the title as `canon(title)` |
| Wrong decade (60s–2010s) | `SONG_DEC`: `"Title|Artist"` under its true decade (6–9 = 60s–90s, 0 = 2000s, 1 = 2010s); whole acts in `ACT_DEC` |
| French act with English-looking titles | `NOT_EN` |
| Only on the easy levels by mistake | `CULT` (never Easy or Medium) |
| Finnish rap: too many or too few of an artist, or a hit on the wrong level | `FI_RAP_CAPS`, `FI_RAP_HITS`, and raise `v` on that category's line |
| All-time rap: a big hit is missing | `RAP_SURE`, and raise `v` on that line |
| Group missing from Boy bands, or band from All-time metal | `BAND_LIST`, `METAL_ALL`, and raise `v` |

After a change to `NOT_IN`, `NOT_SONG` or `NOT_EN`, raise the number in `CKEY` so saved lists are rebuilt. Always give `BUILD` a new, higher stamp.
Then run `python3 tools/smoke.py`, push, and check the category on the live page with `T.weekly.cats([number])`.
