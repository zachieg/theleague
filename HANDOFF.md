# DPL website: handoff

**The site:** https://dingus.academy (backup link: https://theleague-chi.vercel.app)

## Running the league (no tech needed)

Open the site, click **Commissioner**, and enter the password (ask Zach). Edit buttons appear on every page. Changes save right away and everyone sees them.

That's all you need week to week.

## Changing the site itself

1. Make a free [GitHub](https://github.com) account and send Zach your username. Accept the invite email GitHub sends you.
2. In GitHub, go to **Settings → Emails** and turn on **Keep my email addresses private**.
3. Install [Claude Code](https://claude.com/claude-code).
4. Copy everything in the box below, paste it into Claude Code, and follow along. Claude does the rest.

```text
I'm one of the new commissioners of DPL (Dpong league), our league
at Northwestern ZBT. I might be newer to
coding, so use simple language, go one step at a time, and ask me before doing
anything that can't be undone.

ABOUT THE SITE
- Live site: https://dingus.academy (also at https://theleague-chi.vercel.app)
- Code: https://github.com/zachieg/theleague (public). I've been added as a collaborator.
- Every push to the main branch goes live automatically in about a minute (Vercel).
- The league data (teams, scores, odds, etc.) is in a Supabase database. The
  connection details are already in the repo's .env file, so there's nothing to set up.

PLEASE SET ME UP
1. Check that Git and Node.js (LTS) are installed. If not, walk me through installing them.
2. Make sure I can push to GitHub from this computer. The GitHub CLI (gh auth login)
   is the easiest way.
3. Ask me where to put the project, then clone the repo there and run npm install.
4. Set this repo's git user.email to my private GitHub address
   (<my id>+<my username>@users.noreply.github.com, which you can look up with gh)
   so my personal email never shows up publicly.
5. Read CLAUDE.md in the repo. It explains how the site works and what to update
   each season.
6. Start the site on my computer (npm run dev, then http://localhost:8080) and show me.
Then ask me what I want to change.

RULES TO FOLLOW EVERY TIME
- The preview on my computer uses the REAL league data. Anything changed in
  commissioner mode while testing is live for everyone. Warn me before touching data.
- Never delete rows in the promos table whose id starts with __SYSTEM_. They hold
  the standings, futures and weekly lines.
- The repo is public. Never commit passwords, secret keys or anyone's personal info.
  (The Supabase key already in .env is a public key, so that one is fine.)
- Before publishing, run npm run build to make sure nothing is broken. Then commit
  with a clear message and push to main. Tell me when it's live.
- If something breaks after a push, undo it with git revert and push again.
- Before any big data change (like starting a new season), save a copy of the
  current data first, as CLAUDE.md explains.
```

## Starting a new season

After Claude has set you up, tell it something like:

> Set up the site for the 2027 season. Here are the teams and groups: … Here are the Week 1 matchups: … Change every "2026" to 2027, clear last season's scores, odds and bracket, and update the Photos link to: …

Claude knows from `CLAUDE.md` everywhere that needs changing. Stephen and Saif won the 2026 chip. Then fill in the rest in commissioner mode as usual.

## Good to know

- **The password only hides the edit buttons.** It isn't real security, so don't put anything private on the site.
- **Zach owns the accounts behind the site**: GitHub (the code), Vercel (the hosting), Lovable (where the database lives) and the dingus.academy domain. Ask him if you want the domain changed. The repo has to stay **public** for your changes to go live, because Vercel's free plan blocks them on a private repo.
- **Backup:** if the database is ever lost, `supabase/schema.sql` and `supabase/seed-2026.sql` rebuild it in a new free Supabase project. Claude can walk you through it.
