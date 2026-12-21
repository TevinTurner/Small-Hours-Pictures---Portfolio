# Project notes template

One write-up per project, for shows and tools alike. It is built to be read by two people at once:

- a **creative technology** hiring manager, who is looking for taste and craft;
- an **AI / automation** hiring manager, who is looking for a problem, a working system, and proof people used it.

Every section below gives each of them something. Fill it in after the project is finished, while you still remember the decisions. Aim for 250 to 400 words in total. Short sentences. Only real numbers.

---

## The template

**Title** · Series / Tool · Year
**My role:** what you did yourself (e.g. "Writer, director, editor; built the pipeline").

### 1. The goal
One or two sentences. What you set out to make, and for whom.
> e.g. [A 6-episode vertical drama about ___, made to be watched on a phone at 2 a.m.]

### 2. The hard part
The real constraint. This is where the two audiences meet: a creative problem that needed a technical answer.
> e.g. [Keeping one character's face consistent across 40 generated shots.]

### 3. The workflow
The pipeline, step by step, with the actual tools. A list is fine.
> e.g.
> 1. [Script in ___]
> 2. [Character reference sheet in Higgsfield (model: ___)]
> 3. [Shots generated from a shot list; ___ takes per shot]
> 4. [Edit and sound in ___]

### 4. What I built or automated
The engineering part: a script, a tool, a prompt system, a template. Say what it replaced.
> e.g. [A prompt template that locks lighting and lens per scene, so shots match without hand-fixing.]

### 5. Two decisions, and why
The taste part. Choices someone else might have made differently.
> e.g. [Cut the score entirely in episode 2, because ___.]

### 6. What went wrong
One honest problem and how you fixed it. Interviewers ask about this anyway.

### 7. The result
Only facts you can back up: runtime, number of episodes or shots, time per episode before and after, views or completion rate if you have them. If there's no number yet, say what happened instead ("Used for every episode since").

### 8. Next time
One line on what you'd change or build next.

---

## The short version (goes on the site)

The show page has a **How it was made** footnote under each episode's synopsis (the `made` field in `src/data/productions.json`). Use two or three sentences pulled from sections 2, 3 and 7:

> [The hard part] + [how the workflow solved it] + [the result].

The full write-up can live in a doc you link to from an application, or become its own page later.

---

## Rules
- Never round up a number or borrow one from another project.
- Name the tools. "AI" alone tells a hiring manager nothing.
- Say "I" for what you did and name anyone or anything else that did part of it.
- No adjectives about your own work ("stunning", "innovative"). Show the decision and let them judge.
