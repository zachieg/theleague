# DPL website: handoff

**The site:** https://theleague-chi.vercel.app

---

## Running the league (every commissioner, no tech needed)

1. Open the site and click **Commissioner**. Get the password from Zach.
2. Edit buttons show up on every page: This Week scores, Standings, Power Rankings, El Libro, Leyj of the Week, and The Bracket.
3. Changes save right away and show up for everyone.

That's the whole weekly job.

---

## Changing the site (any commissioner)

Zach still owns the code (on GitHub) and the hosting (on Vercel). You're added as a collaborator, which lets you change anything. You need a free [GitHub](https://github.com) account and [Claude Code](https://claude.com/claude-code).

The code is **public**: anyone can read it, which is what lets Vercel's free plan publish everyone's changes. Never put passwords or private info in it.

**One-time setup:**
1. Send Zach your GitHub username, then accept the invite email from GitHub.
2. Recommended: in GitHub, go to **Settings → Emails** and turn on **Keep my email addresses private**. Your changes are public, and this keeps your email off them.
3. In Claude Code, ask: *"Download github.com/zachieg/theleague to my computer and open it. Set my git email for it to my private GitHub email address."*

**Changing something:**
- Open the `theleague` folder in Claude Code and describe what you want in plain English. Claude reads `CLAUDE.md` to learn how the site works.
- Ask Claude to run the site so you can preview it. ⚠️ The preview uses the **real** league data, so anything you edit in commissioner mode while testing is live.
- When you're happy, ask Claude to commit and push. The live site updates in about a minute.
- **Broke something?** Ask Claude: *"Undo my last change and push."*
- **Change not showing up after a few minutes?** Ask Claude to check that your push actually went through. If it did, tell Zach so he can look at Vercel.

---

## Starting a new season

Some 2026 content is written into the code: the team names and matchups on This Week, the starting standings, the futures list, the "DPL 2026" labels, and the Photos link. Once a year, ask Claude Code something like:

> Set this site up for the 2027 season. Here are the teams and groups: … Here are the Week 1 matchups: … Change every "2026" to 2027 and clear last season's scores, odds and bracket. Update the Photos link to: …

After that, fill in everything else in commissioner mode as usual.

---

## Don't break these

- **Promos with ids that start with `__SYSTEM_`.** The site stores standings, futures and weekly lines in them. Never delete those.
- **The database** most likely lives inside Zach's Lovable project. You don't need access to it for normal use. If it's ever lost, `supabase/schema.sql` and `supabase/seed-2026.sql` rebuild it in a new free Supabase project.
- **The password only hides the edit buttons.** It isn't real security, so don't put anything private on the site.

---

## Zach's checklist

- [ ] Text the commissioners the link and the password
- [ ] Add each one as a collaborator: GitHub → theleague → **Settings → Collaborators → Add people**
- [ ] Keep the repo **public**. Vercel's free plan blocks other people's changes on a private repo; this was tested.
- [ ] Keep your GitHub, Vercel and Lovable accounts. They're free, and the code, the site and the database live there.
