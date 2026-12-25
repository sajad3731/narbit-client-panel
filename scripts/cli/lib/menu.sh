# shellcheck shell=bash
# Action registry, full-screen menu, sub-menus (pick_one), prompts and help.

TABS=("Dev" "Quality" "Build" "Git" "Tools")
TAB_ICONS=("▶" "✓" "⬢" "⎇" "✱")

A_TAB=() A_ID=() A_LABEL=() A_HINT=() A_FN=() A_CMD=()

# reg <tab> <id> <label> <hint> <fn> [cmd-preview | @preview-fn args]
reg() {
  local n=${#A_ID[@]}
  A_TAB[n]="$1" A_ID[n]="$2" A_LABEL[n]="$3" A_HINT[n]="$4" A_FN[n]="$5" A_CMD[n]="${6:-}"
}

action_index() { # <id> → prints index
  local i
  for ((i = 0; i < ${#A_ID[@]}; i++)); do
    [ "${A_ID[i]}" = "$1" ] && { echo "$i"; return 0; }
  done
  return 1
}

# ── State ────────────────────────────────────────────────────────────────────
TAB=0 SEL=0 VIS=() FILTER_ON=0 FILTER_Q="" STATUS_MSG=""
INTRO_ROWS=6 INTRO_HL=-1 INTRO_RULE=$BANNER_W INTRO_BODY=1
INFO_BRANCH="" INFO_DIRTY=0 INFO_NODE="" INFO_PNPM="" INFO_NODE_OK=1

refresh_git_info() {
  INFO_BRANCH="$(git -C "$ROOT" rev-parse --abbrev-ref HEAD 2>/dev/null)"
  INFO_DIRTY="$(git -C "$ROOT" status --porcelain 2>/dev/null | wc -l | tr -d ' ')"
}

lower() { printf '%s' "$1" | tr '[:upper:]' '[:lower:]'; }

compute_visible() {
  VIS=()
  local i q
  if [ "$FILTER_ON" = 1 ] && [ -n "$FILTER_Q" ]; then
    q="$(lower "$FILTER_Q")"
    for ((i = 0; i < ${#A_ID[@]}; i++)); do
      case "$(lower "${A_ID[i]} ${A_LABEL[i]} ${A_HINT[i]} ${TABS[A_TAB[i]]}")" in
        *"$q"*) VIS[${#VIS[@]}]=$i ;;
      esac
    done
  elif [ "$FILTER_ON" = 1 ]; then
    for ((i = 0; i < ${#A_ID[@]}; i++)); do VIS[${#VIS[@]}]=$i; done
  else
    for ((i = 0; i < ${#A_ID[@]}; i++)); do
      [ "${A_TAB[i]}" = "$TAB" ] && VIS[${#VIS[@]}]=$i
    done
  fi
  [ "$SEL" -ge "${#VIS[@]}" ] && SEL=$((${#VIS[@]} - 1))
  [ "$SEL" -lt 0 ] && SEL=0
  return 0
}

# ── Rendering ────────────────────────────────────────────────────────────────
fl() { FRAME="$FRAME$1"$'\033[K\n'; }

frame_flush() { printf '%s\033[J' "$FRAME"; }

# Preview string for an action (static, or computed by "@fn args").
action_cmd() {
  local c="${A_CMD[$1]}"
  case "$c" in
    @*) eval "${c#@}" ;;
    *) printf '%s' "$c" ;;
  esac
}

branch_info() {
  local s=""
  [ -n "$INFO_BRANCH" ] && s="${C_MUTED}⎇${RST} ${BOLD}$INFO_BRANCH${RST}"
  if [ "${INFO_DIRTY:-0}" -gt 0 ]; then
    s="$s ${C_WARN}●$INFO_DIRTY changed${RST}"
  elif [ -n "$INFO_BRANCH" ]; then
    s="$s ${C_OK}✔ clean${RST}"
  fi
  printf '%s' "$s"
}

tool_info() {
  local s="" node_c="$C_OK"
  [ "$INFO_NODE_OK" = 1 ] || node_c="$C_WARN"
  [ -n "$INFO_NODE" ] && s="${DIM}node${RST} ${node_c}$INFO_NODE${RST}"
  [ -n "$INFO_PNPM" ] && s="$s  ${DIM}pnpm${RST} $INFO_PNPM"
  printf '%s' "$s"
}

info_line() { printf '%s  %s' "$(branch_info)" "$(tool_info)"; }

render_main() {
  term_size
  compute_visible
  FRAME=$'\033[H'
  local compact=0 side=0 r line
  if [ "$TERM_ROWS" -lt 32 ] || [ "$TERM_COLS" -lt 52 ]; then compact=1; fi
  [ "$TERM_COLS" -ge 92 ] && side=1

  fl ""
  if [ $compact = 1 ]; then
    fl "  $(ui_logo_small)  ${DIM}developer console${RST}"
    if [ $((${#INFO_BRANCH} + 48)) -lt "$TERM_COLS" ]; then fl "  $(info_line)"; else fl "  $(branch_info)"; fi
  else
    for r in 0 1 2 3 4 5; do
      if [ "$r" -lt "$INTRO_ROWS" ]; then line="  $(banner_row "$r" "$INTRO_HL")"; else line=""; fi
      if [ $side = 1 ] && [ "$INTRO_BODY" = 1 ]; then
        case $r in
          0) line="$line     ${BOLD}Developer console${RST}" ;;
          1) line="$line     $(branch_info)" ;;
          2) line="$line     $(tool_info)" ;;
          3) line="$line     ${DIM}panel :3001 · landing :3000 · storybook :6006${RST}" ;;
          4) line="$line     ${DIM}press ${RST}${C_ACC}?${RST}${DIM} for help${RST}" ;;
        esac
      fi
      fl "$line"
    done
    fl ""
    if [ "$INTRO_RULE" -gt 0 ]; then fl "  $(ui_rule "$INTRO_RULE")"; else fl ""; fi
    if [ $side = 0 ] && [ "$INTRO_BODY" = 1 ]; then
      if [ $((${#INFO_BRANCH} + 48)) -lt "$TERM_COLS" ]; then fl "  $(info_line)"; else fl "  $(branch_info)"; fi
    fi
  fi

  if [ "$INTRO_BODY" != 1 ]; then
    frame_flush
    return
  fi
  fl ""

  # Tabs or search box
  if [ "$FILTER_ON" = 1 ]; then
    fl "  ${C_ACC}/${RST} ${BOLD}$FILTER_Q${RST}${C_ACC}▏${RST}  ${DIM}${#VIS[@]} match(es) · esc to clear${RST}"
  else
    local t s=""
    for ((t = 0; t < ${#TABS[@]}; t++)); do
      if [ $t = "$TAB" ]; then
        s="$s${B_ACC}${BOLD}${C_WHITE} ${TAB_ICONS[t]} ${TABS[t]} ${RST} "
      else
        s="$s${C_MUTED} ${TAB_ICONS[t]} ${TABS[t]} ${RST} "
      fi
    done
    fl "  $s ${DIM}←→${RST}"
  fi
  fl ""

  # Items
  local k idx num label hint pad=28
  if [ ${#VIS[@]} = 0 ]; then
    fl "    ${DIM}nothing matches “${FILTER_Q}”${RST}"
  fi
  for ((k = 0; k < ${#VIS[@]}; k++)); do
    idx=${VIS[k]}
    if [ $k -lt 9 ]; then num=$((k + 1)); else num=" "; fi
    printf -v label "%-${pad}s" "${A_LABEL[idx]}"
    hint="${A_HINT[idx]}"
    [ "$FILTER_ON" = 1 ] && hint="${TABS[A_TAB[idx]]} · $hint"
    if [ $k = "$SEL" ]; then
      fl "  ${C_ACC}${BOLD}❯${RST} ${B_SEL}${BOLD}${C_ACC} $num ${C_WHITE} $label${RST} ${C_ACC2}$hint${RST}"
    else
      fl "    ${C_MUTED} $num ${RST} $label ${DIM}$hint${RST}"
    fi
  done
  [ $compact = 0 ] && for ((k = ${#VIS[@]}; k < 9; k++)); do fl ""; done

  # Command preview for the selection
  fl ""
  if [ ${#VIS[@]} -gt 0 ]; then
    local cmd
    cmd="$(action_cmd "${VIS[SEL]}")"
    [ ${#cmd} -gt $((TERM_COLS - 8)) ] && cmd="${cmd:0:$((TERM_COLS - 9))}…"
    [ -n "$cmd" ] && fl "  ${DIM}↳ \$${RST} ${C_ACC2}$cmd${RST}" || fl ""
  else
    fl ""
  fi

  # Mode pills, wrapped to the terminal width
  fl ""
  fl "  ${DIM}── modes ──────────────────────────────────────${RST}"
  modes_pills
  local p row="" w=0 max=$((TERM_COLS - 4))
  for ((p = 0; p < ${#PILL_S[@]}; p++)); do
    if [ $((w + PILL_W[p])) -gt $max ] && [ $w -gt 0 ]; then
      fl " $row"
      row="" w=0
    fi
    row="$row${PILL_S[p]} "
    w=$((w + PILL_W[p] + 1))
  done
  [ -n "$row" ] && fl " $row"
  fl ""
  if [ -n "$STATUS_MSG" ]; then
    fl "  ${C_ACC}◆${RST} $STATUS_MSG"
  else
    fl ""
  fi
  if [ "$FILTER_ON" = 1 ]; then
    fl "  ${DIM}type to search · ↑↓ move · ⏎ run · esc close${RST}"
  else
    fl "  ${DIM}↑↓ move · ←→ tab · ${RST}${C_ACC}1-9${RST}${DIM} run · ⏎ run · ${RST}${C_ACC}/${RST}${DIM} search · ${RST}${C_ACC}?${RST}${DIM} help · ${RST}${C_ACC}q${RST}${DIM} quit${RST}"
  fi
  frame_flush
}

# Startup animation: rows drop in, a highlight sweeps across the letters,
# then the rule draws itself before the menu appears.
intro() {
  [ "$ANIM" = 1 ] || return 0
  term_size
  [ "$TERM_ROWS" -lt 32 ] || [ "$TERM_COLS" -lt 52 ] && return 0
  local i
  INTRO_BODY=0 INTRO_RULE=0
  for i in 1 2 3 4 5 6; do
    INTRO_ROWS=$i
    render_main
    sleep 0.035
  done
  for i in 0 1 2 3 4 5; do
    INTRO_HL=$i
    render_main
    sleep 0.05
  done
  INTRO_HL=-1
  for ((i = 4; i <= BANNER_W; i += 6)); do
    INTRO_RULE=$i
    render_main
    sleep 0.012
  done
  INTRO_RULE=$BANNER_W INTRO_BODY=1
}

# Brief highlight sweep when returning to the menu or pressing r.
shimmer() {
  [ "$ANIM" = 1 ] || return 0
  local i
  for i in 0 1 2 3 4 5; do
    INTRO_HL=$i
    render_main
    sleep 0.03
  done
  INTRO_HL=-1
}

# ── Sub-screens ──────────────────────────────────────────────────────────────
sub_header() { # <title> [subtitle]
  FRAME=$'\033[H'
  fl ""
  fl "  $(ui_logo_small) ${C_MUTED}›${RST} ${BOLD}$1${RST}"
  fl "  $(ui_rule)"
  [ -n "${2:-}" ] && fl "  ${DIM}$2${RST}"
  fl ""
}

ACTION_ARGS=()
ARG_POS=0
NEXT=""
next_arg() { # sets NEXT to the next positional CLI argument of the running action
  NEXT=""
  [ "$ARG_POS" -lt "${#ACTION_ARGS[@]}" ] || return 1
  NEXT="${ACTION_ARGS[ARG_POS]}"
  ARG_POS=$((ARG_POS + 1))
}

# pick_one <title> <subtitle> "key|label|hint"… → PICK=key; 1 on cancel.
pick_one() {
  local title="$1" sub="$2"
  shift 2
  local opts=("$@") n=$# i key label hint sel=0

  # A CLI argument answers the question directly (./narbit e2e chromium).
  if next_arg || [ "$INTERACTIVE" != 1 ]; then
    for ((i = 0; i < n; i++)); do
      key="${opts[i]%%|*}"
      if [ -n "$NEXT" ] && [ "$key" = "$NEXT" ]; then PICK="$key"; return 0; fi
    done
    term_leave
    if [ -n "$NEXT" ]; then err "$title: unknown choice “${NEXT}”. Expected one of:"; else err "$title: expected one of:"; fi
    for ((i = 0; i < n; i++)); do
      key="${opts[i]%%|*}"
      label="${opts[i]#*|}"
      printf '      %s%-14s%s %s\n' "$C_ACC" "$key" "$RST" "${label%%|*}" >&2
    done
    return 1
  fi

  term_enter
  while :; do
    sub_header "$title" "$sub"
    for ((i = 0; i < n; i++)); do
      label="${opts[i]#*|}"
      hint="${label#*|}"
      label="${label%%|*}"
      [ "$hint" = "$label" ] && hint=""
      printf -v label '%-40s' "$label"
      if [ $i = $sel ]; then
        fl "  ${C_ACC}${BOLD}❯${RST} ${B_SEL}${BOLD}${C_ACC} $((i + 1)) ${C_WHITE} $label${RST} ${C_ACC2}$hint${RST}"
      else
        fl "    ${C_MUTED} $((i + 1)) ${RST} $label ${DIM}$hint${RST}"
      fi
    done
    fl ""
    fl "  ${DIM}↑↓ move · 1-$n pick · ⏎ select · esc back${RST}"
    frame_flush
    read_key 1
    case "$KEY" in
      UP | k) sel=$(((sel - 1 + n) % n)) ;;
      DOWN | j | TAB) sel=$(((sel + 1) % n)) ;;
      [1-9]) if [ "$KEY" -le "$n" ]; then sel=$((KEY - 1)); PICK="${opts[sel]%%|*}"; return 0; fi ;;
      ENTER | " " | RIGHT) PICK="${opts[sel]%%|*}"; return 0 ;;
      ESC | q | LEFT | BACKSPACE | EOF) return 1 ;;
    esac
  done
}

ASSUME_YES=0
# confirm <question> — default No.
confirm() {
  [ "$ASSUME_YES" = 1 ] && return 0
  if [ "$INTERACTIVE" != 1 ]; then
    err "$1 — pass --yes to confirm in non-interactive mode"
    return 1
  fi
  if [ "$TERM_ACTIVE" = 1 ]; then
    pick_one "Confirm" "$1" "no|No, cancel" "yes|Yes, continue" || return 1
    [ "$PICK" = yes ]
    return
  fi
  local k
  printf '\n  %s?%s %s %s(y/N)%s ' "$C_WARN" "$RST" "$1" "$DIM" "$RST"
  IFS= read -rsn1 k
  printf '%s\n' "$k"
  [ "$k" = y ] || [ "$k" = Y ]
}

# prompt_input <var> <question> [default]
prompt_input() {
  local __v="$1" q="$2" def="${3:-}" ans
  if next_arg; then
    eval "$__v=\$NEXT"
    return 0
  fi
  if [ "$INTERACTIVE" != 1 ]; then
    eval "$__v=\$def"
    return 0
  fi
  term_enter
  sub_header "$q" "${def:+default: $def — }enter to accept, empty for default"
  FRAME="$FRAME  ${C_ACC}›${RST} "
  printf '%s\033[J' "$FRAME"
  term_read_line ans
  [ -z "$ans" ] && ans="$def"
  eval "$__v=\$ans"
}

render_help() {
  term_enter
  sub_header "Help" "Narbit developer console — everything you can press"
  fl "  ${BOLD}Navigation${RST}"
  fl "    ${C_ACC}↑ ↓${RST} / ${C_ACC}j k${RST}      move           ${C_ACC}← →${RST} / ${C_ACC}tab${RST}   switch tab"
  fl "    ${C_ACC}1-9${RST}            run item       ${C_ACC}⏎${RST} / ${C_ACC}space${RST}    run selected"
  fl "    ${C_ACC}/${RST}              search all     ${C_ACC}r${RST}              refresh git info"
  fl "    ${C_ACC}q${RST} / ${C_ACC}ctrl+c${RST}     quit"
  fl ""
  fl "  ${BOLD}Modes${RST} ${DIM}(saved in .narbit/cli.conf, apply to dev servers)${RST}"
  fl "    ${C_ACC}h${RST}  HTTPS        next dev --experimental-https (mkcert cert)"
  fl "    ${C_ACC}a${RST}  auth         legacy ↔ cookie (BFF) → NARBIT_AUTH_MODE"
  fl "    ${C_ACC}c${RST}  CSP          off → report → enforce → NARBIT_CSP"
  fl "    ${C_ACC}t${RST}  API target   local → dev → beta → prod backend"
  fl "    ${C_ACC}n${RST}  LAN          bind 0.0.0.0, test from your phone"
  fl "    ${C_ACC}o${RST}  open         open the browser when the server is ready"
  fl "    ${C_ACC}p${RST}  port         override the app port"
  fl "    ${C_ACC}v${RST}  logs         turbo full / new-only output"
  fl "    ${C_ACC}x${RST}  reset        all modes back to defaults"
  fl ""
  fl "  ${BOLD}Release${RST} ${DIM}(Git tab)${RST}"
  fl "    tags are X.Y.Z-dev / -beta / -prod — pushing one deploys that stage via GitLab CI"
  fl ""
  fl "  ${BOLD}Scripting${RST}"
  fl "    ${C_ACC2}./narbit list${RST}                      all action ids"
  fl "    ${C_ACC2}./narbit dev:panel --https --bff${RST}   run directly with modes"
  fl "    ${C_ACC2}./narbit e2e chromium${RST}              sub-choices as arguments"
  fl "    ${C_ACC2}./narbit --help${RST}                    every flag"
  fl ""
  fl "  ${DIM}any key to go back${RST}"
  frame_flush
  read_key
}

# ── Main loop ────────────────────────────────────────────────────────────────
run_action() {
  local i=$1
  ACTION_ARGS=()
  ARG_POS=0
  STATUS_MSG=""
  RUN_ENV=()
  RUN_CWD=""
  RUN_TEE=""
  RUN_OK=""
  "${A_FN[i]}"
  if [ "$TERM_ACTIVE" = 0 ]; then
    ui_pause || exit 0
    refresh_git_info
    term_enter
    shimmer
  fi
}

menu_loop() {
  local last_size="" size
  term_enter
  intro
  while :; do
    render_main
    last_size="$TERM_ROWS $TERM_COLS"
    while :; do
      read_key 1
      [ "$KEY" != TIMEOUT ] && break
      term_size
      size="$TERM_ROWS $TERM_COLS"
      [ "$size" != "$last_size" ] && break
    done
    [ "$KEY" = TIMEOUT ] && continue
    STATUS_MSG=""
    local n=${#VIS[@]}

    if [ "$FILTER_ON" = 1 ]; then
      case "$KEY" in
        ESC) FILTER_ON=0 FILTER_Q="" SEL=0 ;;
        UP) [ $n -gt 0 ] && SEL=$(((SEL - 1 + n) % n)) ;;
        DOWN | TAB) [ $n -gt 0 ] && SEL=$(((SEL + 1) % n)) ;;
        ENTER) [ $n -gt 0 ] && run_action "${VIS[SEL]}" ;;
        BACKSPACE)
          if [ -z "$FILTER_Q" ]; then FILTER_ON=0; else FILTER_Q="${FILTER_Q%?}"; fi
          SEL=0
          ;;
        EOF) exit 0 ;;
        LEFT | RIGHT | HOME | END | PGUP | PGDN | BTAB | UNKNOWN) ;;
        *) FILTER_Q="$FILTER_Q$KEY" SEL=0 ;;
      esac
      continue
    fi

    case "$KEY" in
      UP | k) [ $n -gt 0 ] && SEL=$(((SEL - 1 + n) % n)) ;;
      DOWN | j) [ $n -gt 0 ] && SEL=$(((SEL + 1) % n)) ;;
      HOME | g) SEL=0 ;;
      END | G) SEL=$((n - 1)) ;;
      RIGHT | TAB | l | "]") TAB=$(((TAB + 1) % ${#TABS[@]})) SEL=0 ;;
      LEFT | BTAB | "[") TAB=$(((TAB - 1 + ${#TABS[@]}) % ${#TABS[@]})) SEL=0 ;;
      [1-9])
        if [ "$KEY" -le $n ]; then
          SEL=$((KEY - 1))
          render_main
          run_action "${VIS[SEL]}"
        fi
        ;;
      ENTER | " ") [ $n -gt 0 ] && run_action "${VIS[SEL]}" ;;
      /) FILTER_ON=1 FILTER_Q="" SEL=0 ;;
      "?") render_help ;;
      h) mode_toggle https; STATUS_MSG="$MODE_MSG" ;;
      a) mode_toggle auth; STATUS_MSG="$MODE_MSG" ;;
      c) mode_toggle csp; STATUS_MSG="$MODE_MSG" ;;
      t) mode_toggle api; STATUS_MSG="$MODE_MSG" ;;
      n) mode_toggle lan; STATUS_MSG="$MODE_MSG" ;;
      o) mode_toggle open; STATUS_MSG="$MODE_MSG" ;;
      v) mode_toggle verbose; STATUS_MSG="$MODE_MSG" ;;
      p)
        local port
        prompt_input port "Port override (panel 3001 · landing 3000)" ""
        case "$port" in
          "") MODE_PORT="" STATUS_MSG="Port: app default" ;;
          *[!0-9]*) STATUS_MSG="${C_ERR}“${port}” is not a port number${RST}" ;;
          *)
            if [ "$port" -ge 1 ] && [ "$port" -le 65535 ]; then
              MODE_PORT=$port STATUS_MSG="Port: $port for single-app dev and preview"
            else
              STATUS_MSG="${C_ERR}port must be 1-65535${RST}"
            fi
            ;;
        esac
        modes_save
        ;;
      x) modes_reset; STATUS_MSG="All modes reset to defaults" ;;
      r) refresh_git_info; shimmer; STATUS_MSG="Refreshed" ;;
      q | Q | EOF) exit 0 ;;
    esac
  done
}
