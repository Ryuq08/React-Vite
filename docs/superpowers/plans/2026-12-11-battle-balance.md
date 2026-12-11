# Battle Balance + Punch Bar Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 80% of days are an easy win, 20% are a close "elite" fight; punching uses a timing bar.

**Architecture:** Pure logic stays in `src/lib/` (bosses.js, battle.js, quests.js, minigames.js) and is tested with `node --test`. UI changes are in Battle.jsx / MiniGame.jsx / BossCard.jsx. A balance simulation test locks the targets.

**Tech Stack:** React 19, Vite, node:test (built in, no new deps).

**Spec:** `docs/superpowers/specs/2026-12-11-battle-balance-design.md`

## Global Constraints
- Elite chance 20%, from hash(date string + emotion); same result on reload.
- Elite: HP x1.3, ATK x1.2 (tuned from x1.5/x1.25), win EXP 100 (normal 50).
- Punch damage 5–25 by distance from bar centre, times the level damage bonus; no press in 2 round trips = 5.
- Player damage bonus +10% per level.
- Losing returns all skills.
- No new npm dependencies. Comments in Thai like the rest of the code.

## Review Focus
- Old saves with `battle.used` must load without errors (field is ignored now).
- Rest days (good mood, `boss.rest`) must not get an elite flag or crash.
- Reduced-motion users: the bar must still be playable (needle still moves; it is the game).
- Double tap on the bar must count once (MiniGame `finish` already keeps the first result).
- Boss heal/enrage ranks at level 5+ must still leave elite winnable with 3 quests.

---

### Task 1: Numbers, elite roll, balance simulation
**Files:** Modify `src/lib/bosses.js`, `src/lib/quests.js`, `src/lib/battle.js`, `package.json`; Create `src/lib/balance.test.js`
**Produces:**
- `isElite(dateStr: string, emotion: string) => boolean`
- `bossStats(stress, level = 1, streak = 1, elite = false) => { maxHp, atk, rank }`
- `getTodayBoss(...)` result gains `elite: boolean`
- `EXP_PER_ELITE_WIN = 100` in quests.js
- battle state gains `used: string[]`; `playerTurn` appends non-punch quest ids
- [ ] Test: `isElite` true for 15–25% of 2000 generated dates; stable on repeat call.
- [ ] Test (simulation, "normal play": skills strongest-first, buff before biggest attack, heal under 40% HP, punch = 15, skill bonus 1), stress 50 and 80, levels 1/5/10/15:
  - normal day + 2 quests (study, exercise): win, HP left ≥ 40%
  - elite day + 3 quests (study, exercise, social): win, HP left ≤ 30%
  - normal day + 0 quests: lose
- [ ] Run `npm test`, see fail; tune HP/ATK formulas (start: HP 100 + stress*1.2, ATK 8 + stress/10 + 2/level); pass.
- [ ] Commit.

### Task 2: Elite UI + EXP
**Files:** Modify `src/components/BossCard.jsx`, `src/components/Battle.jsx`, `src/App.jsx`, `src/index.css`
- [ ] Badge "ดุ" (red) next to boss name on card and arena; card hint "ชนะได้ +100 EXP".
- [ ] `winBattle` gives `EXP_PER_ELITE_WIN` when `boss.elite`; end text shows the right EXP.
- [ ] Remove persistent `used` (App `markSkillUsed`, Battle `onUse`, QuestList "ใช้แล้ววันนี้"); Battle filters skills by `state.used`; lose text "แพ้... ลองใหม่ได้ สกิลกลับมาครบ".
- [ ] Commit.

### Task 3: Punch timing bar
**Files:** Modify `src/lib/minigames.js`, `src/components/MiniGame.jsx`, `src/components/Battle.jsx`, `src/index.css`
**Produces:** `BAR_MS = 1200` (one sweep), `barPos(ms) => 0..1`, `punchDamage(pos) => 5..25`
- [ ] Test: `punchDamage(0.5) === 25`, `punchDamage(0) === 5`, `punchDamage(1) === 5`, monotonic toward centre; `barPos(0) === 0`, `barPos(BAR_MS) === 1`, `barPos(2*BAR_MS) === 0`.
- [ ] MiniGame `game="bar"`: needle via requestAnimationFrame, button "ต่อย!", auto finish(5) after 2 round trips; banner "ตรงเป๊ะ! ต่อย 25" (crit) / "ต่อย N" / miss style when ≤ 8.
- [ ] Battle PUNCH opens the bar; result applies `{ ...PUNCH, skill: { ...PUNCH.skill, power: dmg } }`.
- [ ] Commit.

### Task 4: Verify + PR
- [ ] `npm test`, `npm run lint`, `npm run build`, Playwright `mg.cjs` updated for the bar + screenshot of bar and elite badge.
- [ ] Push, open PR, subscribe.
