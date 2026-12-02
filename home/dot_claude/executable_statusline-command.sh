#!/bin/sh
# Shared status line for Claude Code and Antigravity CLI (agy).
exec jq -rj --arg home "$HOME" --arg now "$(date +%H:%M:%S)" '
  def fmt_tok:
    if . >= 999500 then
      "\((. / 1000000 * 10 | round) / 10)M" | sub("\\.0M$"; "M")
    elif . >= 1000 then
      "\(. / 1000 | round)k"
    else
      "\(. | round)"
    end;

  (.workspace.current_dir // .cwd // null
    | if . == null then null
      elif . == $home then "~"
      elif startswith($home + "/") then "~" + .[$home | length:]
      else . end) as $cwd |
  (.model.display_name // null) as $model |
  (.context_window.used_percentage | if type == "number" then . else null end) as $pct |
  (.context_window.context_window_size | if type == "number" then . else null end) as $size |
  (if $pct != null then
    if $size != null and $size > 0 then
      "ctx: \($pct | round)% (\(($pct * $size / 100) | fmt_tok)/\($size | fmt_tok))"
    else
      "ctx: \($pct | round)%"
    end
  else null end) as $ctx |
  ([
    (.rate_limits.five_hour.used_percentage | if type == "number" then "5h:\(round)%" else empty end),
    (.rate_limits.seven_day.used_percentage | if type == "number" then "7d:\(round)%" else empty end)
  ] | if length > 0 then join(" ") else null end) as $rate |

  [$now, $cwd, $model, $ctx, $rate] | map(select(. != null and . != "")) | join(" | ")
'
