# shellcheck shell=bash
# Terminal control: alternate screen, raw keyboard input, size tracking.
# Bash 3.2 compatible (macOS default) — no associative arrays, integer read -t.

TERM_ACTIVE=0
TERM_SAVED_STTY=""
TERM_COLS=80
TERM_ROWS=24

term_size() {
  local size
  size="$(stty size 2>/dev/null)"
  if [ -n "$size" ]; then
    TERM_ROWS="${size% *}"
    TERM_COLS="${size#* }"
  else
    TERM_ROWS="$(tput lines 2>/dev/null || echo 24)"
    TERM_COLS="$(tput cols 2>/dev/null || echo 80)"
  fi
}

# Switch to the alternate screen with echo off and the cursor hidden.
term_enter() {
  [ "$TERM_ACTIVE" = 1 ] && return 0
  TERM_SAVED_STTY="$(stty -g 2>/dev/null)"
  printf '\033[?1049h\033[?25l\033[?7l\033[H\033[2J'
  stty -echo -icanon min 1 time 0 2>/dev/null
  TERM_ACTIVE=1
}

# Back to the normal screen with the original tty settings.
term_leave() {
  [ "$TERM_ACTIVE" = 1 ] || return 0
  [ -n "$TERM_SAVED_STTY" ] && stty "$TERM_SAVED_STTY" 2>/dev/null
  printf '\033[?7h\033[?25h\033[?1049l'
  TERM_ACTIVE=0
}

# read_key [timeout_seconds] — sets KEY to UP DOWN LEFT RIGHT HOME END
# ENTER TAB BTAB ESC BACKSPACE TIMEOUT EOF, or the literal character.
read_key() {
  local c rest t st
  KEY=""
  if [ -n "${1:-}" ]; then
    IFS= read -rsn1 -t "$1" c
  else
    IFS= read -rsn1 c
  fi
  st=$?
  if [ $st -ne 0 ]; then
    # bash 4+ returns >128 on timeout; bash 3.2 returns 1 like EOF, so ask the tty.
    if [ -n "${1:-}" ] && { [ $st -gt 128 ] || [ -t 0 ]; }; then KEY=TIMEOUT; else KEY=EOF; fi
    return 0
  fi

  case "$c" in
    $'\033')
      if ! IFS= read -rsn1 -t 1 rest; then KEY=ESC; return 0; fi
      if [ "$rest" = "[" ] || [ "$rest" = "O" ]; then
        IFS= read -rsn1 -t 1 c
        case "$c" in
          A) KEY=UP ;;
          B) KEY=DOWN ;;
          C) KEY=RIGHT ;;
          D) KEY=LEFT ;;
          H) KEY=HOME ;;
          F) KEY=END ;;
          Z) KEY=BTAB ;;
          [0-9])
            # Extended sequences such as ESC[5~ or ESC[1;5A — drain and map.
            t="$c"
            while IFS= read -rsn1 -t 1 c; do
              t="$t$c"
              case "$c" in [~A-Za-z]) break ;; esac
            done
            case "$t" in
              5~) KEY=PGUP ;;
              6~) KEY=PGDN ;;
              1~ | 7~) KEY=HOME ;;
              4~ | 8~) KEY=END ;;
              *A) KEY=UP ;;
              *B) KEY=DOWN ;;
              *C) KEY=RIGHT ;;
              *D) KEY=LEFT ;;
              *) KEY=UNKNOWN ;;
            esac
            ;;
          *) KEY=UNKNOWN ;;
        esac
      else
        KEY=ESC
      fi
      ;;
    "" | $'\n' | $'\r') KEY=ENTER ;;
    $'\t') KEY=TAB ;;
    $'\177' | $'\010') KEY=BACKSPACE ;;
    $'\004') KEY=EOF ;;
    *) KEY="$c" ;;
  esac
}

# Read a line with echo on (used for small prompts while in the menu).
term_read_line() {
  local __var="$1" __line
  [ "$TERM_ACTIVE" = 1 ] && stty echo icanon 2>/dev/null
  printf '\033[?25h'
  IFS= read -r __line
  [ "$TERM_ACTIVE" = 1 ] && {
    stty -echo -icanon min 1 time 0 2>/dev/null
    printf '\033[?25l'
  }
  eval "$__var=\$__line"
}
