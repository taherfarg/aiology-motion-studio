"""Transcribe each voice-over line back with Gemini to check what was actually spoken."""
import json, base64, urllib.request, glob, time
for f in sorted(glob.glob('vo/line-*.wav')):
    body = {'contents': [{'parts': [{'inline_data': {'mime_type': 'audio/wav', 'data': base64.b64encode(open(f, 'rb').read()).decode()}},
                                    {'text': 'Transcribe this Arabic audio exactly, with no commentary. Then on a new line rate pronunciation clarity 1-10 and name the dialect.'}]}]}
    req = urllib.request.Request('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent', json.dumps(body).encode(),
                                 {'Content-Type': 'application/json', 'x-goog-api-key': 'proxy-injected'})
    d = json.load(urllib.request.urlopen(req, timeout=120))
    print(f, '|', d['candidates'][0]['content']['parts'][0]['text'].strip().replace('\n', ' / ')); time.sleep(2)
