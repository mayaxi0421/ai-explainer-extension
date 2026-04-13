(function () {
  'use strict';
  if (document.getElementById('__aie_host__')) return;
  try { chrome.runtime.getURL(''); } catch (_) { return; }

  const STORAGE_KEY = 'aie_api_key';
  const HISTORY_KEY = 'aie_history';
  const MAX_HISTORY = 8;

  // ─────────────────────────────────────────────────────────────
  // CSS — Light theme, editorial style
  // ─────────────────────────────────────────────────────────────
  const CSS = `
    :host {
      --bg:            #faf9f6;
      --surface:       #ffffff;
      --surface-2:     #f5f4f0;
      --border:        #e8e6df;
      --border-2:      #ccc9be;
      --ink-1:         #1c1917;
      --ink-2:         #57534e;
      --ink-3:         #a8a29e;
      --ink-4:         #ddd9d0;
      --violet:        #5b21b6;
      --violet-mid:    #7c3aed;
      --violet-light:  #ede9fe;
      --violet-dim:    #4c1d95;
      --pink:          #9d174d;
      --pink-light:    #fce7f3;
      --teal:          #0f766e;
      --teal-light:    #ccfbf1;
      --green:         #15803d;
      --green-light:   #dcfce7;
      --amber:         #b45309;
      --amber-light:   #fef3c7;
      --red:           #b91c1c;
      --red-light:     #fee2e2;
      --shadow-sm:     0 1px 3px rgba(0,0,0,.06), 0 1px 2px rgba(0,0,0,.04);
      --shadow-md:     0 4px 16px rgba(0,0,0,.08), 0 2px 6px rgba(0,0,0,.04);
      --shadow-lg:     0 12px 48px rgba(0,0,0,.13), 0 4px 14px rgba(0,0,0,.06);
    }

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    /* ── FAB ───────────────────────────────────────────────────── */
    .fab {
      position: fixed;
      right: 0; top: 50%;
      transform: translateY(-50%);
      width: 38px; height: 60px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-right: none;
      border-radius: 12px 0 0 12px;
      box-shadow: var(--shadow-md);
      cursor: pointer;
      display: flex; flex-direction: column;
      align-items: center; justify-content: center; gap: 5px;
      pointer-events: all; z-index: 100;
      transition: width .2s ease, box-shadow .2s ease, background .15s;
    }
    .fab:hover {
      width: 46px;
      background: var(--violet-light);
      box-shadow: var(--shadow-lg);
    }
    .fab.hidden { opacity: 0; pointer-events: none; transition: opacity .2s; }
    .fab-icon {
      width: 20px; height: 20px;
      background: linear-gradient(135deg, var(--violet-mid), var(--violet));
      border-radius: 6px;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }
    .fab-icon svg { width: 12px; height: 12px; fill: white; }
    .fab-dots { display: flex; flex-direction: column; gap: 2.5px; }
    .fab-dot {
      width: 3px; height: 3px; border-radius: 50%;
      background: var(--border-2);
    }

    /* ── Drawer ────────────────────────────────────────────────── */
    .drawer {
      position: fixed; top: 0; right: 0;
      width: 400px; height: 100dvh;
      background: var(--surface);
      border-left: 1px solid var(--border);
      box-shadow: var(--shadow-lg);
      transform: translateX(100%);
      transition: transform .32s cubic-bezier(.32,.72,0,1);
      pointer-events: all; z-index: 99;
      display: flex; flex-direction: column;
      overflow: hidden;
    }
    .drawer.open { transform: translateX(0); }

    /* ── Header ────────────────────────────────────────────────── */
    .drawer-header {
      display: flex; align-items: center;
      justify-content: space-between;
      padding: 14px 16px 13px;
      border-bottom: 1px solid var(--border);
      flex-shrink: 0;
      background: var(--surface);
    }
    .brand {
      display: flex; align-items: center; gap: 10px;
    }
    .brand-mark {
      width: 32px; height: 32px;
      background: linear-gradient(135deg, var(--violet-mid), var(--violet));
      border-radius: 9px;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
      box-shadow: 0 2px 8px rgba(91,33,182,.25);
    }
    .brand-mark svg { width: 16px; height: 16px; fill: white; }
    .brand-copy {}
    .brand-name {
      font-size: .9rem; font-weight: 700;
      color: var(--ink-1); line-height: 1.2;
      font-family: "Optima", "Candara", "Segoe UI", system-ui, sans-serif;
    }
    .brand-tag {
      font-size: .68rem; color: var(--ink-3);
      font-family: system-ui, sans-serif;
    }
    .header-btns { display: flex; gap: 2px; }
    .hbtn {
      width: 30px; height: 30px;
      border: none; background: transparent; border-radius: 7px;
      cursor: pointer; display: flex; align-items: center; justify-content: center;
      color: var(--ink-3); font-size: .9rem;
      transition: background .12s, color .12s;
      pointer-events: all;
    }
    .hbtn:hover { background: var(--surface-2); color: var(--ink-1); }
    .hbtn svg { width: 15px; height: 15px; fill: currentColor; }

    /* ── Settings ──────────────────────────────────────────────── */
    .settings {
      padding: 0 16px;
      max-height: 0; overflow: hidden;
      transition: max-height .28s ease, padding .28s ease;
      background: var(--surface-2);
      border-bottom: 0px solid var(--border);
    }
    .settings.open {
      max-height: 160px; padding: 14px 16px;
      border-bottom-width: 1px;
    }
    .field-label {
      font-size: .68rem; font-weight: 700; color: var(--ink-3);
      text-transform: uppercase; letter-spacing: .09em;
      margin-bottom: 6px;
      font-family: system-ui, sans-serif;
    }
    .field-row { display: flex; gap: 7px; margin-bottom: 10px; }
    .field-input {
      flex: 1; padding: 8px 12px;
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 8px; font-size: .82rem;
      color: var(--ink-1); outline: none;
      font-family: "SF Mono", "Fira Code", ui-monospace, monospace;
      transition: border-color .15s;
    }
    .field-input:focus { border-color: var(--violet-mid); }
    .field-input::placeholder { color: var(--ink-4); font-family: system-ui; }
    .field-input.text-input {
      font-family: system-ui, sans-serif;
    }
    .save-btn {
      padding: 0 16px; height: 36px;
      background: linear-gradient(135deg, var(--violet-mid), var(--violet));
      color: white; border: none; border-radius: 8px;
      font-size: .8rem; font-weight: 600; cursor: pointer;
      white-space: nowrap; font-family: system-ui, sans-serif;
      box-shadow: 0 2px 8px rgba(91,33,182,.2);
      transition: opacity .15s;
    }
    .save-btn:hover { opacity: .88; }
    .settings-hint {
      font-size: .69rem; color: var(--ink-4);
      font-family: system-ui, sans-serif;
    }

    /* ── Search Bar ────────────────────────────────────────────── */
    .search-bar {
      display: flex; align-items: center; gap: 8px;
      padding: 10px 12px;
      border-bottom: 1px solid var(--border);
      flex-shrink: 0;
    }
    .search-input {
      flex: 1; padding: 9px 14px;
      background: var(--surface-2); border: 1px solid var(--border);
      border-radius: 10px; font-size: .875rem;
      color: var(--ink-1); outline: none;
      font-family: system-ui, -apple-system, sans-serif;
      transition: border-color .15s, background .15s;
    }
    .search-input:focus {
      background: var(--surface);
      border-color: var(--violet-mid);
    }
    .search-input::placeholder { color: var(--ink-3); }
    .search-go {
      width: 38px; height: 38px; flex-shrink: 0;
      background: linear-gradient(135deg, var(--violet-mid), var(--violet));
      border: none; border-radius: 10px; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 2px 8px rgba(91,33,182,.2);
      transition: opacity .15s;
    }
    .search-go:hover { opacity: .85; }
    .search-go:disabled { opacity: .35; cursor: not-allowed; }
    .search-go svg { width: 17px; height: 17px; fill: white; }

    /* ── Output ────────────────────────────────────────────────── */
    .output {
      flex: 1; overflow-y: auto;
      padding: 20px 20px 32px;
      background: var(--bg);
      scrollbar-width: thin;
      scrollbar-color: var(--border) transparent;
      overflow-anchor: none;
    }
    .output::-webkit-scrollbar { width: 4px; }
    .output::-webkit-scrollbar-thumb { background: var(--border); border-radius: 2px; }

    /* ── Empty State ───────────────────────────────────────────── */
    .empty {
      display: flex; flex-direction: column;
      align-items: center; justify-content: center;
      min-height: 100%; padding: 40px 20px;
      gap: 10px; text-align: center;
    }
    .empty-orb {
      width: 56px; height: 56px;
      background: var(--violet-light);
      border-radius: 18px;
      display: flex; align-items: center; justify-content: center;
      font-size: 1.6rem; margin-bottom: 4px;
    }
    .empty-title {
      font-size: 1.05rem; font-weight: 700; color: var(--ink-1);
      font-family: "Optima", "Candara", system-ui, sans-serif;
    }
    .empty-desc { font-size: .82rem; color: var(--ink-3); line-height: 1.7; }
    .empty-tips { width: 100%; max-width: 300px; margin-top: 6px; }
    .empty-tip {
      display: flex; align-items: flex-start; gap: 10px;
      padding: 10px 13px; margin-bottom: 6px;
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 10px; text-align: left;
    }
    .tip-icon { font-size: 1rem; flex-shrink: 0; margin-top: 1px; }
    .tip-text { font-size: .78rem; color: var(--ink-2); line-height: 1.55;
      font-family: system-ui, sans-serif; }

    /* History */
    .history-wrap { width: 100%; max-width: 300px; margin-top: 4px; text-align: left; }
    .history-label {
      font-size: .68rem; font-weight: 700; color: var(--ink-4);
      text-transform: uppercase; letter-spacing: .1em;
      margin-bottom: 7px; font-family: system-ui, sans-serif;
    }
    .history-item {
      display: flex; align-items: center; justify-content: space-between;
      padding: 9px 13px; margin-bottom: 5px;
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 9px; cursor: pointer;
      font-size: .83rem; color: var(--ink-2);
      font-family: system-ui, sans-serif;
      transition: border-color .12s, color .12s;
    }
    .history-item:hover { border-color: var(--violet-mid); color: var(--violet); }
    .history-arrow { font-size: .7rem; color: var(--ink-4); }

    /* ── Stream State ──────────────────────────────────────────── */
    .stream-top {
      display: flex; align-items: center;
      justify-content: space-between; margin-bottom: 16px;
    }
    .stream-badge {
      display: inline-flex; align-items: center; gap: 7px;
      padding: 5px 12px;
      background: var(--violet-light); border-radius: 20px;
      font-size: .72rem; color: var(--violet-dim);
      font-weight: 600; font-family: system-ui, sans-serif;
    }
    .stream-dot {
      width: 6px; height: 6px; border-radius: 50%;
      background: var(--violet-mid);
      animation: pulse 1.2s ease-in-out infinite;
    }
    @keyframes pulse {
      0%,100% { opacity:1; transform:scale(1); }
      50% { opacity:.3; transform:scale(.7); }
    }
    .stop-btn {
      display: flex; align-items: center; gap: 5px;
      background: transparent; border: 1px solid var(--border);
      border-radius: 7px; padding: 5px 11px;
      font-size: .72rem; color: var(--ink-3); cursor: pointer;
      font-family: system-ui, sans-serif;
      transition: border-color .12s, color .12s;
    }
    .stop-btn:hover { border-color: var(--red); color: var(--red); }
    .stop-btn svg { width: 10px; height: 10px; fill: currentColor; }

    /* ── Markdown content ──────────────────────────────────────── */
    .md { color: var(--ink-1); font-family: system-ui, -apple-system, sans-serif; }

    .md-h2 {
      font-size: 1.2rem; font-weight: 700; line-height: 1.25;
      color: var(--ink-1);
      font-family: "Optima", "Candara", "Segoe UI Semibold", system-ui, sans-serif;
      margin-bottom: 6px;
    }

    .md-h3 {
      display: flex; align-items: center; gap: 7px;
      font-size: .7rem; font-weight: 700; color: var(--violet);
      text-transform: uppercase; letter-spacing: .1em;
      margin: 22px 0 9px;
      font-family: system-ui, sans-serif;
    }
    .md-h3::before {
      content: '';
      width: 3px; height: 12px;
      background: linear-gradient(180deg, var(--violet-mid), var(--violet));
      border-radius: 2px; flex-shrink: 0;
    }

    .md-quote {
      background: var(--violet-light);
      border-left: 3px solid var(--violet-mid);
      border-radius: 0 8px 8px 0;
      padding: 11px 15px; margin: 4px 0 12px;
      font-size: .9rem; color: var(--violet-dim);
      line-height: 1.75; font-style: italic;
    }
    .md-quote strong { font-style: normal; color: var(--violet); }

    .md-p {
      font-size: .875rem; color: var(--ink-2);
      line-height: 1.85; margin-bottom: 10px;
      padding-left: 10px;
      border-left: 2px solid var(--border);
    }

    /* ── Analogy cards (类比1/类比2) ─────────────────────────────── */
    .md-analogies { display: flex; flex-direction: column; gap: 8px; margin: 4px 0 14px; }
    .md-analogy { background: var(--bg); border: 1px solid var(--border); border-radius: 8px; padding: 10px 14px; }
    .md-analogy-label { font-size: .68rem; font-weight: 700; color: var(--violet); text-transform: uppercase; letter-spacing: .06em; margin-bottom: 4px; }
    .md-analogy-body { font-size: .845rem; color: var(--ink-2); line-height: 1.65; }
    .md-analogy-scene { font-weight: 600; color: var(--ink-1); }
    .md-analogy-arr { color: var(--violet-mid); margin: 0 4px; }
    .md-analogy-match { color: var(--ink-2); }

    .md-ul { list-style: none; display: flex; flex-direction: column; gap: 6px; margin: 4px 0; }
    .md-li {
      font-size: .845rem; color: var(--ink-2); line-height: 1.7;
      padding: 9px 13px;
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 8px;
    }
    .md-li strong { color: var(--ink-1); }

    /* ── Misconception cards ────────────────────────────────────── */
    .md-misconceptions { display: flex; flex-direction: column; gap: 10px; margin: 4px 0 14px; }
    .md-misconception { background: var(--bg); border: 1px solid var(--border); border-radius: 10px; overflow: hidden; }
    .md-mc-row { display: flex; align-items: flex-start; gap: 10px; padding: 11px 14px; }
    .md-mc-icon {
      width: 20px; height: 20px; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      font-size: .7rem; font-weight: 700; flex-shrink: 0; margin-top: 2px;
    }
    .md-mc-icon--wrong { background: var(--red-light); color: var(--red); }
    .md-mc-icon--right { background: var(--green-light); color: var(--green); }
    .md-mc-text { font-size: .845rem; line-height: 1.65; flex: 1; }
    .md-mc-text--wrong { color: var(--red); }
    .md-mc-text--right { color: var(--green); }
    .md-mc-divider { display: none; }

    /* ── Scenario row group (📍🔗💡) ────────────────────────────── */
    .md-scene-group { background: var(--bg); border: 1px solid var(--border); border-radius: 9px; overflow: hidden; margin: 4px 0 10px; }
    .md-scene-row { display: flex; align-items: flex-start; gap: 10px; padding: 9px 13px; font-size: .845rem; color: var(--ink-2); line-height: 1.6; border-bottom: 1px solid var(--border); }
    .md-scene-row:last-child { border-bottom: none; }
    .md-scene-emoji { flex-shrink: 0; width: 18px; text-align: center; line-height: 1.6; }

    /* ── Proactive block (💪) ────────────────────────────────────── */
    .md-proactive {
      background: var(--violet-light); border: 1px solid rgba(139,92,246,.18);
      border-radius: 8px; padding: 10px 14px;
      font-size: .845rem; color: var(--violet-dim); line-height: 1.7;
      margin: 6px 0 10px;
    }
    .md-proactive strong { color: var(--violet); }

    .md-code {
      background: var(--surface-2); border: 1px solid var(--border);
      padding: 1px 6px; border-radius: 4px;
      font-size: .82em;
      font-family: "SF Mono","Fira Code",ui-monospace,monospace;
      color: var(--violet-dim);
    }

    /* Streaming cursor */
    .cursor {
      display: inline-block; width: 2px; height: 1.1em;
      background: var(--violet-mid);
      margin-left: 2px; vertical-align: text-bottom;
      animation: blink .65s step-end infinite;
    }
    @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }

    /* ── Diagram skeleton ──────────────────────────────────────── */
    .diagram-skeleton {
      margin: 8px 0 4px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px; overflow: hidden;
      padding: 16px;
    }
    .skeleton-label {
      font-size: .68rem; font-weight: 700; color: var(--ink-4);
      text-transform: uppercase; letter-spacing: .1em;
      margin-bottom: 14px; font-family: system-ui, sans-serif;
    }
    .skeleton-body { display: flex; flex-direction: column; gap: 10px; }
    .skeleton-row {
      height: 32px; background: var(--surface-2);
      border-radius: 8px; position: relative; overflow: hidden;
    }
    .skeleton-row::after {
      content: '';
      position: absolute; inset: 0;
      background: linear-gradient(90deg,
        transparent 0%,
        rgba(255,255,255,.7) 50%,
        transparent 100%);
      animation: shimmer 1.6s ease-in-out infinite;
    }
    @keyframes shimmer {
      0% { transform: translateX(-100%); }
      100% { transform: translateX(100%); }
    }
    .skeleton-row-sm { height: 24px; }

    /* ── Workflow container ─────────────────────────────────────── */
    .md-workflow {
      margin: 4px 0 8px;
      border: 1px solid var(--border-2);
      border-radius: 12px; overflow: hidden;
      background: var(--surface-2);
      cursor: pointer;
      position: relative;
      transition: border-color .15s;
    }
    .md-workflow:hover { border-color: var(--violet-mid); }
    .md-workflow-zoom {
      position: absolute; top: 8px; right: 8px;
      width: 24px; height: 24px;
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 6px;
      display: flex; align-items: center; justify-content: center;
      opacity: 0; transition: opacity .15s;
      pointer-events: none;
    }
    .md-workflow-zoom svg { width: 12px; height: 12px; fill: var(--ink-2); }
    .md-workflow:hover .md-workflow-zoom { opacity: 1; }
    .md-workflow-inner {
      all: initial; display: block;
      font-family: system-ui, -apple-system, sans-serif;
      overflow-x: auto; overflow-y: hidden;
      scrollbar-width: none;
    }
    .md-workflow-inner::-webkit-scrollbar { display: none; }
    .md-workflow-inner * { box-sizing: border-box; }

    /* ── Rendered diagram container ────────────────────────────── */
    .md-diagram {
      margin: 8px 0 4px;
      border: 1px solid var(--border-2);
      border-radius: 12px; overflow: hidden;
      background: #f0eeff;
    }
    .md-diagram-label {
      font-size: .68rem; font-weight: 700; color: var(--ink-4);
      text-transform: uppercase; letter-spacing: .1em;
      padding: 8px 14px 0;
      background: var(--surface);
      font-family: system-ui, sans-serif;
    }
    .md-diagram-inner {
      all: initial; display: block;
      font-family: system-ui, -apple-system, sans-serif;
      overflow: hidden;
    }
    .md-diagram-inner * { box-sizing: border-box; }

    /* ── Copy button ───────────────────────────────────────────── */
    .copy-btn {
      width: 100%; margin-top: 20px;
      display: flex; align-items: center; justify-content: center; gap: 6px;
      padding: 9px; background: transparent;
      border: 1px solid var(--border); border-radius: 9px;
      font-size: .78rem; color: var(--ink-3); cursor: pointer;
      font-family: system-ui, sans-serif;
      transition: border-color .12s, color .12s, background .12s;
    }
    .copy-btn:hover { border-color: var(--violet-mid); color: var(--violet); background: var(--violet-light); }
    .copy-btn.copied { border-color: var(--green); color: var(--green); background: var(--green-light); }
    .copy-btn svg { width: 13px; height: 13px; fill: currentColor; }

    /* ── Scroll-to-bottom button ───────────────────────────────── */
    .scroll-btm {
      position: absolute; bottom: 24px; right: 16px;
      display: flex; align-items: center; gap: 5px;
      padding: 6px 12px;
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 20px; cursor: pointer; z-index: 10;
      font-size: .74rem; font-family: system-ui, sans-serif; color: var(--ink-2);
      box-shadow: 0 2px 10px rgba(0,0,0,.12);
      opacity: 0; pointer-events: none;
      transition: opacity .18s, border-color .12s, color .12s;
    }
    .scroll-btm.visible { opacity: 1; pointer-events: all; }
    .scroll-btm:hover { border-color: var(--violet-mid); color: var(--violet); }
    .scroll-btm svg { width: 13px; height: 13px; fill: currentColor; }

    /* ── Back button ────────────────────────────────────────────── */
    .back-btn {
      width: 30px; height: 30px; flex-shrink: 0;
      background: transparent; border: 1px solid var(--border);
      border-radius: 8px; cursor: pointer;
      display: none; align-items: center; justify-content: center;
      color: var(--ink-3); transition: all .12s;
    }
    .back-btn.visible { display: flex; }
    .back-btn:hover { border-color: var(--violet-mid); color: var(--violet); background: var(--violet-light); }
    .back-btn svg { width: 14px; height: 14px; fill: currentColor; }

    /* ── Related concepts ───────────────────────────────────────── */
    .related-block {
      margin-top: 22px;
    }
    .related-header {
      display: flex; align-items: center; gap: 7px;
      font-size: .7rem; font-weight: 700; color: var(--violet);
      text-transform: uppercase; letter-spacing: .1em;
      margin: 0 0 9px;
      font-family: system-ui, sans-serif;
    }
    .related-header::before {
      content: '';
      width: 3px; height: 12px;
      background: linear-gradient(180deg, var(--violet-mid), var(--violet));
      border-radius: 2px; flex-shrink: 0;
    }
    .related-chips {
      display: flex; flex-wrap: wrap; gap: 7px; margin-bottom: 10px;
    }
    .related-chip {
      display: inline-flex; align-items: center; gap: 5px;
      padding: 6px 11px;
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 20px; cursor: pointer;
      font-size: .78rem; color: var(--ink-2);
      font-family: system-ui, sans-serif;
      transition: all .12s; white-space: nowrap;
    }
    .related-chip:hover { border-color: var(--violet-mid); color: var(--violet); background: var(--violet-light); }
    .chip-rel {
      font-size: .68rem; color: var(--ink-3); padding-left: 3px;
      border-left: 1px solid var(--border-2); margin-left: 2px;
    }
    .related-chip:hover .chip-rel { border-color: var(--violet-light); color: var(--violet-mid); }
    .graph-btn {
      display: inline-flex; align-items: center; gap: 5px;
      background: transparent; border: none;
      font-size: .75rem; color: var(--ink-3);
      cursor: pointer; padding: 4px 0;
      font-family: system-ui, sans-serif;
      transition: color .12s;
      margin-top: 4px;
    }
    .graph-btn:hover { color: var(--violet); }
    .graph-btn svg { width: 13px; height: 13px; opacity: .7; }

    /* ── Graph modal ────────────────────────────────────────────── */
    .graph-overlay {
      position: fixed; inset: 0;
      background: rgba(0,0,0,.35);
      display: flex; align-items: center; justify-content: center;
      z-index: 200; padding: 16px;
      opacity: 0; pointer-events: none;
      transition: opacity .18s;
    }
    .graph-overlay.open { opacity: 1; pointer-events: all; }
    .graph-modal {
      background: var(--surface);
      border-radius: 16px; width: 100%; max-width: 400px;
      box-shadow: var(--shadow-lg);
      transform: translateY(10px) scale(.97);
      transition: transform .2s cubic-bezier(.32,.72,0,1);
      overflow: hidden;
    }
    .graph-overlay.open .graph-modal { transform: translateY(0) scale(1); }
    .graph-modal-header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 12px 16px; border-bottom: 1px solid var(--border);
    }
    .graph-modal-title {
      font-size: .82rem; font-weight: 700; color: var(--ink-1);
      font-family: system-ui, sans-serif;
    }
    .graph-modal-subtitle {
      font-size: .72rem; color: var(--ink-3);
      font-family: system-ui, sans-serif; margin-top: 1px;
    }
    .graph-modal-close {
      width: 26px; height: 26px; border: none; background: transparent;
      border-radius: 6px; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      color: var(--ink-3); font-size: 1rem; line-height: 1;
      transition: background .12s, color .12s;
    }
    .graph-modal-close:hover { background: var(--surface-2); color: var(--ink-1); }
    .graph-modal-body {
      padding: 0; overflow: hidden; background: var(--bg);
    }
    .graph-canvas-wrap {
      position: relative; width: 100%;
    }
    .graph-canvas-wrap canvas {
      display: block; width: 100%; height: auto;
      cursor: grab;
    }
    .graph-canvas-wrap canvas:active { cursor: grabbing; }
    .graph-legend {
      display: flex; flex-wrap: wrap; gap: 6px 12px;
      padding: 10px 16px 12px;
      border-top: 1px solid var(--border);
      background: var(--surface);
    }
    .graph-legend-item {
      display: flex; align-items: center; gap: 5px;
      font-size: .68rem; color: var(--ink-3);
      font-family: system-ui, sans-serif;
    }
    .graph-legend-dot {
      width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0;
    }
    .graph-tip {
      padding: 8px 16px 10px;
      font-size: .68rem; color: var(--ink-4);
      font-family: system-ui, sans-serif;
      text-align: center;
      background: var(--surface);
    }

    /* ── Meanings (disambiguation) ─────────────────────────────── */
    .meanings-block {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 12px 14px 8px;
      margin-bottom: 16px;
    }
    .meanings-header {
      font-size: .65rem; font-weight: 700;
      color: var(--violet); text-transform: uppercase;
      letter-spacing: .09em; margin-bottom: 9px;
      font-family: system-ui, sans-serif;
      display: flex; align-items: center; gap: 6px;
    }
    .meanings-header::before {
      content: ''; width: 3px; height: 10px;
      background: var(--violet-mid); border-radius: 2px; flex-shrink: 0;
    }
    .meaning-item {
      display: flex; align-items: flex-start; gap: 9px;
      padding: 7px 10px; margin-bottom: 4px;
      border-radius: 8px; cursor: pointer;
      border: 1px solid transparent;
      transition: background .12s, border-color .12s;
    }
    .meaning-item:last-child { margin-bottom: 0; }
    .meaning-item:hover { background: var(--violet-light); border-color: var(--violet-mid); }
    .meaning-item.current {
      background: var(--violet-light);
      border-color: var(--violet-mid);
      cursor: default;
    }
    .meaning-dot {
      width: 6px; height: 6px; border-radius: 50%;
      background: var(--border-2); flex-shrink: 0; margin-top: 5px;
    }
    .meaning-item.current .meaning-dot { background: var(--violet-mid); }
    .meaning-body { flex: 1; min-width: 0; }
    .meaning-label {
      font-size: .82rem; color: var(--ink-2); line-height: 1.4;
      font-family: system-ui, sans-serif;
    }
    .meaning-item.current .meaning-label { color: var(--violet-dim); font-weight: 600; }
    .meaning-context {
      font-size: .7rem; color: var(--ink-3);
      font-family: system-ui, sans-serif; margin-top: 1px;
    }
    .meaning-badge {
      font-size: .6rem; font-weight: 700;
      background: var(--violet-mid); color: white;
      padding: 2px 6px; border-radius: 4px;
      flex-shrink: 0; margin-top: 3px;
      font-family: system-ui, sans-serif; letter-spacing: .04em;
    }

    /* ── Title subtitle ─────────────────────────────────────────── */
    .md-subtitle {
      font-size: .75rem; color: var(--ink-3);
      font-family: system-ui, sans-serif;
      margin-top: -8px; margin-bottom: 14px;
      letter-spacing: .01em;
    }

    /* ── Error / No Key ────────────────────────────────────────── */
    .msg-error {
      padding: 14px 16px;
      background: var(--red-light); border: 1px solid #fecaca;
      border-radius: 10px; font-size: .845rem;
      color: var(--red); line-height: 1.7;
      font-family: system-ui, sans-serif;
    }
    .msg-nokey {
      padding: 20px; background: var(--surface);
      border: 1px solid var(--border); border-radius: 12px; text-align: center;
    }
    .msg-nokey p {
      font-size: .845rem; color: var(--ink-2); margin-bottom: 14px;
      line-height: 1.7; font-family: system-ui, sans-serif;
    }
    .go-settings-btn {
      background: linear-gradient(135deg, var(--violet-mid), var(--violet));
      color: white; border: none; border-radius: 8px;
      padding: 8px 20px; font-size: .82rem; font-weight: 600;
      cursor: pointer; font-family: system-ui, sans-serif;
    }

    /* ── Selection bubble ──────────────────────────────────────── */
    .sel-bubble {
      position: fixed; z-index: 100;
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 11px; padding: 5px;
      box-shadow: var(--shadow-md);
      opacity: 0; transform: translateY(6px) scale(.97);
      transition: opacity .14s, transform .14s;
      pointer-events: none;
    }
    .sel-bubble.show {
      opacity: 1; transform: translateY(0) scale(1);
      pointer-events: all;
    }
    .sel-btn {
      display: flex; align-items: center; gap: 6px;
      background: linear-gradient(135deg, var(--violet-mid), var(--violet));
      color: white; border: none; border-radius: 7px;
      padding: 7px 14px; font-size: .8rem; font-weight: 600;
      cursor: pointer; white-space: nowrap;
      font-family: system-ui, sans-serif;
    }
    .sel-btn:hover { opacity: .88; }
    .sel-btn svg { width: 12px; height: 12px; fill: white; flex-shrink: 0; }
  `;

  // ─────────────────────────────────────────────────────────────
  // Shadow DOM
  // ─────────────────────────────────────────────────────────────
  const host = document.createElement('div');
  host.id = '__aie_host__';
  host.style.cssText = 'all:initial;position:fixed;inset:0;pointer-events:none;z-index:2147483647;';
  document.documentElement.appendChild(host);
  const shadow = host.attachShadow({ mode: 'open' });

  const styleEl = document.createElement('style');
  styleEl.textContent = CSS;
  shadow.appendChild(styleEl);

  // ─────────────────────────────────────────────────────────────
  // SVG Icons
  // ─────────────────────────────────────────────────────────────
  const STAR  = `<svg viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/></svg>`;
  const CLOSE = `<svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>`;
  const GEAR  = `<svg viewBox="0 0 24 24"><path d="M19.14 12.94c.04-.3.06-.61.06-.94s-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>`;
  const SRCH  = `<svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>`;
  const STOP  = `<svg viewBox="0 0 24 24"><path d="M6 6h12v12H6z"/></svg>`;
  const COPY  = `<svg viewBox="0 0 24 24"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg>`;
  const CHECK = `<svg viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>`;

  // ─────────────────────────────────────────────────────────────
  // HTML
  // ─────────────────────────────────────────────────────────────
  const ui = document.createElement('div');
  ui.innerHTML = `
    <button class="fab" id="aie-fab" title="AI 概念解释器">
      <div class="fab-icon">${STAR}</div>
      <div class="fab-dots">
        <div class="fab-dot"></div>
        <div class="fab-dot"></div>
        <div class="fab-dot"></div>
      </div>
    </button>

    <div class="sel-bubble" id="aie-sel">
      <button class="sel-btn" id="aie-sel-btn">${STAR} 解释一下</button>
    </div>

    <div class="drawer" id="aie-drawer">

      <div class="drawer-header">
        <div class="brand">
          <div class="brand-mark">${STAR}</div>
          <div class="brand-copy">
            <div class="brand-name">AI 概念解释器</div>
            <div class="brand-tag">划词 · 输入 · 秒懂</div>
          </div>
        </div>
        <div class="header-btns">
          <button class="hbtn" id="aie-gear" title="API 设置">${GEAR}</button>
          <button class="hbtn" id="aie-close" title="关闭">${CLOSE}</button>
        </div>
      </div>

      <div class="settings" id="aie-settings">
        <div class="field-label">API Key</div>
        <div class="field-row">
          <input class="field-input" type="password" id="aie-key" placeholder="火山方舟 API Key">
          <button class="save-btn" id="aie-save">保存</button>
        </div>
        <div class="field-label">模型 / 接入点 ID</div>
        <div class="field-row" style="margin-bottom:8px;">
          <input class="field-input text-input" type="text" id="aie-model" placeholder="ep-xxxxxxxx 或 doubao-pro-32k">
        </div>
        <div class="settings-hint">火山方舟 · 豆包模型 · 数据仅存于本地</div>
      </div>

      <div class="search-bar">
        <button class="back-btn" id="aie-back" title="返回"><svg viewBox="0 0 24 24"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg></button>
        <input class="search-input" type="text" id="aie-search" placeholder="输入 AI 词汇，按 Enter 解释…">
        <button class="search-go" id="aie-go">${SRCH}</button>
      </div>

      <div class="output" id="aie-output"></div>
      <button class="scroll-btm" id="aie-scroll-btm">
        <svg viewBox="0 0 24 24"><path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z"/></svg>
        跳到最新
      </button>
    </div>

    <div class="graph-overlay" id="aie-graph-overlay">
      <div class="graph-modal" id="aie-graph-modal">
        <div class="graph-modal-header">
          <div>
            <div class="graph-modal-title">关系图谱</div>
            <div class="graph-modal-subtitle"></div>
          </div>
          <button class="graph-modal-close" id="aie-graph-close">✕</button>
        </div>
        <div class="graph-modal-body">
          <div id="aie-graph-inner"></div>
        </div>
      </div>
    </div>
  `;
  shadow.appendChild(ui);

  // ─────────────────────────────────────────────────────────────
  // Refs
  // ─────────────────────────────────────────────────────────────
  const fab         = shadow.getElementById('aie-fab');
  const drawer      = shadow.getElementById('aie-drawer');
  const closeBtn    = shadow.getElementById('aie-close');
  const gearBtn     = shadow.getElementById('aie-gear');
  const settings    = shadow.getElementById('aie-settings');
  const keyInput    = shadow.getElementById('aie-key');
  const modelInput  = shadow.getElementById('aie-model');
  const saveBtn     = shadow.getElementById('aie-save');
  const searchInput = shadow.getElementById('aie-search');
  const searchGo    = shadow.getElementById('aie-go');
  const backBtn     = shadow.getElementById('aie-back');
  const output      = shadow.getElementById('aie-output');
  const selBubble   = shadow.getElementById('aie-sel');
  const selBtn      = shadow.getElementById('aie-sel-btn');
  const graphOverlay= shadow.getElementById('aie-graph-overlay');
  const graphInner  = shadow.getElementById('aie-graph-inner');
  const graphClose  = shadow.getElementById('aie-graph-close');
  const scrollBtm   = shadow.getElementById('aie-scroll-btm');

  // ─────────────────────────────────────────────────────────────
  // State
  // ─────────────────────────────────────────────────────────────
  let isOpen = false, settingsOpen = false;
  let isStreaming = false, activePort = null;
  let pendingSel = '';
  let currentTerm = '';
  let lastAccumulated = '';
  let termHistory = []; // [{term, content}]
  let currentChips = [];

  function updateBackBtn() {
    backBtn.classList.toggle('visible', termHistory.length > 0);
  }

  function updateScrollBtn() {
    const notNearBottom = output.scrollHeight - output.scrollTop - output.clientHeight > 80;
    scrollBtm.classList.toggle('visible', isStreaming && notNearBottom);
  }
  output.addEventListener('scroll', updateScrollBtn);
  scrollBtm.addEventListener('click', () => {
    output.scrollTop = output.scrollHeight;
    updateScrollBtn();
  });

  function goBack() {
    if (!termHistory.length) return;
    const prev = termHistory.pop();
    updateBackBtn();
    currentTerm = prev.term;
    lastAccumulated = prev.content;
    searchInput.value = prev.term;
    output.innerHTML = `<div id="aie-out">${renderMd(prev.content)}</div>`;
    // Re-attach copy button logic is skipped on back — user can re-run if needed
    output.scrollTop = 0;
  }

  // ─────────────────────────────────────────────────────────────
  // Drawer
  // ─────────────────────────────────────────────────────────────
  function openDrawer() {
    isOpen = true;
    drawer.classList.add('open');
    fab.classList.add('hidden');
    setTimeout(() => searchInput.focus(), 320);
  }
  function closeDrawer() {
    isOpen = false;
    drawer.classList.remove('open');
    fab.classList.remove('hidden');
    stopStream();
    searchInput.value = '';
    termHistory = [];
    currentTerm = '';
    lastAccumulated = '';
    updateBackBtn();
    renderEmpty();
  }
  function toggleSettings() {
    settingsOpen = !settingsOpen;
    settings.classList.toggle('open', settingsOpen);
    if (settingsOpen) {
      chrome.storage.local.get([STORAGE_KEY, 'aie_model_id'], r => {
        keyInput.value   = r[STORAGE_KEY]    || '';
        modelInput.value = r['aie_model_id'] || '';
        setTimeout(() => keyInput.focus(), 50);
      });
    }
  }

  // ─────────────────────────────────────────────────────────────
  // Markdown renderer — line-by-line code block extraction
  // ─────────────────────────────────────────────────────────────
  function esc(t) {
    return String(t)
      .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }
  function inline(t) {
    return esc(t)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<span class="md-code">$1</span>');
  }
  function sanitizeHtml(html) {
    return html
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/\bon\w+\s*=\s*["'][^"']*["']/gi, '')
      .replace(/javascript:/gi, '');
  }

  function parseMeanings(raw) {
    const match = raw.match(/^:::aie-meanings\n([\s\S]*?)\n:::/m);
    if (!match) return null;
    const lines = match[1].split('\n').filter(l => l.trim().startsWith('-'));
    return lines.map(l => {
      const content = l.trim().slice(2).trim();
      const isCurrent = content.includes('[当前]');
      const cleaned = content.replace(/\s*\[当前\]\s*/g, '').trim();
      const pipeIdx = cleaned.indexOf('|');
      const label = pipeIdx >= 0 ? cleaned.slice(0, pipeIdx).trim() : cleaned;
      const context = pipeIdx >= 0 ? cleaned.slice(pipeIdx + 1).trim() : '';
      return { label, context, isCurrent };
    });
  }

  function renderMeaningsHtml(meanings) {
    const items = meanings.map(m => `
      <div class="meaning-item${m.isCurrent ? ' current' : ''}" data-meaning="${esc(m.label)}">
        <div class="meaning-dot"></div>
        <div class="meaning-body">
          <div class="meaning-label">${esc(m.label)}</div>
          ${m.context ? `<div class="meaning-context">${esc(m.context)}</div>` : ''}
        </div>
        ${m.isCurrent ? '<div class="meaning-badge">当前</div>' : ''}
      </div>`).join('');
    return `<div class="meanings-block">
      <div class="meanings-header">多义词 · ${meanings.length} 种含义</div>
      ${items}
    </div>`;
  }

  function parseChips(raw) {
    const match = raw.match(/^:::aie-chips\n([\s\S]*?)\n:::/m);
    if (!match) return null;
    return match[1].split('\n').filter(l => l.trim()).map(l => {
      const pipeIdx = l.indexOf('|');
      const label = (pipeIdx >= 0 ? l.slice(0, pipeIdx) : l).trim();
      const rel   = (pipeIdx >= 0 ? l.slice(pipeIdx + 1) : '').trim();
      return { label, rel };
    }).filter(c => c.label);
  }

  function parseGraph(raw) {
    // Legacy: still strip :::aie-graph blocks if AI outputs them (ignored now)
    return null;
  }

  // ── Force-directed graph renderer ────────────────────────────
  function renderForceGraph(centerTerm, chips) {
    const REL_COLORS = {
      '前置依赖': '#2563eb',
      '上层概念': '#059669',
      '下层概念': '#059669',
      '互补工具': '#d97706',
      '对比概念': '#db2777',
    };
    const DEFAULT_COLOR = '#a8a29e';
    const W = 400, H = 300;

    // Build nodes
    const nodes = [{ id: 0, label: centerTerm, rel: 'center', x: W/2, y: H/2, vx: 0, vy: 0 }];
    chips.forEach((c, i) => {
      const angle = (2 * Math.PI * i / chips.length) - Math.PI/2;
      nodes.push({ id: i+1, label: c.label, rel: c.rel, x: W/2 + Math.cos(angle)*110, y: H/2 + Math.sin(angle)*90, vx: 0, vy: 0 });
    });
    const edges = chips.map((_, i) => ({ s: 0, t: i+1 }));

    // Canvas
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');

    let hoveredNode = null, dragging = null, dragMx = 0, dragMy = 0;
    let alpha = 1, raf = null, settled = false;

    function nodeR(n) { return n.rel === 'center' ? 28 : 21; }
    function nodeColor(n) { return n.rel === 'center' ? '#5b21b6' : (REL_COLORS[n.rel] || DEFAULT_COLOR); }

    function tick() {
      if (alpha < 0.002 && !dragging) { settled = true; draw(); return; }
      alpha *= 0.975;

      // Node-node repulsion
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i+1; j < nodes.length; j++) {
          const dx = nodes[j].x - nodes[i].x, dy = nodes[j].y - nodes[i].y;
          const d = Math.sqrt(dx*dx + dy*dy) || 1;
          const f = 3200 / (d * d);
          const fx = dx/d*f, fy = dy/d*f;
          if (nodes[i] !== dragging) { nodes[i].vx -= fx; nodes[i].vy -= fy; }
          if (nodes[j] !== dragging) { nodes[j].vx += fx; nodes[j].vy += fy; }
        }
      }
      // Edge springs
      for (const e of edges) {
        const s = nodes[e.s], t = nodes[e.t];
        const dx = t.x - s.x, dy = t.y - s.y;
        const d = Math.sqrt(dx*dx + dy*dy) || 1;
        const rest = 120, f = (d - rest) * 0.04;
        const fx = dx/d*f, fy = dy/d*f;
        if (s !== dragging) { s.vx += fx; s.vy += fy; }
        if (t !== dragging) { t.vx -= fx; t.vy -= fy; }
      }
      // Pin center node
      nodes[0].x = W/2; nodes[0].y = H/2; nodes[0].vx = 0; nodes[0].vy = 0;
      // Integrate
      for (let i = 1; i < nodes.length; i++) {
        if (nodes[i] === dragging) continue;
        nodes[i].vx *= 0.65; nodes[i].vy *= 0.65;
        nodes[i].x += nodes[i].vx; nodes[i].y += nodes[i].vy;
        const pad = 36;
        nodes[i].x = Math.max(pad, Math.min(W-pad, nodes[i].x));
        nodes[i].y = Math.max(pad, Math.min(H-pad, nodes[i].y));
      }
      draw();
      raf = requestAnimationFrame(tick);
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      // Background
      ctx.fillStyle = '#faf9f6';
      ctx.fillRect(0, 0, W, H);

      // Edges
      for (const e of edges) {
        const s = nodes[e.s], t = nodes[e.t];
        const col = nodeColor(t);
        // Line
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(t.x, t.y);
        ctx.strokeStyle = col + '40';
        ctx.lineWidth = hoveredNode === t ? 2 : 1.5;
        ctx.stroke();
        // Relation label (always show, small)
        if (t.rel && t.rel !== 'center') {
          const mx = (s.x + t.x) / 2, my = (s.y + t.y) / 2;
          const angle = Math.atan2(t.y - s.y, t.x - s.x);
          ctx.save();
          ctx.translate(mx, my);
          // Keep text readable (not upside down)
          const flip = angle > Math.PI/2 || angle < -Math.PI/2;
          ctx.rotate(flip ? angle + Math.PI : angle);
          ctx.font = '9px system-ui, sans-serif';
          ctx.fillStyle = col + 'cc';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'bottom';
          ctx.fillText(t.rel, 0, -3);
          ctx.restore();
        }
      }

      // Nodes
      for (const n of nodes) {
        const r = nodeR(n);
        const col = nodeColor(n);
        const isHov = hoveredNode === n;

        ctx.save();
        // Shadow on hover
        if (isHov) { ctx.shadowColor = col + '55'; ctx.shadowBlur = 14; }

        if (n.rel === 'center') {
          // Filled violet circle
          ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, Math.PI*2);
          ctx.fillStyle = '#5b21b6'; ctx.fill();
          ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, Math.PI*2);
          ctx.strokeStyle = '#7c3aed'; ctx.lineWidth = 2; ctx.stroke();
        } else {
          // White circle with colored border
          ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, Math.PI*2);
          ctx.fillStyle = isHov ? col + '18' : '#ffffff'; ctx.fill();
          ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, Math.PI*2);
          ctx.strokeStyle = col; ctx.lineWidth = isHov ? 2.5 : 1.8; ctx.stroke();
        }
        ctx.restore();

        // Label
        const words = n.label.length > 5 ? [n.label.slice(0, Math.ceil(n.label.length/2)), n.label.slice(Math.ceil(n.label.length/2))] : [n.label];
        ctx.font = n.rel === 'center' ? 'bold 11px system-ui, sans-serif' : '10px system-ui, sans-serif';
        ctx.fillStyle = n.rel === 'center' ? '#ffffff' : '#1c1917';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        if (words.length === 2 && n.label.length > 5) {
          ctx.fillText(words[0], n.x, n.y - 6);
          ctx.fillText(words[1], n.x, n.y + 6);
        } else {
          ctx.fillText(n.label, n.x, n.y);
        }
      }
    }

    // Scale mouse to canvas coords
    function canvasXY(e) {
      const rect = canvas.getBoundingClientRect();
      return { x: (e.clientX - rect.left) * W / rect.width, y: (e.clientY - rect.top) * H / rect.height };
    }
    function hitNode(mx, my) {
      for (const n of [...nodes].reverse()) {
        if (Math.hypot(mx - n.x, my - n.y) < nodeR(n) + 4) return n;
      }
      return null;
    }

    canvas.addEventListener('mousemove', e => {
      const { x, y } = canvasXY(e);
      if (dragging) {
        dragging.x = x + dragMx; dragging.y = y + dragMy;
        if (!raf) { raf = requestAnimationFrame(tick); }
        draw(); return;
      }
      const prev = hoveredNode;
      hoveredNode = hitNode(x, y);
      canvas.style.cursor = hoveredNode && hoveredNode.rel !== 'center' ? 'pointer' : 'grab';
      if (hoveredNode !== prev) draw();
    });

    canvas.addEventListener('mousedown', e => {
      const { x, y } = canvasXY(e);
      const n = hitNode(x, y);
      if (n) { dragging = n; dragMx = n.x - x; dragMy = n.y - y; cancelAnimationFrame(raf); raf = null; }
    });

    let mousedownXY = null;
    canvas.addEventListener('mousedown', e => { const {x,y} = canvasXY(e); mousedownXY = {x,y}; });
    canvas.addEventListener('mouseup', e => {
      if (dragging) {
        const {x,y} = canvasXY(e);
        const dist = mousedownXY ? Math.hypot(x - mousedownXY.x, y - mousedownXY.y) : 99;
        if (dist < 6 && dragging.rel !== 'center') {
          canvas.dispatchEvent(new CustomEvent('aie-node-click', { detail: dragging.label, bubbles: true, composed: true }));
        }
        dragging = null; alpha = Math.max(alpha, 0.3); settled = false;
        raf = requestAnimationFrame(tick);
      }
    });
    canvas.addEventListener('mouseleave', () => {
      hoveredNode = null; dragging = null; draw();
    });

    // Start
    tick();
    return canvas;
  }

  function renderChipsHtml(chips, graphHtml) {
    const chipEls = chips.map(c =>
      `<button class="related-chip" data-term="${esc(c.label)}">
        ${esc(c.label)}${c.rel ? `<span class="chip-rel">${esc(c.rel)}</span>` : ''}
      </button>`
    ).join('');
    const GRAPH_ICON = `<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z"/></svg>`;
    const NET_ICON = `<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><line x1="12" y1="7" x2="5" y2="17" stroke="currentColor" stroke-width="2"/><line x1="12" y1="7" x2="19" y2="17" stroke="currentColor" stroke-width="2"/><line x1="5" y1="19" x2="19" y2="19" stroke="currentColor" stroke-width="2"/></svg>`;
    const graphBtnHtml = chips.length > 1
      ? `<button class="graph-btn" id="aie-graph-btn"><svg viewBox="0 0 24 24" style="width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2"><circle cx="5" cy="12" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="19" cy="19" r="2"/><line x1="7" y1="12" x2="17" y2="6"/><line x1="7" y1="12" x2="17" y2="18"/><line x1="17" y1="6" x2="17" y2="18" stroke-dasharray="3 2"/></svg>查看关系图谱</button>`
      : '';
    return `<div class="related-block">
      <div class="related-header">相关概念</div>
      <div class="related-chips">${chipEls}</div>
      ${graphBtnHtml}
    </div>`;
  }

  function showGraphModal(centerTerm, chips) {
    // Update modal title
    const titleEl = shadow.querySelector('.graph-modal-title');
    const subtitleEl = shadow.querySelector('.graph-modal-subtitle');
    if (titleEl) titleEl.textContent = centerTerm + ' · 关系图谱';
    if (subtitleEl) subtitleEl.textContent = `${chips.length} 个相关概念`;

    // Clear and build canvas
    graphInner.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.className = 'graph-canvas-wrap';
    const canvas = renderForceGraph(centerTerm, chips);
    wrap.appendChild(canvas);
    graphInner.appendChild(wrap);

    // Listen for node clicks to navigate
    canvas.addEventListener('aie-node-click', e => {
      hideGraphModal();
      setTimeout(() => {
        searchInput.value = e.detail;
        explain(e.detail);
      }, 200);
    });

    // Legend
    const REL_COLORS = { '前置依赖': '#2563eb', '上层概念': '#059669', '下层概念': '#059669', '互补工具': '#d97706', '对比概念': '#db2777' };
    const usedRels = [...new Set(chips.map(c => c.rel).filter(r => r && REL_COLORS[r]))];
    if (usedRels.length) {
      const legend = document.createElement('div');
      legend.className = 'graph-legend';
      legend.innerHTML = usedRels.map(r =>
        `<div class="graph-legend-item"><div class="graph-legend-dot" style="background:${REL_COLORS[r]}"></div>${r}</div>`
      ).join('');
      graphInner.appendChild(legend);
    }

    const tip = document.createElement('div');
    tip.className = 'graph-tip';
    tip.textContent = '点击节点可直接查询 · 拖拽可调整布局';
    graphInner.appendChild(tip);

    graphOverlay.classList.add('open');
  }
  function hideGraphModal() {
    graphOverlay.classList.remove('open');
    setTimeout(() => { graphInner.innerHTML = ''; }, 200);
  }

  function showWorkflowModal(safeHtml) {
    const titleEl = shadow.querySelector('.graph-modal-title');
    const subtitleEl = shadow.querySelector('.graph-modal-subtitle');
    if (titleEl) titleEl.textContent = '在你的工作流中';
    if (subtitleEl) subtitleEl.textContent = '点击空白处关闭';
    graphInner.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.style.cssText = 'all:initial;display:block;padding:16px;font-family:system-ui,sans-serif;overflow-x:auto;';
    wrap.innerHTML = safeHtml;
    graphInner.appendChild(wrap);
    graphOverlay.classList.add('open');
  }

  function renderMisconceptions(content) {
    // Split on --- separator (with optional surrounding whitespace/newlines)
    const pairs = content.split(/\n\s*---\s*\n/).filter(s => s.trim());
    const cards = pairs.map(pair => {
      const lines = pair.split('\n').map(l => l.trim()).filter(Boolean);
      let wrongText = '', rightLines = [];
      for (const t of lines) {
        if (t.startsWith('❌')) wrongText = t.replace(/^❌\s*/, '');
        else if (t.startsWith('✅')) rightLines.push(t.replace(/^✅\s*/, ''));
      }
      if (!wrongText && !rightLines.length) return '';
      return `<div class="md-misconception">
        <div class="md-mc-row">
          <div class="md-mc-icon md-mc-icon--wrong">✕</div>
          <div class="md-mc-text md-mc-text--wrong">${inline(wrongText)}</div>
        </div>
        <div class="md-mc-divider"></div>
        <div class="md-mc-row">
          <div class="md-mc-icon md-mc-icon--right">✓</div>
          <div class="md-mc-text md-mc-text--right">${inline(rightLines.join(' '))}</div>
        </div>
      </div>`;
    }).filter(Boolean);
    return cards.length
      ? `<div class="md-misconceptions">${cards.join('')}</div>`
      : '';
  }

  function renderMd(raw) {
    // ── Step 0: extract special blocks ──────────────────────────
    let meaningsHtml = '';
    const meanings = parseMeanings(raw);
    if (meanings && meanings.length > 1) {
      meaningsHtml = renderMeaningsHtml(meanings);
      raw = raw.replace(/^:::aie-meanings\n[\s\S]*?\n:::\n?/m, '');
    }

    // Extract chips (complete blocks only; strip from main text)
    const chips = parseChips(raw);
    if (chips) {
      currentChips = chips;
      raw = raw.replace(/^:::aie-chips\n[\s\S]*?\n:::\n?/m, '');
    }
    // Strip any legacy :::aie-graph blocks
    raw = raw.replace(/^:::aie-graph\n[\s\S]*?\n:::\n?/m, '');
    const graphHtml = null;

    // ── Step 1: line-by-line code block extraction ──────────────
    const codeBlocks = [];
    const misBlocks = [];
    let isStreamingCode = false;

    const rawLines = raw.split('\n');
    const outLines = [];
    let inBlock = false, blockLang = '', blockContent = [];
    let inMisBlock = false, misContent = [];

    for (const line of rawLines) {
      const trimmed = line.trim();
      if (!inBlock && !inMisBlock) {
        if (trimmed === ':::aie-misconceptions') {
          inMisBlock = true; misContent = [];
        } else if (trimmed.startsWith('```')) {
          inBlock = true;
          blockLang = trimmed.slice(3).trim().toLowerCase();
          blockContent = [];
        } else {
          outLines.push(line);
        }
      } else if (inMisBlock) {
        if (trimmed === ':::') {
          const idx = misBlocks.length;
          misBlocks.push(misContent.join('\n'));
          outLines.push('', `MIS_BLOCK_${idx}`, '');
          inMisBlock = false; misContent = [];
        } else {
          misContent.push(line);
        }
      } else {
        if (trimmed === '```') {
          const idx = codeBlocks.length;
          codeBlocks.push({ lang: blockLang, code: blockContent.join('\n') });
          outLines.push('', `CODE_BLOCK_${idx}`, '');
          inBlock = false; blockLang = ''; blockContent = [];
        } else {
          blockContent.push(line);
        }
      }
    }
    if (inBlock) { isStreamingCode = true; }

    // ── Step 2: normalize headings ──────────────────────────────
    // Keep h2 + subtitle on the same block (don't split with \n\n between them)
    const normalized = outLines.join('\n')
      .replace(/(^|\n)(#{1,3}[^\n]+)\n(?!\n)(?!副标题：)/g, '$1$2\n\n');

    // ── Step 3: block rendering ─────────────────────────────────
    const blocks = normalized.split(/\n{2,}/);
    let html = meaningsHtml + '<div class="md">';
    let lastWasH2 = false;

    for (const block of blocks) {
      if (!block.trim()) continue;

      // Subtitle orphaned in its own block right after h2
      if (lastWasH2 && block.trim().startsWith('副标题：')) {
        html += `<div class="md-subtitle">${esc(block.trim().slice(4).trim())}</div>`;
        lastWasH2 = false;
        continue;
      }
      lastWasH2 = false;

      const codeMatch = block.trim().match(/^CODE_BLOCK_(\d+)$/);
      if (codeMatch) {
        const { lang, code } = codeBlocks[parseInt(codeMatch[1])];
        if (lang === 'html') {
          const safe = sanitizeHtml(code);
          html += `<div class="md-diagram"><div class="md-diagram-inner">${safe}</div></div>`;
        } else if (lang === 'workflow') {
          const safe = sanitizeHtml(code);
          const ZOOM_SVG = `<svg viewBox="0 0 24 24"><path d="M15 3h6v6h-2V5h-4V3zM9 3H3v6h2V5h4V3zM15 21h4v-4h2v6h-6v-2zM3 21h6v-2H5v-4H3v6z"/></svg>`;
          html += `<div class="md-workflow" data-workflow-html="${esc(safe)}"><div class="md-workflow-zoom">${ZOOM_SVG}</div><div class="md-workflow-inner">${safe}</div></div>`;
        }
        continue;
      }

      const misMatch = block.trim().match(/^MIS_BLOCK_(\d+)$/);
      if (misMatch) {
        html += renderMisconceptions(misBlocks[parseInt(misMatch[1])]);
        continue;
      }

      const lines = block.split('\n');
      const first = lines[0] ?? '';

      if (first.startsWith('## ') || first.startsWith('# ')) {
        const hLen = first.startsWith('## ') ? 3 : 2;
        const title = first.slice(hLen).replace(/^\[|\]$/g,'').trim();
        html += `<h2 class="md-h2">${inline(title)}</h2>`;
        lastWasH2 = true;
        const rest = lines.slice(1).filter(l => l.trim());
        const subLine = rest.find(l => l.startsWith('副标题：'));
        if (subLine) {
          html += `<div class="md-subtitle">${esc(subLine.slice(4).trim())}</div>`;
          lastWasH2 = false;
          const otherLines = rest.filter(l => l !== subLine);
          if (otherLines.length) html += `<p class="md-p">${otherLines.map(inline).join('<br>')}</p>`;
        } else if (rest.length) {
          lastWasH2 = false;
          html += `<p class="md-p">${rest.map(inline).join('<br>')}</p>`;
        }

      } else if (first.startsWith('### ')) {
        const h3text = first.slice(4).trim();
        if (h3text === '可视化') { continue; } // heading suppressed — diagram renders inline
        html += `<h3 class="md-h3">${inline(h3text)}</h3>`;
        const rest = lines.slice(1).filter(l => l.trim());
        if (rest.length) {
          if (rest.every(l => /^[-*] /.test(l.trim()))) {
            const items = rest.map(l => `<li class="md-li">${inline(l.trim().slice(2))}</li>`).join('');
            html += `<ul class="md-ul">${items}</ul>`;
          } else {
            html += `<p class="md-p">${rest.map(inline).join('<br>')}</p>`;
          }
        }

      } else if (first.startsWith('> ')) {
        const inner = lines.map(l => l.startsWith('> ') ? l.slice(2) : l).map(inline).join('<br>');
        html += `<blockquote class="md-quote">${inner}</blockquote>`;

      } else if (lines.filter(l => l.trim()).every(l => /^[-*] /.test(l.trim()))) {
        const items = lines.filter(l => l.trim())
          .map(l => `<li class="md-li">${inline(l.trim().slice(2))}</li>`).join('');
        html += `<ul class="md-ul">${items}</ul>`;

      } else {
        const nonEmpty = lines.filter(l => l.trim());
        const SCENE_PREFIX = ['📍', '🔗', '💡', '🔵', '🟡', '🟠', '🔴'];
        const isScene = l => SCENE_PREFIX.some(e => l.trim().startsWith(e));
        const isProactive = l => l.trim().startsWith('💪');
        const isAnalogy = l => /^\*\*类比\d+\*\*/.test(l.trim());

        if (nonEmpty.length && nonEmpty.every(isAnalogy)) {
          // 类比N cards — merge of 生活类比 into 白话解释
          const cards = nonEmpty.map((l, i) => {
            const t = l.trim();
            const labelM = t.match(/^\*\*(类比\d+)\*\*/);
            const label = labelM ? labelM[1] : `类比${i + 1}`;
            const body = t.replace(/^\*\*类比\d+\*\*[：:|｜\s]+/, '');
            const arrowM = body.match(/\s*→\s*/);
            const arrowIdx = arrowM ? body.indexOf(arrowM[0]) : -1;
            if (arrowIdx >= 0) {
              const stripBrackets = s => s.replace(/^\[|\]$/g, '').trim();
              const scene = stripBrackets(body.slice(0, arrowIdx).trim());
              const match = stripBrackets(body.slice(arrowIdx + arrowM[0].length).trim());
              return `<div class="md-analogy">
                <div class="md-analogy-label">${esc(label)}</div>
                <div class="md-analogy-body"><span class="md-analogy-scene">${esc(scene)}</span><span class="md-analogy-arr">→</span><span class="md-analogy-match">${esc(match)}</span></div>
              </div>`;
            }
            return `<div class="md-analogy"><div class="md-analogy-label">${esc(label)}</div><div class="md-analogy-body">${inline(body)}</div></div>`;
          }).join('');
          html += `<div class="md-analogies">${cards}</div>`;

        } else if (nonEmpty.length && isProactive(nonEmpty[0])) {
          // 💪 主动利用 → violet highlight block
          html += `<div class="md-proactive">${nonEmpty.map(inline).join('<br>')}</div>`;
        } else if (nonEmpty.length >= 2 && nonEmpty.every(l => isScene(l))) {
          // 📍🔗💡 lines → scenario card group
          const rows = nonEmpty.map(l => {
            const t = l.trim();
            const spaceIdx = t.search(/\s/);
            const emoji = spaceIdx > 0 ? t.slice(0, spaceIdx) : t[0];
            const rest = spaceIdx > 0 ? t.slice(spaceIdx + 1) : '';
            return `<div class="md-scene-row"><span class="md-scene-emoji">${emoji}</span><span>${inline(rest)}</span></div>`;
          }).join('');
          html += `<div class="md-scene-group">${rows}</div>`;
        } else {
          const text = nonEmpty.map(inline).join('<br>');
          if (text) html += `<p class="md-p">${text}</p>`;
        }
      }
    }

    // ── Step 4: diagram skeleton when streaming ─────────────────
    const hasViz = raw.includes('### 可视化') || raw.includes('###可视化');
    const hasWorkflow = raw.includes('### 在你的工作流中') || raw.includes('```workflow');
    const hasCompleteDiagram = codeBlocks.some(b => b.lang === 'html' || b.lang === 'workflow');
    const isStreamingHtmlBlock = isStreamingCode && (blockLang === 'html' || blockLang === 'workflow');
    if ((hasViz || hasWorkflow || isStreamingHtmlBlock) && !hasCompleteDiagram) {
      html += `
        <div class="diagram-skeleton">
          <div class="skeleton-label">正在生成图表…</div>
          <div class="skeleton-body">
            <div class="skeleton-row" style="width:70%"></div>
            <div class="skeleton-row" style="width:55%"></div>
            <div class="skeleton-row skeleton-row-sm" style="width:85%"></div>
            <div class="skeleton-row skeleton-row-sm" style="width:60%"></div>
          </div>
        </div>`;
    }

    // ── Step 5: related concepts chips ──────────────────────────
    if (chips && chips.length) {
      html += renderChipsHtml(chips, graphHtml);
    }

    html += '</div>';
    return html;
  }

  // ─────────────────────────────────────────────────────────────
  // History
  // ─────────────────────────────────────────────────────────────
  function saveHistory(term) {
    chrome.storage.local.get(HISTORY_KEY, r => {
      const prev = r[HISTORY_KEY] || [];
      const next = [term, ...prev.filter(t => t !== term)].slice(0, MAX_HISTORY);
      chrome.storage.local.set({ [HISTORY_KEY]: next });
    });
  }

  function renderEmpty() {
    chrome.storage.local.get(HISTORY_KEY, r => {
      const hist = r[HISTORY_KEY] || [];
      if (!hist.length) {
        output.innerHTML = `
          <div class="empty">
            <div class="empty-orb">✨</div>
            <div class="empty-title">划词即解释</div>
            <div class="empty-desc">选中页面任意 AI 术语，或在上方输入框直接输入</div>
            <div class="empty-tips">
              <div class="empty-tip"><span class="tip-icon">🖱️</span><span class="tip-text">选中页面词汇 → 点「解释一下」气泡或右键菜单</span></div>
              <div class="empty-tip"><span class="tip-icon">⌨️</span><span class="tip-text">在搜索框输入任意 AI 词汇，按 Enter</span></div>
            </div>
          </div>`;
      } else {
        const items = hist.map(t => `
          <div class="history-item" data-term="${esc(t)}">
            <span>${esc(t)}</span>
            <span class="history-arrow">→</span>
          </div>`).join('');
        output.innerHTML = `
          <div class="empty">
            <div class="empty-orb">✨</div>
            <div class="empty-title">最近查询</div>
            <div class="history-wrap"><div class="history-label">点击重新解释</div>${items}</div>
          </div>`;
        output.querySelectorAll('.history-item').forEach(el =>
          el.addEventListener('click', () => {
            searchInput.value = el.dataset.term;
            explain(el.dataset.term);
          })
        );
      }
    });
  }

  // ─────────────────────────────────────────────────────────────
  // Stream
  // ─────────────────────────────────────────────────────────────
  function stopStream() {
    if (activePort) { try { activePort.disconnect(); } catch (_) {} activePort = null; }
    isStreaming = false;
    searchGo.disabled = false;
    scrollBtm.classList.remove('visible');
  }

  function explain(term, meaning = null, fromHistory = false) {
    if (!term.trim()) return;
    // Push current content to history when navigating to a new term
    if (!fromHistory && currentTerm && currentTerm !== term && lastAccumulated) {
      termHistory.push({ term: currentTerm, content: lastAccumulated });
    }
    stopStream();
    currentTerm = term;
    lastAccumulated = '';
    currentChips = [];
    updateBackBtn();
    isStreaming = true;
    searchGo.disabled = true;
    openDrawer();

    output.innerHTML = `
      <div class="stream-top">
        <div class="stream-badge"><div class="stream-dot"></div>正在解释「${esc(term)}」</div>
        <button class="stop-btn" id="aie-stop">${STOP} 停止</button>
      </div>
      <div id="aie-out"></div>`;

    shadow.getElementById('aie-stop')?.addEventListener('click', () => {
      stopStream();
      shadow.querySelector('.stream-top')?.remove();
      const out = shadow.getElementById('aie-out');
      out?.querySelector('.cursor')?.remove();
    });

    const streamOut = shadow.getElementById('aie-out');
    let accumulated = '';

    try {
      const port = chrome.runtime.connect({ name: 'aie-stream' });
      activePort = port;

      port.onMessage.addListener(msg => {
        if (msg.type === 'NO_KEY') {
          stopStream();
          output.innerHTML = `
            <div class="msg-nokey">
              <p>需要先配置 API Key 和模型 ID 才能使用</p>
              <button class="go-settings-btn" id="aie-go-set">去设置 →</button>
            </div>`;
          shadow.getElementById('aie-go-set')?.addEventListener('click', () => {
            if (!settingsOpen) toggleSettings();
          });
          return;
        }
        if (msg.type === 'DELTA') {
          accumulated += msg.text;
          lastAccumulated = accumulated;
          if (streamOut) {
            const nearBottom = output.scrollHeight - output.scrollTop - output.clientHeight < 80;
            streamOut.innerHTML = renderMd(accumulated) + '<span class="cursor"></span>';
            if (nearBottom) output.scrollTop = output.scrollHeight;
            updateScrollBtn();
          }
          return;
        }
        if (msg.type === 'DONE') {
          lastAccumulated = accumulated;
          if (streamOut) streamOut.innerHTML = renderMd(accumulated);
          stopStream();
          shadow.querySelector('.stream-top')?.remove();
          saveHistory(term);
          // Copy button
          const btn = document.createElement('button');
          btn.className = 'copy-btn';
          btn.innerHTML = `${COPY} 复制全文`;
          btn.addEventListener('click', () => {
            navigator.clipboard.writeText(accumulated).then(() => {
              btn.innerHTML = `${CHECK} 已复制`;
              btn.classList.add('copied');
              setTimeout(() => { btn.innerHTML = `${COPY} 复制全文`; btn.classList.remove('copied'); }, 2000);
            });
          });
          output.appendChild(btn);
          return;
        }
        if (msg.type === 'ERROR') {
          output.innerHTML = `<div class="msg-error">❌ ${esc(msg.message)}<br><br>请检查 API Key 和模型 ID 是否正确。</div>`;
          stopStream();
        }
      });

      port.onDisconnect.addListener(() => { if (isStreaming) stopStream(); });
      port.postMessage({ type: 'EXPLAIN', term, meaning });

    } catch (err) {
      const isInvalidated = err.message?.includes('context invalidated');
      output.innerHTML = isInvalidated
        ? `<div class="msg-nokey"><p>插件已更新，请刷新页面后继续使用。</p><button class="go-settings-btn" onclick="location.reload()">刷新页面 →</button></div>`
        : `<div class="msg-error">❌ ${esc(err.message)}</div>`;
      stopStream();
    }
  }

  // ─────────────────────────────────────────────────────────────
  // Text Selection
  // ─────────────────────────────────────────────────────────────
  let hideTimer = null;

  function showBubble(text, rect) {
    pendingSel = text;
    const left = Math.max(8, Math.min(rect.left + rect.width / 2 - 60, window.innerWidth - 150));
    const top  = Math.max(8, rect.top - 46);
    selBubble.style.cssText = `left:${left}px;top:${top}px;`;
    selBubble.classList.add('show');
  }
  function hideBubble() { selBubble.classList.remove('show'); }

  document.addEventListener('mouseup', e => {
    if (e.composedPath().some(el => el === host)) return;
    clearTimeout(hideTimer);
    setTimeout(() => {
      const sel = window.getSelection();
      const text = (sel?.toString() ?? '').trim();
      if (text.length >= 1 && text.length <= 80) {
        try { showBubble(text, sel.getRangeAt(0).getBoundingClientRect()); }
        catch (_) {}
      } else { hideBubble(); }
    }, 30);
  });

  document.addEventListener('mousedown', e => {
    if (e.composedPath().some(el => el === host)) return;
    hideTimer = setTimeout(hideBubble, 120);
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isOpen) closeDrawer();
  });

  selBtn.addEventListener('mousedown', e => e.stopPropagation());
  selBtn.addEventListener('click', () => {
    if (!pendingSel) return;
    const term = pendingSel;
    hideBubble();
    searchInput.value = term;
    explain(term);
  });

  // ─────────────────────────────────────────────────────────────
  // Output delegation — meanings, chips, graph button
  // ─────────────────────────────────────────────────────────────
  output.addEventListener('click', e => {
    // Meaning switch
    const meaningItem = e.target.closest('.meaning-item');
    if (meaningItem && !meaningItem.classList.contains('current') && !isStreaming) {
      const meaning = meaningItem.dataset.meaning;
      if (meaning && currentTerm) { searchInput.value = currentTerm; explain(currentTerm, meaning); }
      return;
    }
    // Related concept chip click → navigate (push history)
    const chip = e.target.closest('.related-chip');
    if (chip && !isStreaming) {
      const term = chip.dataset.term;
      if (term) { searchInput.value = term; explain(term); }
      return;
    }
    // Graph button
    if (e.target.closest('#aie-graph-btn') && currentChips.length > 1) {
      showGraphModal(currentTerm, currentChips);
      return;
    }
    // Workflow click → show full HTML in modal
    const wf = e.target.closest('.md-workflow');
    if (wf && !isStreaming) {
      const html = wf.dataset.workflowHtml;
      if (html) showWorkflowModal(html);
    }
  });

  // Back button
  backBtn.addEventListener('click', () => { if (!isStreaming) goBack(); });

  // Graph modal close
  graphClose.addEventListener('click', hideGraphModal);
  graphOverlay.addEventListener('click', e => { if (e.target === graphOverlay) hideGraphModal(); });

  // ─────────────────────────────────────────────────────────────
  // Events
  // ─────────────────────────────────────────────────────────────
  chrome.runtime.onMessage.addListener(msg => {
    if (msg.type === 'AIE_EXPLAIN' && msg.term) {
      searchInput.value = msg.term;
      explain(msg.term);
    }
  });

  fab.addEventListener('click', openDrawer);
  closeBtn.addEventListener('click', closeDrawer);
  gearBtn.addEventListener('click', toggleSettings);

  saveBtn.addEventListener('click', () => {
    const key = keyInput.value.trim();
    const mid = modelInput.value.trim();
    if (!key || !mid) return;
    chrome.storage.local.set({ [STORAGE_KEY]: key, 'aie_model_id': mid }, () => {
      saveBtn.textContent = '✓ 已保存';
      setTimeout(() => { saveBtn.textContent = '保存'; }, 2000);
      if (settingsOpen) toggleSettings();
    });
  });

  keyInput.addEventListener('keydown',    e => { if (e.key === 'Enter') modelInput.focus(); });
  modelInput.addEventListener('keydown',  e => { if (e.key === 'Enter') saveBtn.click(); });

  searchInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') { const t = searchInput.value.trim(); if (t && !isStreaming) explain(t); }
  });
  searchGo.addEventListener('click', () => {
    const t = searchInput.value.trim(); if (t && !isStreaming) explain(t);
  });

  // ── Init ──────────────────────────────────────────────────────
  renderEmpty();

})();
