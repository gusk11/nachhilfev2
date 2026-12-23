# Holt Untertitel von Chemie-Erklärvideos zum Auswerten. Ergebnis: chemie-transkripte.json neben dieser Datei.
# Einmal vorher:  pip install youtube-transcript-api yt-dlp
# Starten:        python chemie-untertitel.py     (dauert etwa 5 Minuten, kann man abbrechen und neu starten)
import json, sys, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
try:
    import yt_dlp
    from youtube_transcript_api import YouTubeTranscriptApi
except ImportError:
    sys.exit('Es fehlt etwas. Bitte zuerst ausführen: pip install youtube-transcript-api yt-dlp')
if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8')

THEMEN = ['galvanische Zelle', 'Elektrolyse', 'Redoxgleichung aufstellen', 'pH-Wert berechnen', 'Titration', 'Massenwirkungsgesetz', 'Satz von Hess']
KANAELE = {'musstewissen Chemie': 'musstewissen', 'Die Merkhilfe': 'merkhilfe', 'Chemie Bieso': 'bieso', 'Studytiger Chemie': 'studytiger',
           'Chemie simpleclub': 'simpleclub', 'Chemie Endlich Verstehen': 'endlich verstehen'}
DATEI = Path(__file__).resolve().parent / 'chemie-transkripte.json'

def suche(kt):
    k, t = kt
    try:
        with yt_dlp.YoutubeDL({'quiet': True, 'no_warnings': True, 'extract_flat': True}) as y:
            treffer = y.extract_info(f'ytsearch8:{k} {t}', download=False)['entries']
    except Exception:
        return []
    return [dict(id=e['id'], titel=e['title'], kanal=e['channel'], s=e['duration'], thema=t, fach='C') for e in treffer
            if e.get('duration') and 100 < e['duration'] < 2400 and KANAELE[k] in (e.get('channel') or '').lower()][:1]

fertig = {x['id']: x for x in json.loads(DATEI.read_text(encoding='utf-8'))} if DATEI.exists() else {}
print('Suche Videos ...', flush=True)
with ThreadPoolExecutor(4) as p:
    videos = {x['id']: x for liste in p.map(suche, [(k, t) for t in THEMEN for k in KANAELE]) for x in liste}
offen = [x for x in videos.values() if x['id'] not in fertig]
print(f'{len(videos)} gefunden, {len(offen)} noch zu holen', flush=True)
api = YouTubeTranscriptApi()
for i, x in enumerate(offen, 1):
    try:
        x['seg'] = [[round(a.start), a.text] for a in api.fetch(x['id'], languages=['de', 'de-DE'])]
        fertig[x['id']] = x
        DATEI.write_text(json.dumps(list(fertig.values()), ensure_ascii=False), encoding='utf-8')
        print(f"{i}/{len(offen)} ok      {x['kanal']}: {x['titel'][:60]}", flush=True)
    except Exception as e:
        print(f"{i}/{len(offen)} fehlt   {x['titel'][:60]} ({type(e).__name__})", flush=True)
        if type(e).__name__ in ('IpBlocked', 'RequestBlocked', 'TooManyRequests'):
            print('YouTube sperrt gerade dieses Netz. Später noch einmal starten.')
            break
    time.sleep(5)
print(f'Fertig: {len(fertig)} Transkripte in {DATEI}' if fertig else 'Keine Transkripte geholt.')
