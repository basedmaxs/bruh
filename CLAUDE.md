# Why It Works Shorts

The rules for this folder are in `AGENTS.md`. Read it now and follow it.

@AGENTS.md

For anything about a short, use the **why-it-works-shorts** skill
(`.claude/skills/why-it-works-shorts/SKILL.md`, with `references/` beside it). The second agent, `picture-reviewer`,
is defined in `.claude/agents/picture-reviewer.md`: after the stills and after the final render, call it (Task tool)
with the short's name; see section 5 of the skill.
If the project is not installed yet, follow `INSTALL.md`.

## Lessons

`LESSONS.md` in this folder holds what earlier fixes taught, one short rule per line. If it exists, read it before
you write a script or build a short, and follow it. It is not part of the zip, so an update never replaces it.

## AI Quest Studio

When a prompt says it comes from AI Quest Studio, follow the STUDIO RULES in that prompt: print its markers,
never ask a question in chat (stop with a marker instead), and write the results to the job files it names.
Where those rules and this file differ, the STUDIO RULES win. `studio.json` in this folder describes this style
to the studio; nothing else reads it.
