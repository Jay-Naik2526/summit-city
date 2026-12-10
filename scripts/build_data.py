"""Builds the extra data files Summit City ships with.

Usage (from the project folder):
  python3 -I scripts/build_data.py <company-repo-dir> <neetcode-problemSiteData.json> <courses_research.json>

Inputs:
  - github.com/liquidslr/leetcode-company-wise-problems (each company folder has
    "5. All.csv" plus 30-day / 3-month / 6-month lists)
  - github.com/neetcode-gh/leetcode/.problemSiteData.json (YouTube id per problem)
  - courses_research.json: programs -> courses -> modules, read from coursera.org

  - scripts/leetcode-paid-fnv.txt: FNV-1a hashes (base 36) of every LeetCode
    premium slug, taken from leetcode.com/api/problems/all. Premium problems are
    left out of every list so all suggestions are free.

Outputs:
  - src/data/extras.json        videos + top companies for the 150 plan problems
  - public/data/companies.json  per-company most-asked lists, loaded on demand
  - src/data/programs.json      the real course and module structure
"""
import csv, json, os, sys

repo, neetcode_path, courses_path = sys.argv[1], sys.argv[2], sys.argv[3]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

plan = json.load(open(os.path.join(ROOT, 'src/data/plan.json')))
slug_of = lambda link: link.rstrip('/').split('/')[-1]
plan_slugs = {slug_of(p['link']): p['id'] for p in plan['problems']}

# Videos for the free replacement problems, which NeetCode does not cover
EXTRA_VIDEOS = {
    '01-matrix': '2c7veIUvWNE',
    'find-if-path-exists-in-graph': 'I4RegQ75Evw',
    'number-of-provinces': 'UgBcBFRatDU',
    'find-all-possible-recipes-from-given-supplies': 'I5vB2_SIQBc',
    'determine-if-two-events-have-conflict': '53pBLRbMFHo',
    'divide-intervals-into-minimum-number-of-groups': 'craWXx17gf0',
}

nc = {x['link'].strip('/'): x for x in json.load(open(neetcode_path))}
videos = {}
for slug, pid in plan_slugs.items():
    v = (nc.get(slug) or {}).get('video') or EXTRA_VIDEOS.get(slug)
    if not v:
        raise SystemExit(f'No video for {slug}')
    videos[str(pid)] = v

# Premium filter
def fnv(text):
    h = 0x811C9DC5
    for ch in text:
        h ^= ord(ch)
        h = (h * 0x01000193) & 0xFFFFFFFF
    return h

def b36(n):
    digits = '0123456789abcdefghijklmnopqrstuvwxyz'
    out = ''
    while n:
        n, r = divmod(n, 36)
        out = digits[r] + out
    return out or '0'

PAID = set(open(os.path.join(ROOT, 'scripts/leetcode-paid-fnv.txt')).read().split())
is_paid = lambda slug: b36(fnv(slug)) in PAID
assert is_paid('meeting-rooms-ii') and not is_paid('two-sum')
for slug in plan_slugs:
    if is_paid(slug):
        raise SystemExit(f'Plan problem {slug} is premium')

# Companies
def read(path):
    if not os.path.exists(path):
        return []
    with open(path, newline='', encoding='utf-8') as f:
        return list(csv.DictReader(f))

companies = []
for name in sorted(os.listdir(repo)):
    d = os.path.join(repo, name)
    if not os.path.isdir(d) or name.startswith('.'):
        continue
    rows = read(os.path.join(d, '5. All.csv'))
    if not rows:
        continue
    recent = set()
    for f in ('1. Thirty Days.csv', '2. Three Months.csv', '3. Six Months.csv'):
        recent |= {slug_of(r['Link']) for r in read(os.path.join(d, f))}
    probs = []
    for r in rows:
        try:
            freq = float(r['Frequency'])
        except (ValueError, KeyError):
            continue
        slug = slug_of(r['Link'])
        if is_paid(slug):
            continue
        probs.append({
            'slug': slug,
            'title': r['Title'],
            'difficulty': r['Difficulty'].capitalize(),
            'freq': round(freq, 1),
            'recent': slug in recent,
        })
    probs.sort(key=lambda x: -x['freq'])
    companies.append({'name': name, 'count': len(probs), 'problems': probs})

# Per plan problem: companies ranked by how often they ask it
per_problem = {str(pid): [] for pid in plan_slugs.values()}
score = {}
for c in companies:
    for p in c['problems']:
        if p['slug'] in plan_slugs:
            per_problem[str(plan_slugs[p['slug']])].append([c['name'], p['freq'], 1 if p['recent'] else 0])
        s = score.setdefault(p['slug'], {'title': p['title'], 'difficulty': p['difficulty'], 'companies': 0, 'freq': 0.0, 'recent': 0})
        s['companies'] += 1
        s['freq'] += p['freq']
        s['recent'] += 1 if p['recent'] else 0
size = {c['name']: c['count'] for c in companies}
for k in per_problem:
    # most frequent first; ties go to recent, then to companies with bigger lists
    per_problem[k].sort(key=lambda x: (-x[1], -x[2], -size[x[0]], x[0]))

extras = {
    'source': {
        'companies': 'github.com/liquidslr/leetcode-company-wise-problems',
        'videos': 'NeetCode (youtube.com/@NeetCode) where available',
    },
    'videos': videos,
    'companyCount': {k: len(v) for k, v in per_problem.items()},
    'companies': {k: v[:12] for k, v in per_problem.items()},
}
json.dump(extras, open(os.path.join(ROOT, 'src/data/extras.json'), 'w'), separators=(',', ':'))

# Most asked problems outside the plan: asked by many companies, recently
extra_pool = [
    {'slug': s, **v} for s, v in score.items() if s not in plan_slugs
]
extra_pool.sort(key=lambda x: (-(x['companies'] + 0.5 * x['recent']), -x['freq']))
most_asked = [
    {'slug': x['slug'], 'title': x['title'], 'difficulty': x['difficulty'], 'companies': x['companies'], 'recent': x['recent']}
    for x in extra_pool[:100]
]

top = sorted(companies, key=lambda c: -c['count'])
os.makedirs(os.path.join(ROOT, 'public/data'), exist_ok=True)
json.dump(
    {
        'source': 'github.com/liquidslr/leetcode-company-wise-problems',
        'mostAsked': most_asked,
        # NeetCode solution videos for any problem in these lists
        'videos': {slug: v['video'] for slug, v in nc.items() if v.get('video') and slug in score},
        'companies': [
            {'name': c['name'], 'count': c['count'], 'problems': [
                [p['slug'], p['title'], p['difficulty'], p['freq'], 1 if p['recent'] else 0] for p in c['problems'][:60]
            ]}
            for c in top
        ],
    },
    open(os.path.join(ROOT, 'public/data/companies.json'), 'w'),
    separators=(',', ':'),
)

# Programs
json.dump(json.load(open(courses_path)), open(os.path.join(ROOT, 'src/data/programs.json'), 'w'), indent=2)

with_companies = sum(1 for v in per_problem.values() if v)
print(f'videos: {len(videos)}/150, problems with company data: {with_companies}/150, companies: {len(companies)}, shipped: {len(top)}')
