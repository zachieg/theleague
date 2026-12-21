# DPL website: handoff

**The site:** https://theleague-chi.vercel.app. Once the new owner moves it to their own Vercel account (below), the link may change.

---

## Running the league (every commissioner, no tech needed)

1. Open the site and click **Commissioner**. Get the password from Zach.
2. Edit buttons show up on every page: This Week scores, Standings, Power Rankings, El Libro, Leyj of the Week, and The Bracket.
3. Changes save right away and show up for everyone.

That's the whole weekly job.

---

## Owning the site (one commissioner)

One person owns the code and the hosting. You need free accounts on [GitHub](https://github.com) and [Vercel](https://vercel.com), plus [Claude Code](https://claude.com/claude-code).

**One-time setup:**
1. Zach transfers this GitHub repo to you. Accept the email from GitHub.
2. Go to vercel.com and sign up with **Continue with GitHub**. Then **Add New → Project**, pick `theleague`, and click **Deploy**. Leave the settings alone.
3. Optional: in the project's **Settings → Domains**, add a free name like `dpl-zbt.vercel.app`. That becomes the link to share.
4. Tell Zach it's live so he can delete his copy.

**Changing something:**
- Open the `theleague` folder in Claude Code and describe what you want in plain English. Claude reads `CLAUDE.md` to learn how the site works.
- Ask Claude to run the site so you can preview it. ⚠️ The preview uses the **real** league data, so anything you edit in commissioner mode while testing is live.
- When you're happy, ask Claude to commit and push. Vercel puts it on the live site in about a minute.
- If something breaks: in Vercel, go to **Deployments**, open the previous one, and click **Instant Rollback**.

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
- [ ] Transfer the GitHub repo to the new owner: repo **Settings → Danger Zone → Transfer ownership**
- [ ] Once their Vercel copy is live, delete yours: Vercel → `theleague` → **Settings → General → Delete Project**
- [ ] Keep the Lovable project (that's where the database lives)
