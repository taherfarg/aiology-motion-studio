# AIOLOGY workspace

The production project is aiology-motion-studio/. Read its AGENTS.md and use its canonical skill at aiology-motion-studio/.agents/skills/aiology-motion-studio/SKILL.md for relevant production requests.

## Short-film templates

aiology-next-word/ holds finished 9:16 films that are also templates. For "make a video like X" or new words in an existing look, do not copy a film's code: `node scripts/make.mjs new <template> <name>`, edit only the `to` values in videos/<name>.json, check `look`, then `film`. See aiology-next-word/templates/README.md. New films with voice-over and sound effects (paper collage, the voice leads the picture): aiology-next-word/src/films/series/BRIEF.md. Voice-over: aiology-next-word/voice/README.md. Never commit voice recordings, generated speech or sound-effect files; this repository is public.

## CodeGraph

Prefer configured CodeGraph tools for structural questions: context for task context, explore for grouped source, search for named definitions, callers/callees for call edges, impact for changes, node for a specific signature, files for indexed paths, status for index health. Trust AST results; do not repeat them with grep or delegate architecture exploration. Use rg for literal text or an already identified file. Allow the file watcher about 500 ms after writes.

If .codegraph is absent or the server reports not initialized, ask whether to run codegraph init -i. Tools may require a Codex reload after configuration; CLI availability is not proof of MCP availability.
