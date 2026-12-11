"""Egyptian-Arabic voice-over (female) with Gemini TTS: one request per line, saved as vo/line-<n>.wav (24 kHz mono). args: model voice [lines] [tag-with-voice]"""
import json, base64, subprocess, sys, urllib.request, urllib.error
MODEL = sys.argv[1] if len(sys.argv) > 1 else 'gemini-3.8-flash-tts'
VOICE = sys.argv[2] if len(sys.argv) > 2 else 'Sulafat'
STYLE = "[Egyptian Arabic, Cairene accent, warm and casual] "
LINES = [
    'عربيتك في دبي وعايز تشحنها لبلدك؟ ومش عارف تبدأ منين؟',
    'مع أوتوشيب… كل حاجة بقت من موبايلك.',
    'تختار عربيتك، والخدمة اللي تناسبك… وعرض السعر بيوصلك جاهز.',
    'ترفع ورقك في ثواني…',
    'وتتابع شحنتك خطوة بخطوة… من دبي، لحد باب بيتك.',
    'نزّل أوتوشيب… واشحن عربيتك وانت مطمّن.',
]
ONLY = [int(x) for x in sys.argv[3].split(',')] if len(sys.argv) > 3 else None
for n, text in enumerate(LINES, 1):
    if ONLY and n not in ONLY: continue
    body = {'contents': [{'parts': [{'text': STYLE + text}]}],
            'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': VOICE}}}}}
    req = urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent', json.dumps(body).encode(),
                                 {'Content-Type': 'application/json', 'x-goog-api-key': 'proxy-injected'})
    import time
    for attempt in range(6):
        try: d = json.load(urllib.request.urlopen(req, timeout=180)); break
        except urllib.error.HTTPError as e:
            if e.code != 429 or attempt == 5: raise
            time.sleep(20 * (attempt + 1))
    part = d['candidates'][0]['content']['parts'][0]['inlineData']
    raw = base64.b64decode(part['data']); out = f'vo/line-{n}' + (f'-{VOICE}' if len(sys.argv) > 4 else '') + '.wav'
    if 'wav' in part['mimeType']: open(out, 'wb').write(raw)
    else:   # raw 16-bit PCM
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', '-', out], input=raw, check=True)
    # trim leading/trailing silence
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', out, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse', out + '.t.wav'], check=True)
    subprocess.run(['mv', out + '.t.wav', out])
    dur = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out], capture_output=True, text=True).stdout.strip()
    print(n, dur, text)
