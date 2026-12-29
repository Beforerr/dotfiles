import { run } from "uebersicht";

const LIVE_SECS = 300;

// Widgets set position: className = `top: ..; right: ..; ${style}`.
export const style = `
  width: 460px;
  font: 12px Menlo, monospace; color: #eee;
  background: rgba(20,20,24,.86); border-radius: 10px; padding: 10px 12px;
  .repo { margin: 6px 0 2px; cursor: pointer; }
  .refresh { cursor: pointer; }
  .live .name { color: #ffa94d; }
  .name { font-weight: bold; }
  .meta, .files { color: #999; font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .files { color: #bbb; padding-left: 10px; }
  .behind { color: #999; font-size: 11px; margin-top: 8px; }
  .behind > span { margin-left: 8px; cursor: pointer; white-space: nowrap; }
  .meta span { margin-left: 8px; }
  .warn { color: #ffd43b; } .bad { color: #ff6b6b; } .good { color: #69db7c; }
`;

const openCode = (p) => `open -a "Visual Studio Code" "${p}"`;
const openOrca = (p) => `$HOME/.local/bin/orca-focus "${p}"`;

const CI = { success: ["✓", "good"], failure: ["✗", "bad"], pending: ["…", "warn"] };
const link = (url) => (e) => { e.stopPropagation(); url && run(`open "${url}"`); };
const [ciMark, ciClass] = [(r) => (CI[r.ci] || [""])[0], (r) => (CI[r.ci] || [])[1]];
const refreshCmd = (id) => `osascript -e 'tell application id "tracesOf.Uebersicht" to refresh widget id "${id}"'`;
// Übersicht's shell lacks the brew/cargo PATH; failures open the log.
const merge = (r, id) => (e) => {
  e.stopPropagation();
  run(`osascript -e 'display dialog "Merge ${r.repo} #${r.pr}?"' >/dev/null || exit 0
    export PATH=$HOME/.cargo/bin:/opt/homebrew/bin:$PATH
    cd "${r.path}" && $HOME/.local/bin/pr-merge ${r.pr} > "${r.log}" 2>&1 \
      && osascript -e 'display notification "${r.repo} #${r.pr} merged"' || open -t "${r.log}"
    ${refreshCmd(id)}`);
};

// Only offered for clean repos (nothing ahead of trunk), so `jj new` drops no work.
// Re-verify right before advancing in case an agent started editing since the last scan.
const advance = (r, id) => (e) => {
  e.stopPropagation();
  run(`export PATH=$HOME/.cargo/bin:/opt/homebrew/bin:$PATH GIT_OPTIONAL_LOCKS=0
    {
      if [ -e "${r.path}/.git" ]; then
        dirty=$(git -C "${r.path}" status --porcelain) || exit 1
      else
        dirty=$(jj -R "${r.path}" --ignore-working-copy diff -r @ --summary) || exit 1
      fi
      ahead=$(jj -R "${r.path}" --ignore-working-copy log -r 'trunk()..@ & ~empty()' --no-graph -T 'commit_id') || exit 1
      if [ -n "$dirty" ] || [ -n "$ahead" ]; then
        echo "Refused advance: ${r.repo} is no longer clean"
        exit 1
      fi
      jj -R "${r.path}" new 'trunk()'
    } > "${r.log}" 2>&1 || open -t "${r.log}"
    ${refreshCmd(id)}`);
};

const badges = (r, id) => [
  r.ahead > 0 && <span key="a" title="commits off main">↑{r.ahead}</span>,
  r.behind > 0 && <span key="b" className="warn" title="main commits not in @">↓{r.behind}</span>,
  r.conflict > 0 && <span key="c" className="bad">conflict</span>,
  r.divergent > 0 && <span key="d" className="bad">divergent</span>,
  r.working > 0 && <span key="w" className="good" title="agents working">⚙{r.working}</span>,
  r.waiting > 0 && <span key="q" className="bad" title="agents waiting on you">✋{r.waiting}</span>,
  r.pr
    ? <span key="pr" className={ciClass(r)} onClick={link(r.ci && r.ci !== "success" ? r.ciurl : r.prurl)}>
        #{r.pr}{r.prstate !== "open" && ` ${r.prstate}`} {ciMark(r)}</span>
    : r.ci && <span key="ci" className={ciClass(r)} onClick={link(r.ciurl)}>CI {ciMark(r)}</span>,
  r.pr && r.prstate === "open" && r.ci === "success" &&
    <span key="m" className="good" title="merge PR (pr-merge)" onClick={merge(r, id)}>⇲ merge</span>,
];

const ago = (s) =>
  s < 60 ? `${Math.round(s)}s ago` : s < 3600 ? `${Math.floor(s / 60)}m ago`
  : s < 86400 ? `${Math.floor(s / 3600)}h ago` : `${Math.floor(s / 86400)}d ago`;

// id: Übersicht widget id (file path with "/" and "." as "-"), for refresh after merge.
export const widget = (root, id) => ({
  command: `$HOME/.local/bin/repo-status --json "${root}" 2>&1`,
  refreshFrequency: 60000,
  render: ({ output, error }) => render(output, error, root.split("/").pop(), id),
});

const render = (output, error, name, id) => {
  if (error) return <div>repo-status: {String(error)}</div>;
  const lines = output.trim().split("\n");
  let all;
  try { all = JSON.parse(lines.pop()); } catch { return <div>{output}</div>; }
  const repos = all.filter((r) => !r.clean), behind = all.filter((r) => r.clean);
  const open = (r) => (e) => run((e.altKey ? openOrca : openCode)(r.path));
  const now = Date.now() / 1000;
  return (
    <div>
      <div className="meta">
        {name}: {repos.length} with work · {new Date().toLocaleTimeString()} · click VS Code, ⌥-click Orca
        <span className="refresh" title="Refresh local status now" onClick={() => run(refreshCmd(id))}>↻</span>
      </div>
      {lines.map((l, i) => <div key={i} className="meta bad" title={l}>{l}</div>)}
      {repos.map((r) => (
        <div key={r.repo} className={now - r.t < LIVE_SECS ? "live" : ""}
             onClick={open(r)}>
          <div className="repo"><span className="name">{r.repo}</span> ({r.files.length}) {r.desc}</div>
          <div className="meta">{ago(now - r.t)}{badges(r, id)}</div>
          {r.files.slice(0, 5).map((f) => <div className="files" key={f}>{f}</div>)}
          {r.files.length > 5 && <div className="files">… +{r.files.length - 5}</div>}
        </div>
      ))}
      {behind.length > 0 && <div className="behind" title="clean, @ behind main">behind:
        {behind.map((r) => <span key={r.repo} onClick={open(r)}>{r.repo}<span className="warn" title="jj new trunk()" onClick={advance(r, id)}>↓{r.behind}</span></span>)}</div>}
    </div>
  );
};
