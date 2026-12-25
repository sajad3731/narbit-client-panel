#!/usr/bin/env bash
# Narbit developer console — an interactive launcher for every dev task.
#
#   ./narbit                      open the menu (also: pnpm narbit, pnpm start)
#   ./narbit list                 list action ids
#   ./narbit <id> [args] [flags]  run one action directly, e.g.
#                                 ./narbit dev:panel --https --bff
#                                 ./narbit e2e chromium
#   ./narbit --help
#
# Pure bash, no dependencies; works with macOS's bash 3.2.

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT" || exit 1
LOG_DIR="$ROOT/.narbit/logs"
INTERACTIVE=0
IN_MENU=0

# String widths are counted in characters only under a UTF-8 locale.
case "${LC_ALL:-${LC_CTYPE:-${LANG:-}}}" in
  *[Uu][Tt][Ff]-8* | *[Uu][Tt][Ff]8*) ;;
  *) [ "$(uname)" = Darwin ] && LC_CTYPE=en_US.UTF-8 || LC_CTYPE=C.UTF-8 ;;
esac

for arg in "$@"; do
  case "$arg" in
    --no-color) NO_COLOR=1 ;;
    --no-anim) NARBIT_NO_ANIM=1 ;;
  esac
done

LIB="$ROOT/scripts/cli/lib"
# shellcheck source=lib/term.sh
. "$LIB/term.sh"
# shellcheck source=lib/ui.sh
. "$LIB/ui.sh"
# shellcheck source=lib/modes.sh
. "$LIB/modes.sh"
# shellcheck source=lib/menu.sh
. "$LIB/menu.sh"
# shellcheck source=lib/actions.sh
. "$LIB/actions.sh"
# shellcheck source=lib/doctor.sh
. "$LIB/doctor.sh"
# shellcheck source=lib/git.sh
. "$LIB/git.sh"

ui_init
modes_load
register_actions

on_exit() {
  local st=$?
  stop_openers
  [ -n "$SPIN_PID" ] && kill "$SPIN_PID" 2>/dev/null
  term_leave
  if [ "$IN_MENU" = 1 ]; then
    printf '\n  %s %s·%s happy shipping %s◆%s\n\n' "$(ui_logo_small)" "$DIM" "$RST" "$C_ACC" "$RST"
  fi
  exit $st
}
on_int() { exit 130; }
trap on_exit EXIT
trap on_int INT
trap 'exit 143' TERM

usage() {
  local r
  printf '\n'
  for r in 0 1 2 3 4 5; do printf '  %s\n' "$(banner_row $r)"; done
  printf '  %s\n\n' "$(ui_rule)"
  cat <<EOF
  ${BOLD}Usage${RST}
    ./narbit                         interactive menu  ${DIM}(pnpm narbit · pnpm start)${RST}
    ./narbit list                    every action id
    ./narbit <id> [choices…] [flags] run one action directly

  ${BOLD}Examples${RST}
    ${C_ACC2}./narbit dev:panel --https --bff${RST}
    ${C_ACC2}./narbit dev:landing --lan --port=3005${RST}
    ${C_ACC2}./narbit gate${RST}                        format · lint · types · tests
    ${C_ACC2}./narbit e2e chromium${RST}
    ${C_ACC2}./narbit docker beta panel my-tag${RST}
    ${C_ACC2}./narbit kill-port 3001${RST}
    ${C_ACC2}./narbit mr dev "feat: my change" --yes${RST}
    ${C_ACC2}./narbit tag dev patch --yes${RST}          creates + pushes 1.2.6-dev
    ${C_ACC2}./narbit gen:api dev${RST}                  download spec, then orval

  ${BOLD}Mode flags${RST} ${DIM}(override saved modes for this run)${RST}
    --https | --http                 next dev --experimental-https
    --bff | --legacy                 NARBIT_AUTH_MODE=cookie | legacy
    --csp=off|report|enforce         NARBIT_CSP
    --api=local|dev|beta|prod        backend for NEXT_PUBLIC_API_URL / API_URL
    --lan | --no-lan                 bind 0.0.0.0 and print the LAN URL
    --port=<n>                       port for single-app dev / preview
    --open | --no-open               open the browser when the server is up
    --verbose                        turbo --output-logs=full

  ${BOLD}Other flags${RST}
    -y, --yes                        answer yes to confirmations
    --no-anim                        skip animations  ${DIM}(or NARBIT_NO_ANIM=1)${RST}
    --no-color                       plain output     ${DIM}(or NO_COLOR=1)${RST}
    -h, --help                       this help

  Settings live in ${C_ACC2}.narbit/cli.conf${RST}, logs in ${C_ACC2}.narbit/logs/${RST} (both gitignored).

EOF
}

print_list() {
  local t i
  printf '\n  %s  %sactions%s\n' "$(ui_logo_small)" "$DIM" "$RST"
  for ((t = 0; t < ${#TABS[@]}; t++)); do
    printf '\n  %s%s %s%s\n' "$BOLD$C_ACC" "${TAB_ICONS[t]}" "${TABS[t]}" "$RST"
    for ((i = 0; i < ${#A_ID[@]}; i++)); do
      [ "${A_TAB[i]}" = "$t" ] || continue
      printf '    %s%-20s%s %-24s %s%s%s\n' "$C_ACC2" "${A_ID[i]}" "$RST" "${A_LABEL[i]}" "$DIM" "${A_HINT[i]}" "$RST"
    done
  done
  printf '\n  %s./narbit <id>  ·  ./narbit --help%s\n\n' "$DIM" "$RST"
}

bad_value() {
  err "invalid value for $1: “$2”"
  exit 2
}

ACTION=""
POS=()
while [ $# -gt 0 ]; do
  case "$1" in
    -h | --help | help) usage; exit 0 ;;
    --https) MODE_HTTPS=1 ;;
    --http | --no-https) MODE_HTTPS=0 ;;
    --bff | --cookie) MODE_AUTH=cookie ;;
    --legacy) MODE_AUTH=legacy ;;
    --csp=*)
      v="${1#*=}"
      case "$v" in off | report | enforce) MODE_CSP=$v ;; *) bad_value --csp "$v" ;; esac
      ;;
    --api=*)
      v="${1#*=}"
      case "$v" in local | dev | beta | prod) MODE_API=$v ;; *) bad_value --api "$v" ;; esac
      ;;
    --lan) MODE_LAN=1 ;;
    --no-lan) MODE_LAN=0 ;;
    --open) MODE_OPEN=1 ;;
    --no-open) MODE_OPEN=0 ;;
    --port=* | --port)
      if [ "$1" = --port ]; then shift; v="${1:-}"; else v="${1#*=}"; fi
      case "$v" in "" | *[!0-9]*) bad_value --port "$v" ;; *) MODE_PORT=$v ;; esac
      ;;
    --verbose) MODE_VERBOSE=1 ;;
    -y | --yes) ASSUME_YES=1 ;;
    --no-anim) ANIM=0 ;;
    --no-color) ;;
    -*)
      err "unknown flag: $1"
      hint "./narbit --help"
      exit 2
      ;;
    *)
      if [ -z "$ACTION" ]; then ACTION="$1"; else POS[${#POS[@]}]="$1"; fi
      ;;
  esac
  shift
done

# Warm the API URL cache in this shell so menu renders (subshells) reuse it.
[ "$MODE_API" != local ] && api_url_for "$MODE_API"

[ -t 0 ] && [ -t 1 ] && INTERACTIVE=1

# Node/pnpm versions for the header (pnpm -v is slow-ish, so only for the menu).
collect_info() {
  refresh_git_info
  INFO_NODE="$(node -v 2>/dev/null)"
  local v="${INFO_NODE#v}" maj min rest
  maj="${v%%.*}"
  rest="${v#*.}"
  min="${rest%%.*}"
  INFO_NODE_OK=1
  case "$maj$min" in *[!0-9]* | "") INFO_NODE_OK=0 ;; esac
  if [ "$INFO_NODE_OK" = 1 ] && { [ "$maj" -lt 20 ] || { [ "$maj" = 20 ] && [ "$min" -lt 9 ]; }; }; then
    INFO_NODE_OK=0
  fi
  INFO_PNPM="$(pnpm -v 2>/dev/null)"
}

case "$ACTION" in
  "")
    if [ "$INTERACTIVE" != 1 ]; then
      print_list
      err "no TTY — pass an action id to run something"
      exit 1
    fi
    collect_info
    IN_MENU=1
    menu_loop
    ;;
  list | ls)
    print_list
    ;;
  *)
    idx="$(action_index "$ACTION")" || {
      err "unknown action: $ACTION"
      for ((i = 0; i < ${#A_ID[@]}; i++)); do
        case "${A_ID[i]}" in *"$ACTION"*) hint "did you mean: ./narbit ${A_ID[i]}" ;; esac
      done
      hint "./narbit list"
      exit 2
    }
    ACTION_ARGS=(${POS[@]+"${POS[@]}"})
    ARG_POS=0
    "${A_FN[idx]}"
    st=$?
    term_leave
    exit $st
    ;;
esac
