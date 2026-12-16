#!/usr/bin/env python3
"""Apply the weekly check's Daily 5 repairs to daily.json, or refuse.

Usage: python3 tools/apply_daily.py changes.json [daily.json]
changes.json is T.weekly.state.changes from audit.js.
Exit 0 and write the file only if every check passes; otherwise print why, exit 1, change nothing.
"""
import json, sys, datetime, zoneinfo

FINNISH = set(range(23, 32))   # Finnish category indices
SOON = {36, 37, 38, 39}        # coming-soon categories
MAX_CHANGES = 40               # more than this in one week means something is off

def fail(msg):
    print('REFUSED:', msg); sys.exit(1)

def entry_ok(e):
    return (isinstance(e, list) and len(e) == 5 and isinstance(e[0], int) and e[0] > 0
            and all(isinstance(x, str) and x.strip() for x in e[1:3]) and isinstance(e[3], str)
            and isinstance(e[4], int) and 0 <= e[4] <= 40 and e[4] not in FINNISH and e[4] not in SOON)

def main():
    changes = json.load(open(sys.argv[1]))
    path = sys.argv[2] if len(sys.argv) > 2 else 'daily.json'
    data = json.load(open(path))
    days = data.get('days')
    if not isinstance(days, list) or len(days) < 30: fail('daily.json has no usable day list')
    start = datetime.date.fromisoformat(data['start'])
    today = datetime.datetime.now(zoneinfo.ZoneInfo('Europe/Helsinki')).date()
    n = len(days); today_idx = ((today - start).days % n + n) % n
    if not isinstance(changes, list): fail('changes is not a list')
    applied = [c for c in changes if c.get('new')]
    if len(applied) > MAX_CHANGES: fail(f'{len(applied)} replacements in one run (limit {MAX_CHANGES})')
    levels = ['easy', 'medium', 'hard', 'expert', 'impossible']
    for c in applied:
        d, L, w = c['day'], levels.index(c['level']), 1 if c['which'] == 'spare' else 0
        if not (today_idx + 2 <= d < n): fail(f'day {d} is today, tomorrow or outside the list')
        if days[d][w][L] != c['old']: fail(f'day {d} {c["which"]} {c["level"]} changed since the check ran')
        if not entry_ok(c['new']): fail(f'bad replacement entry {c["new"]}')
        days[d][w][L] = c['new']
    # whole-file checks after the change
    prim_ids = {}
    for d, day in enumerate(days):
        if len(day) != 2 or any(len(x) != 5 for x in day): fail(f'day {d} has the wrong shape')
        for L in range(5):
            if not (day[0][L] or day[1][L]): fail(f'day {d} level {L} has no song and no spare')
        for w in range(2):
            for e in day[w]:
                if e is not None and not entry_ok(e): fail(f'day {d} has a bad entry {e}')
        for e in day[0]:
            if e: prim_ids.setdefault(e[0], []).append(d)
    for c in applied:
        if c['which'] == 'song' and len(prim_ids[c['new'][0]]) > 1: fail(f'replacement {c["new"][1]} already plays on days {prim_ids[c["new"][0]]}')
    json.dump(data, open(path, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(f'OK: {len(applied)} replacement(s) written; {len(changes) - len(applied)} dead song(s) left to the spare')

if __name__ == '__main__':
    main()
