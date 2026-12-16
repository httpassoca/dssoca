#!/usr/bin/env node
// =============================================================================
// agile/build.mjs — self-contained board generator (plain Node ESM, zero deps)
//
// One identical copy lives in every `agile/` folder. Behaviour auto-detects by
// the folder's own location:
//   • inside a project folder  → reads only THIS folder's items, writes THIS
//     folder's index.html (strictly local, portable).
//   • inside the repo-root `agile/` folder → AGGREGATOR: globs every
//     `*/agile/**` across the repo and writes the GLOBAL index.html.
//
// Run:  node build.mjs        (Bun runs it too: bun build.mjs)
// Reads:  ./stories/*.md  ./tasks/*.md  ./epics/*.md   (+ siblings if root)
// Writes: ./index.html
//
// See /AGILE.md at the repo root for the full method.
// =============================================================================

import { readdirSync, readFileSync, writeFileSync, existsSync, statSync } from 'node:fs'
import { join, dirname, basename } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const SUBFOLDERS = ['stories', 'tasks', 'epics']
const STATUSES = ['backlog', 'todo', 'in-progress', 'blocked', 'done']
const TYPES = ['story', 'task', 'epic']
const PRIORITIES = ['high', 'low']
const REQUIRED = ['id', 'type', 'title', 'status', 'priority', 'created', 'updated']

// ---------------------------------------------------------------------------
// 1. Discover agile folders to read
// ---------------------------------------------------------------------------
function isRepoRoot(agileDir) {
  const parent = dirname(agileDir)
  const groups = ['apps', 'services', 'packages']
  return groups.filter((g) => existsSync(join(parent, g)) && statSync(join(parent, g)).isDirectory()).length >= 2
}

function projectAgileDirs(repoRoot) {
  const dirs = [join(repoRoot, 'agile')]
  for (const group of ['apps', 'services', 'packages']) {
    const gdir = join(repoRoot, group)
    if (!existsSync(gdir)) continue
    for (const name of readdirSync(gdir)) {
      const adir = join(gdir, name, 'agile')
      if (existsSync(adir) && statSync(adir).isDirectory()) dirs.push(adir)
    }
  }
  return dirs
}

const ROOT_MODE = isRepoRoot(HERE)
const SCOPE = ROOT_MODE ? 'global' : 'local'
const agileDirs = ROOT_MODE ? projectAgileDirs(dirname(HERE)) : [HERE]

// Project label = the agile folder's parent dir name, title-cased ("books" → "Books",
// "books-api" → "Books Api"). Used in the board <h1> / <title>.
function titleCase(s) {
  return String(s)
    .split(/[-_ ]+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(' ')
}
const PROJECT_TITLE = titleCase(basename(dirname(HERE)))

// ---------------------------------------------------------------------------
// 2. Frontmatter parser (flat keys + simple [a, b] arrays — no yaml dep)
// ---------------------------------------------------------------------------
function parseFrontmatter(raw, fileLabel, warnings) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw)
  if (!m) {
    warnings.push(`${fileLabel}: no frontmatter block — skipped`)
    return null
  }
  const fm = {}
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim() || /^\s*#/.test(line)) continue
    const kv = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(line)
    if (!kv) continue
    const key = kv[1]
    let val = kv[2].trim()
    if (val.startsWith('[') && val.endsWith(']')) {
      val = val
        .slice(1, -1)
        .split(',')
        .map((s) => s.trim().replace(/^['"]|['"]$/g, ''))
        .filter(Boolean)
    } else if (val === 'null' || val === '') {
      val = null
    } else {
      val = val.replace(/^['"]|['"]$/g, '')
    }
    fm[key] = val
  }
  return { fm, body: m[2] }
}

function validate(fm, fileLabel, warnings) {
  for (const k of REQUIRED) {
    if (fm[k] == null || fm[k] === '') warnings.push(`${fileLabel}: missing required field "${k}"`)
  }
  if (fm.type && !TYPES.includes(fm.type)) warnings.push(`${fileLabel}: type "${fm.type}" not in ${TYPES.join('|')}`)
  if (fm.status && !STATUSES.includes(fm.status)) warnings.push(`${fileLabel}: status "${fm.status}" not in ${STATUSES.join('|')}`)
  if (fm.priority && !PRIORITIES.includes(fm.priority)) warnings.push(`${fileLabel}: priority "${fm.priority}" not in ${PRIORITIES.join('|')}`)
}

// ---------------------------------------------------------------------------
// 3. Minimal markdown → HTML (headings, lists, checkboxes, code, bold, links)
// ---------------------------------------------------------------------------
function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}
// [[ds-0052-link-implementation]] → a link to that item's drawer (#DS-0052).
function xref(slug) {
  const m = /^([A-Za-z]+-\d+)/.exec(slug.trim())
  if (!m) return `<code>${slug}</code>`
  const id = m[1].toUpperCase()
  return `<a class="xref" href="#${id}" data-xref="${id}">${id}</a>`
}
function inline(s) {
  return esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[\[([^\]]+)\]\]/g, (_, slug) => xref(slug))
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2" rel="noreferrer">$1</a>')
}
// Item files hard-wrap prose at ~100 cols, so consecutive lines are ONE paragraph
// (or one list item) — never a paragraph per source line.
function mdToHtml(src) {
  const lines = (src || '').split(/\r?\n/)
  const out = []
  let para = null // pending paragraph lines
  const lists = [] // stack of { kind: 'ul'|'ol'|'check', indent }
  const flushPara = () => {
    if (para) { out.push(`<p>${inline(para.join(' '))}</p>`); para = null }
  }
  const closeLists = (indent = -1) => {
    while (lists.length && lists[lists.length - 1].indent > indent) {
      const l = lists.pop()
      out.push(`</li></${l.kind === 'ol' ? 'ol' : 'ul'}>`)
    }
  }
  const openItem = (kind, indent, html, cls = '') => {
    flushPara()
    closeLists(indent)
    const top = lists[lists.length - 1]
    if (top && top.indent === indent && top.kind !== kind) { closeLists(indent - 1) }
    const cur = lists[lists.length - 1]
    if (cur && cur.indent === indent) {
      out.push('</li>')
    } else {
      const tag = kind === 'ol' ? 'ol' : 'ul'
      out.push(kind === 'check' ? '<ul class="md-checks">' : `<${tag}>`)
      lists.push({ kind, indent })
    }
    out.push(`<li${cls ? ` class="${cls}"` : ''}>${html}`)
  }
  for (let n = 0; n < lines.length; n++) {
    const line = lines[n].replace(/\s+$/, '')
    const indent = /^\s*/.exec(line)[0].length
    const t = line.trim()
    let m
    if (t.startsWith('```')) {
      flushPara(); closeLists()
      const code = []
      while (++n < lines.length && !lines[n].trim().startsWith('```')) code.push(esc(lines[n]))
      out.push(`<pre><code>${code.join('\n')}</code></pre>`)
    } else if ((m = /^(#{1,6})\s+(.*)$/.exec(t)) && indent === 0) {
      flushPara(); closeLists()
      out.push(`<h3 class="md-h">${inline(m[2])}</h3>`)
    } else if (t.startsWith('|')) {
      flushPara(); closeLists()
      const rows = []
      for (; n < lines.length && lines[n].trim().startsWith('|'); n++) rows.push(lines[n].trim())
      n--
      const cells = (r) => r.replace(/^\||\|$/g, '').split('|').map((c) => inline(c.trim()))
      const body = rows.filter((r) => !/^\|[\s:|-]+\|?$/.test(r)).map(cells)
      const [head, ...rest] = body
      out.push(
        '<div class="md-table"><table><thead><tr>' + head.map((c) => `<th>${c}</th>`).join('') + '</tr></thead><tbody>' +
          rest.map((r) => '<tr>' + r.map((c) => `<td>${c}</td>`).join('') + '</tr>').join('') +
          '</tbody></table></div>',
      )
    } else if (t.startsWith('>')) {
      flushPara(); closeLists()
      const q = []
      for (; n < lines.length && lines[n].trim().startsWith('>'); n++) q.push(lines[n].trim().replace(/^>\s?/, ''))
      n--
      const paras = q.join('\n').split(/\n\s*\n/).map((p) => `<p>${inline(p.replace(/\n/g, ' '))}</p>`)
      out.push(`<blockquote>${paras.join('')}</blockquote>`)
    } else if ((m = /^[-*]\s+\[([ xX])\]\s+(.*)$/.exec(t))) {
      const done = m[1].toLowerCase() === 'x'
      const box = `<span class="box" aria-hidden="true">${done ? '✓' : ''}</span><span class="vh">${done ? 'done: ' : 'not done: '}</span>`
      openItem('check', indent, box + inline(m[2]), done ? 'done' : '')
    } else if ((m = /^[-*]\s+(.*)$/.exec(t))) {
      openItem('ul', indent, inline(m[1]))
    } else if ((m = /^\d+[.)]\s+(.*)$/.exec(t))) {
      openItem('ol', indent, inline(m[1]))
    } else if (t === '') {
      flushPara(); closeLists()
    } else if (lists.length) {
      out.push(' ' + inline(t)) // lazy continuation of the open list item
    } else {
      ;(para = para || []).push(t)
    }
  }
  flushPara(); closeLists()
  return out.join('\n')
}

// ---------------------------------------------------------------------------
// 4. Read every item
// ---------------------------------------------------------------------------
const warnings = []
const items = []
for (const adir of agileDirs) {
  for (const sub of SUBFOLDERS) {
    const dir = join(adir, sub)
    if (!existsSync(dir)) continue
    for (const file of readdirSync(dir)) {
      if (!file.endsWith('.md')) continue
      const label = join(basename(dirname(adir)) === 'agile' ? '' : basename(dirname(adir)), sub, file)
      const parsed = parseFrontmatter(readFileSync(join(dir, file), 'utf8'), label, warnings)
      if (!parsed) continue
      const { fm, body } = parsed
      validate(fm, label, warnings)
      const checks = (body.match(/^-\s+\[[ xX]\]/gm) || [])
      const acDone = (body.match(/^-\s+\[[xX]\]/gm) || []).length
      items.push({
        id: fm.id || file.replace(/\.md$/, ''),
        type: fm.type || 'story',
        title: fm.title || '(untitled)',
        status: fm.status || 'backlog',
        priority: fm.priority || 'low',
        tags: Array.isArray(fm.tags) ? fm.tags : fm.tags ? [fm.tags] : [],
        depends_on: Array.isArray(fm.depends_on) ? fm.depends_on : fm.depends_on ? [fm.depends_on] : [],
        parent: fm.parent || null,
        epic: fm.epic || null,
        created: fm.created || '',
        updated: fm.updated || '',
        project: String(fm.id || '').split('-')[0] || 'UNKNOWN',
        bodyHtml: mdToHtml(body.trim()),
        acTotal: checks.length,
        acDone,
      })
    }
  }
}

// stable order: project, then status order, then id
const statusRank = Object.fromEntries(STATUSES.map((s, i) => [s, i]))
items.sort((a, b) =>
  a.project.localeCompare(b.project) ||
  (statusRank[a.status] ?? 9) - (statusRank[b.status] ?? 9) ||
  a.id.localeCompare(b.id)
)

// ---------------------------------------------------------------------------
// 5. Render index.html (self-contained: inlined CSS + JS + JSON data)
// ---------------------------------------------------------------------------
const generatedAt = new Date().toISOString().replace('T', ' ').slice(0, 16)
const dataJson = JSON.stringify({ scope: SCOPE, generatedAt, items }).replace(/</g, '\\u003c')

const html = `<!doctype html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="color-scheme" content="dark light" />
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2366ef73' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='23 4 23 10 17 10'/><polyline points='1 20 1 14 7 14'/><path d='M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15'/></svg>" />
<title>${PROJECT_TITLE} · agile · ${SCOPE}</title>
<script>
// Theme before first paint: saved choice, else the OS preference.
(function(){ var t; try { t = localStorage.getItem('agile-theme') } catch (e) {}
  if (t !== 'light' && t !== 'dark') t = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  document.documentElement.dataset.theme = t; })();
</script>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link href="https://fonts.googleapis.com/css2?family=Electrolize&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
<style>
/* Palette mirrors the dssoca terminal slots (src/styles/_tokens.scss). The board is
   standalone (opens from file://), so the values are copied, not imported. */
:root,[data-theme="dark"]{
  color-scheme:dark;
  --bg:#100f10; --fg:#dae0da; --shine:#fafdfa; --on:#100f10;
  --muted:color-mix(in oklab,var(--fg) 72%,var(--bg)); --faint:#859085;
  --primary:#66ef73; --red:#ffa28d; --yellow:#d3bf56; --cyan:#4acff8; --tag:#46bba4;
  --elev:color-mix(in oklab,var(--bg) 92%,var(--shine));
  --line:color-mix(in srgb,var(--shine) 12%,transparent); --line2:color-mix(in srgb,var(--shine) 24%,transparent);
  --hover:color-mix(in srgb,var(--shine) 4%,transparent);
  --hl:color-mix(in srgb,var(--primary) 85%,transparent); --shadow:rgb(0 0 0 / .55);
}
[data-theme="light"]{
  color-scheme:light;
  --bg:#ebf2eb; --fg:#1f231f; --shine:#101910; --on:#fafdfa;
  --muted:color-mix(in oklab,var(--fg) 78%,var(--bg)); --faint:#4f584f;
  --primary:#286f28; --red:#983d2a; --yellow:#5d5000; --cyan:#006882; --tag:#006e5d;
  --elev:#fafdfa;
  --line:color-mix(in srgb,var(--shine) 16%,transparent); --line2:color-mix(in srgb,var(--shine) 32%,transparent);
  --hover:color-mix(in srgb,var(--shine) 5%,transparent);
  --hl:color-mix(in srgb,var(--primary) 32%,transparent); --shadow:rgb(16 25 16 / .18);
}
:root{
  --mono:"JetBrains Mono",ui-monospace,"SF Mono",Menlo,Consolas,monospace;
  --disp:"Electrolize","JetBrains Mono",ui-monospace,monospace;
  --wash:color-mix(in srgb,var(--primary) 12%,transparent);
  --dur:.15s;
}
*,*::before,*::after{box-sizing:border-box}
html,body{margin:0}
body{background:var(--bg);color:var(--fg);font-family:var(--mono);font-size:14px;line-height:1.5;-webkit-font-smoothing:antialiased}
a{color:inherit}
button,input,select{font:inherit;color:inherit}
:focus-visible{outline:2px solid var(--primary);outline-offset:2px}
::selection{background:var(--primary);color:var(--on)}
.vh{position:absolute!important;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
.wrap{max-width:1200px;margin:0 auto;padding:24px 28px 80px}
.head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px 24px;border-block-end:1px solid var(--line);padding-block-end:16px;margin-block-end:20px;flex-wrap:wrap}
.head h1{font-family:var(--disp);font-weight:400;font-size:28px;margin:0;line-height:1.1}
.head h1 .sep{color:var(--faint);margin:0 .25em}
.head h1 .accent{position:relative;white-space:nowrap}
.head h1 .accent::before{content:"";position:absolute;inset-inline:-2% -6%;top:68%;height:22%;background:var(--hl);z-index:-1}
.head-side{display:flex;align-items:center;gap:16px}
.head .meta{font-size:11px;color:var(--faint);text-align:end;letter-spacing:.04em}
.btn{font-size:12px;background:transparent;border:1px solid var(--line);color:var(--muted);padding:6px 12px;min-block-size:32px;cursor:pointer;transition:border-color var(--dur),color var(--dur)}
.btn:hover{border-color:var(--line2);color:var(--fg)}
.metrics{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px;margin-block-end:20px}
.metric{border:1px solid var(--line);background:var(--elev);padding:12px 16px;text-align:start;cursor:pointer;transition:border-color var(--dur)}
.metric:hover{border-color:var(--line2)}
.metric[aria-pressed="true"]{border-color:var(--primary);box-shadow:inset 0 -2px 0 var(--primary)}
.metric .v{display:block;font-family:var(--disp);font-size:26px;line-height:1;font-variant-numeric:tabular-nums}
.metric .l{display:block;font-size:11px;color:var(--muted);letter-spacing:.04em;margin-block-start:8px}
.metric[data-s="done"] .v{color:var(--primary)} .metric[data-s="in-progress"] .v{color:var(--cyan)}
.metric[data-s="blocked"] .v{color:var(--red)} .metric[data-s="todo"] .v{color:var(--yellow)}
.bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-block-end:16px}
.bar input,.bar select{font-size:12px;background:var(--bg);border:1px solid var(--line);padding:6px 12px;min-block-size:32px}
.bar input{min-width:200px;flex:1}
.bar input:focus-visible,.bar select:focus-visible{border-color:var(--primary)}
.bar input::placeholder{color:var(--faint);opacity:1}
.toggle{display:flex;border:1px solid var(--line)}
.toggle button{font-size:11px;text-transform:uppercase;letter-spacing:.08em;background:transparent;color:var(--muted);border:0;padding:6px 12px;min-block-size:30px;cursor:pointer}
.toggle button[aria-pressed="true"]{background:var(--wash);color:var(--primary);box-shadow:inset 0 -2px 0 var(--primary)}
.toggle button:focus-visible{outline-offset:-2px}
.count{font-size:11px;color:var(--faint);margin-inline-start:auto;font-variant-numeric:tabular-nums}
.group{margin-block-start:24px}
.group h2{display:flex;align-items:center;gap:12px;font-family:var(--mono);font-weight:400;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--faint);padding-block-end:8px;border-block-end:1px solid var(--line);margin:0}
.group h2 .n{color:var(--shine)} .group h2 .c{margin-inline-start:auto;letter-spacing:.04em;font-variant-numeric:tabular-nums}
.rows{list-style:none;margin:0;padding:0}
.row{position:relative;display:grid;grid-template-columns:6.5rem minmax(0,1fr) 3rem 7.5rem 2.75rem;grid-template-areas:"id ti ac st pr";gap:12px;align-items:center;inline-size:100%;padding:8px 12px;background:transparent;border:0;border-block-end:1px solid var(--line);text-align:start;cursor:pointer;transition:background-color var(--dur)}
.row:hover{background:var(--hover)}
.row:focus-visible{outline-offset:-2px}
.row .id{grid-area:id;font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums}
.row .ti{grid-area:ti;color:var(--fg);min-width:0;overflow-wrap:anywhere}
.typ{color:var(--faint);font-size:11px;text-transform:uppercase;letter-spacing:.06em;margin-inline-end:8px}
.row .ac{grid-area:ac;font-size:11px;color:var(--faint);font-variant-numeric:tabular-nums;text-align:end}
.row .badge{grid-area:st;justify-self:start}
.row .pri{grid-area:pr}
.badge{font-size:11px;letter-spacing:.04em;padding:2px 8px;border:1px solid var(--line);display:inline-flex;align-items:center;gap:6px;white-space:nowrap;color:var(--muted)}
.badge .dot{width:6px;height:6px;background:currentColor;display:inline-block}
.badge.done{color:var(--primary)} .badge.in-progress{color:var(--cyan)} .badge.blocked{color:var(--red)} .badge.todo{color:var(--yellow)}
.badge.done,.badge.in-progress,.badge.blocked,.badge.todo{border-color:color-mix(in srgb,currentColor 45%,transparent);background:color-mix(in srgb,currentColor 8%,transparent)}
.pri{font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:var(--faint)}
.pri.high{color:var(--shine)}
.row[aria-expanded="true"],.tableview tbody tr.sel td{background:var(--wash)}
.row[aria-expanded="true"]::before{content:"";position:absolute;inset-block:0;inset-inline-start:0;inline-size:2px;background:var(--primary)}
.tablewrap{position:relative;overflow-x:auto;margin-block-start:8px}
.tableview{width:100%;border-collapse:collapse}
.tableview th,.tableview td{text-align:start;padding:8px 12px;border-block-end:1px solid var(--line);font-size:12px;vertical-align:top}
.tableview td.id{color:var(--muted);white-space:nowrap;font-variant-numeric:tabular-nums}
.tableview th{font-weight:400;padding:0}
.tableview th button{inline-size:100%;text-align:start;font-size:11px;text-transform:uppercase;letter-spacing:.1em;color:var(--faint);background:transparent;border:0;padding:8px 12px;cursor:pointer}
.tableview th[aria-sort] button{color:var(--fg)}
.tableview th button:focus-visible{outline-offset:-2px}
.tableview tbody tr{cursor:pointer} .tableview tbody tr:hover td{background:var(--hover)}
.tlink{background:none;border:0;padding:0;text-align:start;cursor:pointer}
.tlink:hover{text-decoration:underline}
.empty{padding:40px 16px;text-align:center;color:var(--muted);border:1px solid var(--line);margin-block-start:16px}
.empty p{margin:0 0 12px}
.detail .md-h{font-family:var(--mono);font-weight:400;font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:var(--faint);margin:20px 0 8px}
.detail p{margin:8px 0;color:var(--muted);max-inline-size:76ch}
.detail ul,.detail ol{margin:8px 0;padding-inline-start:20px;max-inline-size:76ch} .detail li{color:var(--muted);margin:4px 0}
.detail li ul,.detail li ol{margin:4px 0}
.detail .md-checks{list-style:none;padding-inline-start:0}
.detail .md-checks li{position:relative;padding-inline-start:24px}
.detail .md-checks li .box{position:absolute;inset-inline-start:0;top:3px;width:14px;height:14px;border:1px solid var(--line2);display:inline-block;text-align:center;line-height:12px;font-size:11px;color:var(--primary)}
.detail .md-checks li.done{color:var(--fg)} .detail .md-checks li.done .box{border-color:var(--primary)}
.detail code{font-family:var(--mono);background:var(--hover);border:1px solid var(--line);padding:0 .3em;font-size:.92em;color:var(--fg)}
.detail pre{background:var(--hover);border:1px solid var(--line);padding:12px;overflow-x:auto}
.detail pre code{border:0;padding:0;background:none}
.detail blockquote{margin:12px 0;padding:4px 16px;border-inline-start:2px solid var(--line2)}
.detail .md-table{overflow-x:auto;margin:8px 0}
.detail table{border-collapse:collapse;font-size:12px}
.detail th,.detail td{border:1px solid var(--line);padding:4px 8px;text-align:start;vertical-align:top;color:var(--muted)}
.detail th{color:var(--fg);font-weight:500}
.detail strong{color:var(--fg);font-weight:500}
.detail a{text-decoration-color:var(--line2);text-underline-offset:2px}
.detail a:hover{text-decoration-color:currentColor}
.xref{color:var(--primary);font-variant-numeric:tabular-nums}
.detail .kv{display:flex;flex-wrap:wrap;gap:8px 16px;font-size:11px;color:var(--faint);margin-block-start:20px;padding-block-start:12px;border-block-start:1px solid var(--line)}
.detail .kv b{color:var(--muted);font-weight:400}
.drawer{position:fixed;top:0;inset-inline-end:0;height:100vh;height:100dvh;width:var(--drawer-w,800px);min-width:320px;max-width:96vw;background:var(--bg);border-inline-start:1px solid var(--line2);box-shadow:-14px 0 44px var(--shadow);z-index:60;display:flex;flex-direction:column;transform:translateX(100%);visibility:hidden;transition:transform .18s ease,visibility 0s linear .18s}
.drawer:dir(rtl){transform:translateX(-100%)}
.drawer.open{transform:none;visibility:visible;transition:transform .18s ease}
.drawer-grip{position:absolute;inset-inline-start:0;top:0;width:8px;height:100%;cursor:ew-resize;z-index:2;background:transparent;border:0;padding:0;transition:background-color var(--dur)}
.drawer-grip:hover,.drawer-grip.drag,.drawer-grip:focus-visible{background:color-mix(in srgb,var(--primary) 50%,transparent)}
.drawer-grip:focus-visible{outline-offset:-2px}
.drawer-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:16px 20px;border-block-end:1px solid var(--line);background:var(--bg)}
.drawer-idrow{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-block-end:8px}
.drawer-id{font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums}
.drawer-title{font-family:var(--disp);font-weight:400;font-size:20px;line-height:1.3;margin:0;color:var(--shine)}
.drawer-title:focus,.drawer-title:focus-visible{outline:none} /* programmatic focus target only, never a tab stop */
.drawer-x{flex:none;min-inline-size:32px;min-block-size:32px;display:inline-flex;align-items:center;justify-content:center;padding:0}
.drawer-body{padding:8px 20px 32px;overflow-y:auto;overscroll-behavior:contain}
.foot{margin-block-start:32px;border-block-start:1px solid var(--line);padding-block-start:12px;font-size:11px;color:var(--faint);letter-spacing:.04em}
kbd{font-family:var(--mono);font-size:11px;border:1px solid var(--line2);border-block-end-width:2px;padding:0 4px;color:var(--muted)}
@media (max-width:640px){
  .wrap{padding:20px 16px 64px}
  .head{align-items:flex-start}
  .head-side{inline-size:100%;justify-content:space-between}
  .head .meta{text-align:start}
  .metrics{grid-template-columns:repeat(3,minmax(0,1fr))}
  .metric{padding:8px 12px}
  .metric .v{font-size:22px}
  .bar input{flex-basis:100%}
  .bar select{flex:1 1 calc(50% - 4px);min-inline-size:0}
  .row{grid-template-columns:auto minmax(0,1fr) auto auto;grid-template-areas:"id ac st pr" "ti ti ti ti";gap:4px 12px;padding:12px}
  .row .ac{text-align:start}
  .drawer{width:100vw;max-width:100vw;min-width:0;border:0}
  .drawer-grip{display:none}
  .drawer-head,.drawer-body{padding-inline:16px}
}
@media (pointer:coarse){
  .btn,.bar input,.bar select,.toggle button,.drawer-x{min-block-size:44px}
  .drawer-x{min-inline-size:44px}
  .row{min-block-size:44px}
}
@media (prefers-reduced-motion:reduce){
  :root{--dur:0s}
  .drawer,.drawer.open{transition:none}
}
@media print{
  .bar,.drawer,.head-side .btn{display:none}
  .row{break-inside:avoid}
}
</style>
</head>
<body>
<div class="wrap">
  <header class="head">
    <h1>${esc(PROJECT_TITLE)} <span class="sep" aria-hidden="true">/</span> agile <span class="accent">board</span></h1>
    <div class="head-side">
      <p class="meta" style="margin:0">scope: ${SCOPE}<br/>generated <time datetime="${generatedAt.replace(' ', 'T')}Z">${generatedAt} UTC</time></p>
      <button type="button" class="btn" id="theme-btn"></button>
    </div>
  </header>
  <main>
    <div class="metrics" id="metrics" role="group" aria-label="Filter by status"></div>
    <div class="bar" role="search">
      <label class="vh" for="q">Search</label>
      <input id="q" type="search" placeholder="search id, title, tag" aria-keyshortcuts="/" autocomplete="off" />
      <label class="vh" for="f-project">Project</label><select id="f-project" hidden></select>
      <label class="vh" for="f-type">Type</label><select id="f-type"></select>
      <label class="vh" for="f-status">Status</label><select id="f-status"></select>
      <label class="vh" for="f-priority">Priority</label><select id="f-priority"></select>
      <label class="vh" for="f-tag">Tag</label><select id="f-tag"></select>
      <label class="vh" for="f-groupby">Group by</label><select id="f-groupby"></select>
      <div class="toggle" role="group" aria-label="View"><button type="button" data-view="grouped" aria-pressed="true">grouped</button><button type="button" data-view="table" aria-pressed="false">table</button></div>
      <span class="count" id="count" role="status"></span>
    </div>
    <div id="board"></div>
  </main>
  <footer class="foot">agile board · ${SCOPE} · see /AGILE.md for the method · zero deps, opens from file:// · <kbd>/</kbd> search · <kbd>Esc</kbd> close</footer>
</div>
<aside class="drawer" id="drawer" aria-labelledby="d-title" inert>
  <button type="button" class="drawer-grip" id="drawer-grip" aria-label="Resize panel (left and right arrow keys)"></button>
  <div class="drawer-head">
    <div class="drawer-meta">
      <div class="drawer-idrow"><span class="drawer-id" id="d-id"></span><span id="d-badge"></span><span id="d-pri"></span></div>
      <h2 class="drawer-title" id="d-title" tabindex="-1"></h2>
    </div>
    <button type="button" class="btn drawer-x" id="drawer-close" aria-label="Close details"><span aria-hidden="true">✕</span></button>
  </div>
  <div class="drawer-body" id="drawer-body"></div>
</aside>
<script type="application/json" id="agile-data">${dataJson}</script>
<script>
const RAW = JSON.parse(document.getElementById('agile-data').textContent);
const ITEMS = RAW.items, SCOPE = RAW.scope;
const STATUSES = ${JSON.stringify(STATUSES)};
const PRIORITIES = ${JSON.stringify(PRIORITIES)};
const GROUP_KEYS = SCOPE === 'global' ? ['project','status','type','priority'] : ['status','type','priority'];
const BY_ID = Object.fromEntries(ITEMS.map(i=>[i.id,i]));
// Single-project boards default to grouping by status (one project group is redundant);
// the global hub board defaults to grouping by project.
const state = { view: 'grouped', groupBy: SCOPE === 'global' ? 'project' : 'status', sortKey: 'id', sortDir: 1 };
const $ = id => document.getElementById(id);
function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function uniq(arr){ return [...new Set(arr)].sort(); }
function opt(sel, vals, label){ $(sel).innerHTML='<option value="">'+label+'</option>'+vals.map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join(''); }
opt('f-type', uniq(ITEMS.map(i=>i.type)), 'type: all');
opt('f-status', STATUSES, 'status: all');
opt('f-priority', uniq(ITEMS.map(i=>i.priority)), 'priority: all');
opt('f-tag', uniq(ITEMS.flatMap(i=>i.tags)), 'tag: all');
if (SCOPE === 'global'){ $('f-project').hidden=false; opt('f-project', uniq(ITEMS.map(i=>i.project)), 'project: all'); }
const gbSel=$('f-groupby');
gbSel.innerHTML=GROUP_KEYS.map(v=>'<option value="'+v+'"'+(v===state.groupBy?' selected':'')+'>group: '+v+'</option>').join('');
const FILTER_IDS = ['q','f-project','f-type','f-status','f-priority','f-tag'];

// ---- theme ----
const themeBtn = $('theme-btn');
function syncThemeBtn(){ const t=document.documentElement.dataset.theme; const next=t==='light'?'dark':'light'; themeBtn.textContent=next+' theme'; themeBtn.setAttribute('aria-label','Switch to '+next+' theme'); }
themeBtn.onclick=()=>{ const next=document.documentElement.dataset.theme==='light'?'dark':'light'; document.documentElement.dataset.theme=next; try{ localStorage.setItem('agile-theme', next) }catch(e){} syncThemeBtn(); };
syncThemeBtn();

function filtered(){
  const q = $('q').value.toLowerCase().trim();
  const [fp, ft, fs, fpr, ftag] = ['f-project','f-type','f-status','f-priority','f-tag'].map(id=>$(id).value);
  return ITEMS.filter(i=>{
    if (fp && i.project!==fp) return false;
    if (ft && i.type!==ft) return false;
    if (fs && i.status!==fs) return false;
    if (fpr && i.priority!==fpr) return false;
    if (ftag && !i.tags.includes(ftag)) return false;
    if (q && !(i.id.toLowerCase().includes(q)||i.title.toLowerCase().includes(q)||i.tags.join(' ').toLowerCase().includes(q))) return false;
    return true;
  });
}
function badge(s){ return '<span class="badge '+esc(s)+'"><span class="dot" aria-hidden="true"></span>'+esc(s)+'</span>'; }
function pri(p){ return '<span class="pri '+esc(p)+'">'+esc(p)+'<span class="vh"> priority</span></span>'; }
function acStr(i){ return i.acTotal ? '<span class="vh">criteria met </span>'+i.acDone+'/'+i.acTotal : ''; }
function ref(id){ return BY_ID[id] ? '<a class="xref" href="#'+esc(id)+'" data-xref="'+esc(id)+'" title="'+esc(BY_ID[id].title)+'">'+esc(id)+'</a>' : esc(id); }
function detail(i){
  const sep = '<span aria-hidden="true" style="color:var(--line2)">·</span> ';
  const kv = [
    i.parent && '<span><b>parent</b> '+ref(i.parent)+'</span>',
    i.epic && '<span><b>epic</b> '+ref(i.epic)+'</span>',
    i.depends_on.length && '<span><b>depends on</b> '+i.depends_on.map(ref).join(', ')+'</span>',
    i.tags.length && '<span><b>tags</b> '+i.tags.map(esc).join(', ')+'</span>',
    '<span><b>created</b> '+esc(i.created)+'</span>',
    '<span><b>updated</b> '+esc(i.updated)+'</span>',
  ].filter(Boolean).join(sep);
  return '<div class="detail">'+(i.bodyHtml||'<p>No description yet. Add a <code>## Description</code> section to the item file.</p>')+'<div class="kv">'+kv+'</div></div>';
}
function renderMetrics(){
  const cur = $('f-status').value;
  const cards = [['', ITEMS.length, 'all']].concat(STATUSES.map(s=>[s, ITEMS.filter(i=>i.status===s).length, s]));
  $('metrics').innerHTML = cards.map(([s,n,l])=>'<button type="button" class="metric" data-s="'+s+'" aria-pressed="'+(cur===s)+'"><span class="v">'+n+'</span><span class="l">'+l+'</span></button>').join('');
  $('metrics').querySelectorAll('.metric').forEach(el=>el.onclick=()=>{ $('f-status').value = el.dataset.s; render(); el.ownerDocument.querySelector('.metric[data-s="'+el.dataset.s+'"]').focus(); });
}
function groupOrder(gb, keys){
  if(gb==='status') return keys.slice().sort((a,b)=>(STATUSES.indexOf(a)+1||99)-(STATUSES.indexOf(b)+1||99));
  if(gb==='priority') return keys.slice().sort((a,b)=>(PRIORITIES.indexOf(a)+1||99)-(PRIORITIES.indexOf(b)+1||99));
  return keys.slice().sort();
}
function emptyState(){ return '<div class="empty"><p>No items match these filters</p><button type="button" class="btn" id="clear-filters">Clear filters</button></div>'; }
function renderGrouped(list){
  if(!list.length) return emptyState();
  const gb = state.groupBy;
  const groups = {};
  list.forEach(i=>{ const k=i[gb]||'—'; (groups[k]=groups[k]||[]).push(i); });
  return groupOrder(gb, Object.keys(groups)).map(p=>{
    const rows = groups[p].map(i=>(
      '<li><button type="button" class="row" data-id="'+esc(i.id)+'" aria-controls="drawer" aria-expanded="false">'
      +'<span class="id">'+esc(i.id)+'</span>'
      +'<span class="ti"><span class="typ">'+esc(i.type)+'</span>'+esc(i.title)+'</span>'
      +'<span class="ac">'+acStr(i)+'</span>'
      +badge(i.status)
      +pri(i.priority)
      +'</button></li>'
    )).join('');
    return '<section class="group"><h2><span class="n">'+esc(p)+'</span><span class="c">'+groups[p].length+'<span class="vh"> items</span></span></h2><ul class="rows">'+rows+'</ul></section>';
  }).join('');
}
function renderTable(list){
  if(!list.length) return emptyState();
  const cols = [['id','id'],['title','title']].concat(SCOPE==='global'?[['project','project']]:[]).concat([['type','type'],['status','status'],['priority','priority']]);
  const sorted = [...list].sort((a,b)=>{ const k=state.sortKey; return String(a[k]).localeCompare(String(b[k]))*state.sortDir || a.id.localeCompare(b.id); });
  const head = '<tr>'+cols.map(c=>{ const on=state.sortKey===c[0]; return '<th scope="col"'+(on?' aria-sort="'+(state.sortDir>0?'ascending':'descending')+'"':'')+'><button type="button" data-sort="'+c[0]+'">'+c[1]+(on?'<span aria-hidden="true">'+(state.sortDir>0?' ▲':' ▼')+'</span>':'')+'</button></th>'; }).join('')+'</tr>';
  const body = sorted.map(i=>(
    '<tr data-id="'+esc(i.id)+'"><td class="id">'+esc(i.id)+'</td><td><button type="button" class="tlink" aria-controls="drawer" aria-expanded="false">'+esc(i.title)+'</button></td>'
    +(SCOPE==='global'?'<td>'+esc(i.project)+'</td>':'')
    +'<td>'+esc(i.type)+'</td><td>'+badge(i.status)+'</td><td>'+pri(i.priority)+'</td></tr>'
  )).join('');
  return '<div class="tablewrap"><table class="tableview"><caption class="vh">Items, sortable by column</caption><thead>'+head+'</thead><tbody>'+body+'</tbody></table></div>';
}

// ---- drawer ----
let openId = null;
const drawer = $('drawer');
// Resizable sidebar: drag the start-edge grip (pointer) or use the arrow keys on it.
(function(){
  const grip = $('drawer-grip');
  const setW = w => { drawer.style.width = Math.max(320, Math.min(w, window.innerWidth * 0.96)) + 'px'; };
  let dragging = false;
  grip.addEventListener('pointerdown', e => { dragging = true; grip.setPointerCapture(e.pointerId); grip.classList.add('drag'); document.body.style.userSelect = 'none'; e.preventDefault(); });
  grip.addEventListener('pointermove', e => { if(dragging) setW(window.innerWidth - e.clientX); });
  const stop = () => { if(!dragging) return; dragging = false; grip.classList.remove('drag'); document.body.style.userSelect = ''; };
  grip.addEventListener('pointerup', stop); grip.addEventListener('pointercancel', stop);
  grip.addEventListener('keydown', e => {
    const step = e.shiftKey ? 96 : 32, w = drawer.getBoundingClientRect().width;
    if(e.key==='ArrowLeft'){ setW(w + step); e.preventDefault(); }
    else if(e.key==='ArrowRight'){ setW(w - step); e.preventDefault(); }
  });
})();
function opener(id){ const el=document.querySelector('#board [data-id="'+CSS.escape(id)+'"]'); return el && (el.matches('button') ? el : el.querySelector('.tlink')); }
function markSel(){
  document.querySelectorAll('#board [aria-expanded="true"]').forEach(el=>el.setAttribute('aria-expanded','false'));
  document.querySelectorAll('.tableview tbody tr.sel').forEach(el=>el.classList.remove('sel'));
  if(!openId) return;
  const btn = opener(openId); if(btn) btn.setAttribute('aria-expanded','true');
  const tr = document.querySelector('.tableview tbody tr[data-id="'+CSS.escape(openId)+'"]'); if(tr) tr.classList.add('sel');
}
function setHash(id){ try{ history.replaceState(null, '', id ? '#'+id : location.pathname + location.search); }catch(e){} }
function closeDrawer(){
  if(!openId) return;
  const was = openId; openId=null;
  drawer.classList.remove('open'); drawer.inert = true;
  setHash(null); markSel();
  if(drawer.contains(document.activeElement) || document.activeElement===document.body){ const b=opener(was); if(b) b.focus(); }
}
function showItem(id){
  const i=BY_ID[id]; if(!i) return;
  openId=id;
  $('d-id').textContent=i.id;
  $('d-badge').innerHTML=badge(i.status);
  $('d-pri').innerHTML=pri(i.priority);
  $('d-title').innerHTML='<span class="typ">'+esc(i.type)+'</span>'+esc(i.title);
  $('drawer-body').innerHTML=detail(i);
  $('drawer-body').scrollTop=0;
  drawer.classList.add('open'); drawer.inert = false;
  setHash(id); markSel();
  $('d-title').focus({ preventScroll: true });
}
function openItem(id){ if(id===openId) closeDrawer(); else showItem(id); }
$('drawer-close').onclick=closeDrawer;
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && openId){ closeDrawer(); }
  else if(e.key==='/' && !e.metaKey && !e.ctrlKey && !/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)){ e.preventDefault(); $('q').focus(); }
});
// Cross-references (#DS-0052) open in the drawer without a page jump.
document.addEventListener('click',e=>{
  const a=e.target.closest('a[data-xref]'); if(!a) return;
  if(BY_ID[a.dataset.xref]){ e.preventDefault(); showItem(a.dataset.xref); }
});
window.addEventListener('hashchange',()=>{ const id=decodeURIComponent(location.hash.slice(1)); if(BY_ID[id] && id!==openId) showItem(id); });

function render(){
  renderMetrics();
  gbSel.hidden = state.view!=='grouped';
  const list = filtered();
  $('count').textContent = (list.length===ITEMS.length ? ITEMS.length : list.length+' of '+ITEMS.length)+' items';
  const board = $('board');
  board.innerHTML = state.view==='grouped' ? renderGrouped(list) : renderTable(list);
  board.querySelectorAll('[data-id]').forEach(el=>{
    el.onclick=(e)=>{ if(e.target.closest('a')) return; openItem(el.dataset.id); };
  });
  board.querySelectorAll('[data-sort]').forEach(b=>b.onclick=()=>{ const k=b.dataset.sort; if(state.sortKey===k)state.sortDir*=-1; else {state.sortKey=k;state.sortDir=1;} render(); board.querySelector('[data-sort="'+k+'"]').focus(); });
  const clear = $('clear-filters');
  if(clear) clear.onclick=()=>{ FILTER_IDS.forEach(id=>{ $(id).value=''; }); render(); $('q').focus(); };
  markSel();
}
document.querySelectorAll('.toggle button').forEach(b=>b.onclick=()=>{ document.querySelectorAll('.toggle button').forEach(x=>x.setAttribute('aria-pressed', String(x===b))); state.view=b.dataset.view; render(); });
FILTER_IDS.forEach(id=>$(id).addEventListener('input', render));
gbSel.addEventListener('change',()=>{ state.groupBy=gbSel.value; render(); });
render();
{ const id=decodeURIComponent(location.hash.slice(1)); if(BY_ID[id]) showItem(id); }
</script>
</body>
</html>
`

writeFileSync(join(HERE, 'index.html'), html)

// ---------------------------------------------------------------------------
// 6. Report
// ---------------------------------------------------------------------------
const byStatus = STATUSES.map((s) => `${s} ${items.filter((i) => i.status === s).length}`).join('  ')
console.log(`agile/build.mjs · ${SCOPE} · ${items.length} items (${byStatus})`)
if (!items.length) console.log('  ⚠ no items found — add markdown under stories/ tasks/ epics/')
if (warnings.length) {
  console.log(`  ⚠ ${warnings.length} warning(s):`)
  for (const w of warnings) console.log('    - ' + w)
}
console.log(`  → wrote ${join(HERE, 'index.html')}`)
