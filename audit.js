// Weekly check for Tenth. Loaded only with ?audit (see index.html); uses the window.T hook.
// Run in the live page:  T.weekly.start()  then poll  T.weekly.state  until done.
// It changes nothing by itself: it returns a report and a short list of Daily 5 repairs
// that tools/apply_daily.py validates and writes into daily.json.
(() => {
  if (!window.T) return
  const LV = ['easy', 'medium', 'hard', 'expert', 'impossible']
  const WINDOW = 60 // days ahead whose Daily songs are checked
  const isFi = c => T.CATS[c] && T.CATS[c][3] === 'fi'
  const hki = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Helsinki', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d)
  const dayNum = ymd => Math.round(Date.UTC(+ymd.slice(0, 4), +ymd.slice(5, 7) - 1, +ymd.slice(8, 10)) / 864e5)
  const key = (title, artist) => (title + '|' + artist).toLowerCase()
  const state = { stage: 'idle', done: false, err: [], changes: [], report: null, progress: '' }

  async function pickOne(lists, used, L, dayArtists, dayCats) {
    const Lv = LV[L]
    for (let k = 0; k < 30; k++) {
      const opts = T.UTIERS[Lv].filter(c => lists[c] && lists[c].length && !dayCats.has(c))
      const c = opts[Math.floor(Math.random() * opts.length)]; if (c == null) return null
      const band = T.bandOf(lists[c], Lv, c).filter(t => !used.has(key(t.title, t.artist)) && !dayArtists.has(t.artist.toLowerCase()) && !T.finnish(t))
      if (band.length < 2) continue
      const t = band[Math.floor(Math.random() * band.length)]
      // Easy to Hard: English only; Expert and Impossible: non-English only when well known
      if (!T.englishOk(t, c, Lv) && (L < 3 || T.rankOf(t) < 500000)) continue
      try {
        const tr = await T.dz('track/' + t.id); if (!tr || !tr.id || !tr.preview) continue
        if (await T.checkSong(t, tr, Lv)) continue
        const r = await T.dz('search?q=' + encodeURIComponent('artist:"' + t.artist + '" track:"' + t.title + '"') + '&limit=6')
        const top = Math.max(T.rankOf(t), ...((r && r.data) || []).filter(x => x.artist && x.artist.name.toLowerCase() === t.artist.toLowerCase()).map(x => x.rank || 0))
        if (T.effRank(t, top) >= T.RBAND[Lv][1]) continue
        used.add(key(t.title, t.artist))
        return [t.id, t.title, t.artist, t.m, c]
      } catch (e) {}
    }
    return null
  }

  async function run() {
    state.stage = 'daily'
    const data = await (await fetch('daily.json', { cache: 'no-cache' })).json()
    const n = data.days.length, todayIdx = ((dayNum(hki()) - dayNum(data.start)) % n + n) % n
    const from = todayIdx + 2, to = Math.min(n - 1, todayIdx + WINDOW)
    const used = new Set(); data.days.forEach(([a]) => a.forEach(e => e && used.add(key(e[1], e[2]))))
    // 1. which songs in the window lost their preview (or, at Expert and Impossible, became too well known)
    const dead = []
    const slots = []
    for (let d = from; d <= to; d++) for (let w = 0; w < 2; w++) for (let L = 0; L < 5; L++) { const e = data.days[d][w][L]; if (e) slots.push([d, w, L, e]) }
    let i = 0
    await Promise.all([1, 2, 3, 4].map(async () => {
      while (i < slots.length) {
        const [d, w, L, e] = slots[i++]
        try {
          const tr = await T.dz('track/' + e[0])
          if (!tr || !tr.id || !tr.preview) dead.push([d, w, L, e])
          // Expert and Impossible: a song that has become too well known for its level (a signature hit, or
          // ranked above the level) is replaced too, so the hard Daily slots stay hard
          else if (w === 0 && L >= 3 && await T.checkSong({ id: e[0], title: e[1], artist: e[2], sc: tr.rank || 0, c: e[4] }, tr, LV[L]) === 'fame') dead.push([d, w, L, e])
        } catch (err) { /* network trouble: leave it, check next week */ }
        state.progress = 'daily ' + i + '/' + slots.length
      }
    }))
    // 2. replacements, only where needed
    state.stage = 'replace'
    const lists = {}
    if (dead.length) for (const c of [...new Set(Object.values(T.UTIERS).flat())]) lists[c] = await T.catTracks(c, () => {})
    for (const [d, w, L, e] of dead) {
      const day = data.days[d], A = new Set(), C = new Set()
      day.flat().forEach(x => x && x !== e && A.add(x[2].toLowerCase()))
      day[w].forEach((x, LL) => x && LL !== L && C.add(x[4]))
      const rep = await pickOne(lists, used, L, A, C)
      state.changes.push({ day: d, which: w ? 'spare' : 'song', level: LV[L], old: e, new: rep })
      state.progress = 'replaced ' + state.changes.length + '/' + dead.length
    }
    // 3. category drift, report only
    state.stage = 'categories'
    const cats = []
    for (let c = 0; c < T.CATS.length; c++) {
      if (!T.CATS[c] || T.OPT(c).soon) continue
      try {
        const l = await T.catTracks(c, () => {}), s = l.slice().sort(() => Math.random() - .5).slice(0, 15), bad = []
        for (const t of s) {
          try { const tr = await T.dz('track/' + t.id); const why = tr && tr.id ? await T.checkSong(t, tr, 'x') : 'gone'; if (why) bad.push(t.title + ' – ' + t.artist + ' [' + why + ']') } catch (e) {}
        }
        cats.push({ c, name: T.CATS[c][0], songs: l.length, checked: s.length, bad })
      } catch (e) { cats.push({ c, name: T.CATS[c][0], error: String(e) }) }
      state.progress = 'categories ' + cats.length
    }
    state.report = { date: hki(), todayIdx, window: [from, to], dailyChecked: slots.length, dead: dead.length, replaced: state.changes.filter(x => x.new).length, notReplaced: state.changes.filter(x => !x.new).length, cats }
    state.stage = 'done'; state.done = true
  }
  // 4. wrong-category check: a fifth of the categories each week, so each is read every 5 weeks. It lists the songs a
  // player can really get (they passed the game's own checks) with what Deezer knows, for a person or Claude to judge.
  // T.weekly.cats()  or  T.weekly.cats([10, 24])  then poll T.weekly.cstate; T.weekly.table(c) gives one category as text
  const cstate = { stage: 'idle', done: false, progress: '', err: [], group: [], res: {} }
  const wk = () => Math.floor((dayNum(hki()) + 3) / 7)      // changes on Mondays
  const groupOf = w => T.CATS.map((x, c) => c).filter(c => T.CATS[c] && !T.OPT(c).soon).filter((c, i) => i % 5 === w % 5)
  async function cats(ids) {
    cstate.group = ids || groupOf(wk()); cstate.stage = 'running'
    for (const c of cstate.group) {
      const R = cstate.res[c] = { name: T.CATS[c][0], songs: 0, rows: [], out: 0, artists: [] }
      try {
        const l = T.OPT(c).caps ? await T.catTracks(c, () => {}) : (await T.catTracks(c, () => {})).slice(), n = R.songs = l.length
        const per = {}; l.forEach(t => per[t.artist] = (per[t.artist] || 0) + 1)
        R.artists = Object.entries(per).sort((a, b) => b[1] - a[1]).slice(0, 10)
        const lv = i => LV.find(x => i / n < T.DIFFS[x].fband[1])
        // every Easy and Medium song, and a spread of about 90 from the harder levels
        const em = [], rest = []; l.forEach((t, i) => { const L = lv(i); if (L) (LV.indexOf(L) < 2 ? em : rest).push([i, t, L]) })
        const step = Math.max(1, rest.length / 90), shift = Math.random() * step, pick = em.slice(0, 160)
        for (let k = shift; k < rest.length; k += step) pick.push(rest[Math.floor(k)])
        let i = 0
        await Promise.all([1, 2, 3, 4, 5].map(async () => {
          while (i < pick.length) {
            const [pos, t, L] = pick[i++]
            cstate.progress = R.name + ' ' + i + '/' + pick.length + ' (' + (cstate.group.indexOf(c) + 1) + ' of ' + cstate.group.length + ')'
            try {
              const tr = await T.dz('track/' + t.id); if (!tr || !tr.id) continue
              if (await T.checkSong(t, tr, L)) { R.out++; continue }
              const [al, ar, fy] = await Promise.all([tr.album ? T.dz('album/' + tr.album.id) : null, T.dz('artist/' + tr.artist.id), T.firstYear(t, tr)])
              const end = T.DECADE_END[c], g = ((al && al.genres && al.genres.data) || []).map(x => x.id), why = []
              if (end && !T.trueDecade(t) && fy < 9999 && (fy > end || fy < end - 9)) why.push('year?')
              R.rows.push([pos, L[0].toUpperCase(), t.title + ' – ' + t.artist, fy, g.slice(0, 3).join('/'), Math.round(((ar && ar.nb_fan) || 0) / 1000) + 'k', why.join(' ')])
            } catch (e) {}
          }
        }))
        R.rows.sort((a, b) => a[0] - b[0])
      } catch (e) { cstate.err.push(R.name + ': ' + e) }
    }
    cstate.stage = 'done'; cstate.done = true
  }
  const table = c => { const R = cstate.res[c]; return R ? R.name + ' (category ' + c + '): ' + R.songs + ' songs, ' + R.rows.length + ' read, ' + R.out + ' skipped by the game. Most songs: ' + R.artists.map(a => a.join(' ')).join(', ') + '\n' + R.rows.map(r => r.slice(1).join(' | ')).join('\n') : 'not read' }
  T.weekly = { cstate, table, groupOf, cats: ids => { if (cstate.stage !== 'running') { cstate.done = false; cats(ids).catch(e => { cstate.err.push(String(e)); cstate.done = true }) } return 'started ' + (ids || groupOf(wk())).map(c => T.CATS[c][0]).join(', ') }, state, start: () => { if (state.stage === 'idle') run().catch(e => { state.err.push(String(e)); state.done = true }); return 'started' } }
})()
