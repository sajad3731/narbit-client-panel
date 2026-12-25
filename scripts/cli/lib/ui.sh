# shellcheck shell=bash
# Colors, banner, animations, spinner and step output.
# Everything is built with printf -v to avoid subshells in hot paths.

COLOR_MODE=none # none | 256 | true
ANIM=1

ui_init() {
  if [ -n "${FORCE_COLOR:-}" ] && [ "${FORCE_COLOR}" != 0 ]; then
    COLOR_MODE=256
  elif [ -n "${NO_COLOR:-}" ] || [ ! -t 1 ] || [ "${TERM:-dumb}" = dumb ]; then
    COLOR_MODE=none
  else
    COLOR_MODE=256
  fi
  if [ "$COLOR_MODE" != none ]; then
    case "${COLORTERM:-}" in truecolor | 24bit) COLOR_MODE=true ;; esac
    case "${TERM_PROGRAM:-}" in iTerm.app | vscode | WezTerm | ghostty) COLOR_MODE=true ;; esac
  fi
  if [ -n "${NARBIT_NO_ANIM:-}" ] || [ ! -t 1 ]; then ANIM=0; fi

  if [ "$COLOR_MODE" = none ]; then
    RST="" BOLD="" DIM="" ITAL="" UL="" INV=""
  else
    RST=$'\033[0m' BOLD=$'\033[1m' DIM=$'\033[2m' ITAL=$'\033[3m' UL=$'\033[4m' INV=$'\033[7m'
  fi

  fg_rgb C_ACC 255 92 0       # brand orange #FF5C00
  fg_rgb C_ACC2 255 176 32    # amber
  fg_rgb C_OK 52 211 153      # green
  fg_rgb C_WARN 251 191 36    # yellow
  fg_rgb C_ERR 248 113 113    # red
  fg_rgb C_INFO 96 165 250    # blue
  fg_rgb C_VIO 167 139 250    # violet
  fg_rgb C_MUTED 140 140 150  # gray
  fg_rgb C_WHITE 255 255 255
  bg_rgb B_ACC 255 92 0
  bg_rgb B_SEL 58 36 22       # dark orange tint for the selected row
  bg_rgb B_PILL 45 45 52
  bg_rgb B_OK 22 78 60
  bg_rgb B_WARN 92 70 10
  bg_rgb B_ERR 100 30 30

  ui_build_gradient
}

# fg_rgb <var> r g b — store an escape for a foreground color in <var>.
fg_rgb() {
  case "$COLOR_MODE" in
    true) printf -v "$1" '\033[38;2;%d;%d;%dm' "$2" "$3" "$4" ;;
    256) printf -v "$1" '\033[38;5;%dm' $((16 + 36 * (($2 * 5 + 127) / 255) + 6 * (($3 * 5 + 127) / 255) + (($4 * 5 + 127) / 255))) ;;
    *) printf -v "$1" '%s' "" ;;
  esac
}

bg_rgb() {
  case "$COLOR_MODE" in
    true) printf -v "$1" '\033[48;2;%d;%d;%dm' "$2" "$3" "$4" ;;
    256) printf -v "$1" '\033[48;5;%dm' $((16 + 36 * (($2 * 5 + 127) / 255) + 6 * (($3 * 5 + 127) / 255) + (($4 * 5 + 127) / 255))) ;;
    *) printf -v "$1" '%s' "" ;;
  esac
}

# ── Banner ───────────────────────────────────────────────────────────────────
# "ANSI Shadow" letters, one array per letter so each can be colored
# without slicing multibyte strings.
L_N=("███╗   ██╗" "████╗  ██║" "██╔██╗ ██║" "██║╚██╗██║" "██║ ╚████║" "╚═╝  ╚═══╝")
L_A=(" █████╗ " "██╔══██╗" "███████║" "██╔══██║" "██║  ██║" "╚═╝  ╚═╝")
L_R=("██████╗ " "██╔══██╗" "██████╔╝" "██╔══██╗" "██║  ██║" "╚═╝  ╚═╝")
L_B=("██████╗ " "██╔══██╗" "██████╔╝" "██╔══██╗" "██████╔╝" "╚═════╝ ")
L_I=("██╗" "██║" "██║" "██║" "██║" "╚═╝")
L_T=("████████╗" "╚══██╔══╝" "   ██║   " "   ██║   " "   ██║   " "   ╚═╝   ")
BANNER_W=46
BANNER_H=6

# GRAD_<letter>_<row> holds the color for each cell, computed once.
ui_build_gradient() {
  local li row r g b
  # Horizontal: orange → amber; vertical: slightly darker toward the bottom.
  for li in 0 1 2 3 4 5; do
    for row in 0 1 2 3 4 5; do
      r=255
      g=$((80 + li * 24 - row * 6))
      b=$((0 + li * 6))
      [ $row -eq 5 ] && { r=150; g=$((60 + li * 10)); b=40; }
      fg_rgb "GRAD_${li}_${row}" $r $g $b
    done
  done
  RULE_COLORS=()
  local i
  for ((i = 0; i < BANNER_W; i++)); do
    fg_rgb "RULE_C" 255 $((92 + i * 2)) $((i))
    RULE_COLORS[i]="$RULE_C"
  done
}

# banner_row <row> [highlight_letter_index] — prints one row (no newline).
banner_row() {
  local row=$1 hl=${2:--1} out="" li part color
  for li in 0 1 2 3 4 5; do
    case $li in
      0) part="${L_N[row]}" ;;
      1) part="${L_A[row]}" ;;
      2) part="${L_R[row]}" ;;
      3) part="${L_B[row]}" ;;
      4) part="${L_I[row]}" ;;
      5) part="${L_T[row]}" ;;
    esac
    if [ "$li" = "$hl" ]; then
      color="$C_WHITE"
    else
      eval "color=\$GRAD_${li}_${row}"
    fi
    out="$out$color$part"
  done
  printf '%s%s%s' "$BOLD" "$out" "$RST"
}

# Small one-line logo for compact layouts and sub-screens.
ui_logo_small() {
  local letters="N A R B I T" out="" i=0 c color
  for c in $letters; do
    eval "color=\$GRAD_${i}_1"
    out="$out$color$c "
    i=$((i + 1))
  done
  printf '%s%s◆%s %s%s' "$BOLD" "$C_ACC" "$RST" "$BOLD$out" "$RST"
}

# gradient horizontal rule of length n (default banner width)
ui_rule() {
  local n=${1:-$BANNER_W} i out=""
  for ((i = 0; i < n; i++)); do
    out="$out${RULE_COLORS[i % BANNER_W]}━"
  done
  printf '%s%s' "$out" "$RST"
}

ui_sleep() { [ "$ANIM" = 1 ] && sleep "$1"; }

# ── Inline output (normal screen) ────────────────────────────────────────────
SPIN_FRAMES=("⠋" "⠙" "⠹" "⠸" "⠼" "⠴" "⠦" "⠧" "⠇" "⠏")

say() { printf '%s\n' "$*"; }
info() { printf '  %sℹ%s %s\n' "$C_INFO" "$RST" "$*"; }
ok() { printf '  %s✔%s %s\n' "$C_OK" "$RST" "$*"; }
warn() { printf '  %s⚠%s %s\n' "$C_WARN" "$RST" "$*"; }
err() { printf '  %s✖%s %s\n' "$C_ERR" "$RST" "$*" >&2; }
hint() { printf '    %s%s%s\n' "$DIM" "$*" "$RST"; }

fmt_duration() {
  local s=$1
  if [ "$s" -ge 60 ]; then printf '%dm %02ds' $((s / 60)) $((s % 60)); else printf '%ds' "$s"; fi
}

# Shell-quote a command for display.
fmt_cmd() {
  local out="" a
  for a in "$@"; do
    case "$a" in
      *[!A-Za-z0-9_./:=@%+,-]* | "") out="$out '${a//\'/\'\\\'\'}'" ;;
      *) out="$out $a" ;;
    esac
  done
  printf '%s' "${out# }"
}

# Clack-style step header:
#   ┌  Title
#   │  $ cmd
#   │  env K=V
#   └  hint
ui_step_header() {
  local title="$1"
  shift
  printf '\n  %s┌%s  %s%s%s\n' "$C_ACC" "$RST" "$BOLD" "$title" "$RST"
  if [ -n "${RUN_CWD:-}" ]; then
    printf '  %s│%s  %scwd%s %s\n' "$C_ACC" "$RST" "$DIM" "$RST" "$RUN_CWD"
  fi
  if [ "${#RUN_ENV[@]}" -gt 0 ]; then
    local e
    for e in "${RUN_ENV[@]}"; do
      printf '  %s│%s  %senv%s %s%s%s\n' "$C_ACC" "$RST" "$DIM" "$RST" "$C_VIO" "$e" "$RST"
    done
  fi
  printf '  %s│%s  %s$%s %s%s%s\n' "$C_ACC" "$RST" "$DIM" "$RST" "$C_ACC2" "$(fmt_cmd "$@")" "$RST"
  printf '  %s└%s  %sCtrl+C to stop%s\n\n' "$C_ACC" "$RST" "$DIM" "$RST"
}

ui_step_result() {
  local st=$1 secs=$2
  printf '\n'
  if [ "$st" = 0 ]; then
    printf '  %s%s ✔ done %s %sin %s%s\n' "$B_OK" "$BOLD$C_WHITE" "$RST" "$DIM" "$(fmt_duration "$secs")" "$RST"
  elif [ "$st" = 130 ] || [ "$st" = 143 ]; then
    printf '  %s%s ■ stopped %s %safter %s%s\n' "$B_WARN" "$BOLD$C_WHITE" "$RST" "$DIM" "$(fmt_duration "$secs")" "$RST"
  else
    printf '  %s%s ✖ failed %s %sexit %s after %s%s\n' "$B_ERR" "$BOLD$C_WHITE" "$RST" "$DIM" "$st" "$(fmt_duration "$secs")" "$RST"
  fi
}

SPIN_PID=""
# spin <label> <logfile> <cmd...> — run quietly with a spinner; log to file.
spin() {
  local label="$1" log="$2" start=$SECONDS i=0 st
  shift 2
  mkdir -p "$(dirname "$log")"
  (
    [ -n "${RUN_CWD:-}" ] && cd "$ROOT/$RUN_CWD"
    exec env ${RUN_ENV[@]+"${RUN_ENV[@]}"} "$@"
  ) >"$log" 2>&1 &
  SPIN_PID=$!
  trap 'kill $SPIN_PID 2>/dev/null; SPIN_ABORT=1' INT
  if [ -t 1 ]; then
    printf '\033[?25l'
    while kill -0 "$SPIN_PID" 2>/dev/null; do
      printf '\r  %s%s%s %s %s%s%s\033[K' "$C_ACC" "${SPIN_FRAMES[i % 10]}" "$RST" "$label" "$DIM" "$(fmt_duration $((SECONDS - start)))" "$RST"
      i=$((i + 1))
      sleep 0.08
    done
    printf '\r\033[K\033[?25h'
  fi
  wait "$SPIN_PID"
  st=$?
  SPIN_PID=""
  trap on_int INT
  local took
  took="$(fmt_duration $((SECONDS - start)))"
  if [ "$st" = 0 ]; then
    printf '  %s✔%s %s %s%s%s\n' "$C_OK" "$RST" "$label" "$DIM" "$took" "$RST"
  else
    printf '  %s✖%s %s %s%s · exit %s%s\n' "$C_ERR" "$RST" "$label" "$DIM" "$took" "$st" "$RST"
  fi
  return $st
}

# Show the tail of a log after a failed spin step.
ui_log_tail() {
  local log="$1" n=${2:-30}
  printf '    %s┄┄ last %s lines of %s ┄┄%s\n' "$DIM" "$n" "${log#"$ROOT"/}" "$RST"
  tail -n "$n" "$log" | sed 's/^/    │ /'
  printf '\n'
}

# Wait for any key on the normal screen. Returns 1 if the key was q.
ui_pause() {
  local k
  printf '\n  %s↵ any key: back to menu  ·  q: quit%s ' "$DIM" "$RST"
  IFS= read -rsn1 k
  printf '\n'
  [ "$k" = q ] && return 1
  return 0
}
