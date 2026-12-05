#!/bin/sh
# Shared status line for Claude Code and Antigravity CLI (agy). Each part is omitted when its input is
# absent; the 7-day limit and prompt cache appear only when they call for action.
exec jq -rj --arg home "$HOME" '
  def color($p): if $p >= 75 then "\u001b[31m\(.)\u001b[0m" elif $p >= 50 then "\u001b[33m\(.)\u001b[0m" else . end;
  def limit($name; $fmt; $min):
    .used_percentage as $p | select($p >= $min)
    | "\($name) \($p | round)%" + (.resets_at | if . then " ↻" + strflocaltime($fmt) else "" end) | color($p);

  [ (.workspace.current_dir // .cwd // empty | if . == $home then "~" else split("/")[-1] end),
    ([.model.display_name, .effort.level] | map(strings) | join(" ") | select(. != "")),
    # used_percentage is relative to the auto-compact window but context_window_size is the model
    # maximum, so tokens come from current_usage, not from their product.
    (.context_window | .used_percentage as $p | select($p)
      | "ctx \($p | round)%"
        + (.current_usage // {} | [.input_tokens, .cache_creation_input_tokens, .cache_read_input_tokens] | add
           | if . then " \(. / 1000 | round)k" else "" end)
      | color($p)),
    (.rate_limits.seven_day // empty | limit("7d"; "%a %H:%M"; 60)),
    (.rate_limits.five_hour // empty | limit("5h"; "%H:%M"; 0)),
    (.prompt_cache // empty
      | if .warm == false then "cache cold"
        elif .expires_at and .expires_at - now < 300 then "cache \((.expires_at - now) / 60 | ceil)m"
        else empty end)
  ] | join(" | ")
'
