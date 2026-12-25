# shellcheck shell=bash
# Run modes (HTTPS, auth, CSP, API target, LAN, …) and their persistence.

MODE_HTTPS=0       # 0 | 1        → next dev --experimental-https
MODE_AUTH=legacy   # legacy | cookie → NARBIT_AUTH_MODE
MODE_CSP=off       # off | report | enforce → NARBIT_CSP
MODE_API=local     # local | dev | beta | prod → NEXT_PUBLIC_API_URL / API_URL
MODE_LAN=0         # 0 | 1        → -H 0.0.0.0
MODE_OPEN=1        # 0 | 1        → open the browser once the server answers
MODE_PORT=""       # "" = app default
MODE_VERBOSE=0     # 0 | 1        → turbo --output-logs=full
BRANCH_STYLE=slash # slash | dash → feat/name or dev-feat-name (last used)

CONF_FILE="$ROOT/.narbit/cli.conf"

# Parse the config line by line; only whitelisted keys with valid values.
modes_load() {
  [ -f "$CONF_FILE" ] || return 0
  local key val
  while IFS='=' read -r key val; do
    case "$key" in
      MODE_HTTPS | MODE_LAN | MODE_OPEN | MODE_VERBOSE)
        case "$val" in 0 | 1) eval "$key=\$val" ;; esac
        ;;
      MODE_AUTH) case "$val" in legacy | cookie) MODE_AUTH=$val ;; esac ;;
      MODE_CSP) case "$val" in off | report | enforce) MODE_CSP=$val ;; esac ;;
      MODE_API) case "$val" in local | dev | beta | prod) MODE_API=$val ;; esac ;;
      MODE_PORT) case "$val" in "" | *[!0-9]*) ;; *) MODE_PORT=$val ;; esac ;;
      BRANCH_STYLE) case "$val" in slash | dash) BRANCH_STYLE=$val ;; esac ;;
    esac
  done <"$CONF_FILE"
}

modes_save() {
  mkdir -p "$(dirname "$CONF_FILE")" 2>/dev/null || return 0
  {
    echo "# narbit dev CLI settings — local only (gitignored)"
    echo "MODE_HTTPS=$MODE_HTTPS"
    echo "MODE_AUTH=$MODE_AUTH"
    echo "MODE_CSP=$MODE_CSP"
    echo "MODE_API=$MODE_API"
    echo "MODE_LAN=$MODE_LAN"
    echo "MODE_OPEN=$MODE_OPEN"
    echo "MODE_PORT=$MODE_PORT"
    echo "MODE_VERBOSE=$MODE_VERBOSE"
    echo "BRANCH_STYLE=$BRANCH_STYLE"
  } >"$CONF_FILE"
}

modes_reset() {
  MODE_HTTPS=0 MODE_AUTH=legacy MODE_CSP=off MODE_API=local
  MODE_LAN=0 MODE_OPEN=1 MODE_PORT="" MODE_VERBOSE=0
  rm -f "$CONF_FILE"
}

# Toggles return a short status message in MODE_MSG.
mode_toggle() {
  case "$1" in
    https)
      MODE_HTTPS=$((1 - MODE_HTTPS))
      [ $MODE_HTTPS = 1 ] && MODE_MSG="HTTPS on — next dev uses --experimental-https (self-signed cert via mkcert)" ||
        MODE_MSG="HTTPS off"
      ;;
    auth)
      [ "$MODE_AUTH" = legacy ] && MODE_AUTH=cookie || MODE_AUTH=legacy
      [ "$MODE_AUTH" = cookie ] && MODE_MSG="Auth: cookie (BFF proxy) — NARBIT_AUTH_MODE=cookie" ||
        MODE_MSG="Auth: legacy (token in browser)"
      ;;
    csp)
      case "$MODE_CSP" in
        off) MODE_CSP=report MODE_MSG="CSP: report-only — violations logged, nothing blocked" ;;
        report) MODE_CSP=enforce MODE_MSG="CSP: enforce — not ready for production yet, expect breakage" ;;
        *) MODE_CSP=off MODE_MSG="CSP: off" ;;
      esac
      ;;
    api)
      case "$MODE_API" in
        local) MODE_API=dev ;;
        dev) MODE_API=beta ;;
        beta) MODE_API=prod ;;
        *) MODE_API=local ;;
      esac
      if [ "$MODE_API" = local ]; then
        MODE_MSG="API: local — uses NEXT_PUBLIC_API_URL from the app's .env files"
      else
        api_url_for "$MODE_API"
        MODE_MSG="API: $MODE_API → $API_URL_OUT"
        [ "$MODE_API" = prod ] && MODE_MSG="$MODE_MSG  ${C_ERR}${BOLD}real users & funds — careful${RST}"
      fi
      ;;
    lan)
      MODE_LAN=$((1 - MODE_LAN))
      [ $MODE_LAN = 1 ] && MODE_MSG="LAN on — reachable at $(lan_ip || echo '<no LAN IP>') from phones on the same Wi-Fi" ||
        MODE_MSG="LAN off — localhost only"
      ;;
    open)
      MODE_OPEN=$((1 - MODE_OPEN))
      [ $MODE_OPEN = 1 ] && MODE_MSG="Browser opens automatically when the server is ready" ||
        MODE_MSG="Browser auto-open off"
      ;;
    verbose)
      MODE_VERBOSE=$((1 - MODE_VERBOSE))
      [ $MODE_VERBOSE = 1 ] && MODE_MSG="Turbo: full logs" || MODE_MSG="Turbo: new logs only"
      ;;
  esac
  modes_save
}

# URL of the backend for a stage, from the same resolver Docker builds use.
# Sets API_URL_OUT; cached per stage so the menu can call it on every render.
api_url_for() {
  local var="API_CACHE_$1"
  eval "API_URL_OUT=\${$var:-}"
  [ -n "$API_URL_OUT" ] && return 0
  API_URL_OUT="$(NEXT_PUBLIC_API_URL="" BUILD_API_URL="" bash -c \
    'source "$1" >/dev/null 2>&1 && resolve_env "$2" && printf %s "$BUILD_API_URL"' \
    _ "$ROOT/scripts/docker-build-lib.sh" "$1")"
  eval "$var=\$API_URL_OUT"
}

lan_ip() {
  local ip=""
  if command -v ipconfig >/dev/null 2>&1; then
    ip="$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null)"
  fi
  if [ -z "$ip" ] && command -v hostname >/dev/null 2>&1; then
    ip="$(hostname -I 2>/dev/null | awk '{print $1}')"
  fi
  [ -n "$ip" ] && printf '%s' "$ip"
}

# mode_env <app> — fills RUN_ENV with the env assignments for the current modes.
mode_env() {
  local app="$1" url
  RUN_ENV=()
  if [ "$app" = panel ] || [ "$app" = all ]; then
    [ "$MODE_AUTH" = cookie ] && RUN_ENV[${#RUN_ENV[@]}]="NARBIT_AUTH_MODE=cookie"
    [ "$MODE_CSP" != off ] && RUN_ENV[${#RUN_ENV[@]}]="NARBIT_CSP=$MODE_CSP"
  fi
  if [ "$MODE_API" != local ]; then
    api_url_for "$MODE_API"
    url="$API_URL_OUT"
    if [ -n "$url" ]; then
      RUN_ENV[${#RUN_ENV[@]}]="NEXT_PUBLIC_API_URL=$url"
      RUN_ENV[${#RUN_ENV[@]}]="API_URL=$url"
    fi
  fi
  return 0
}

# Footer pills: "h HTTPS ○" … Each pill = key + label + value.
# Writes plain-text widths into PILL_W and rendered text into PILL_S.
modes_pills() {
  PILL_S=()
  PILL_W=()
  _pill() { # key label value color
    local s
    s=" ${BOLD}${C_ACC}$1${RST} ${DIM}$2${RST} $4$3${RST}"
    PILL_S[${#PILL_S[@]}]="$s"
    PILL_W[${#PILL_W[@]}]=$((${#1} + ${#2} + ${#3} + 4))
  }
  local on="${C_OK}" off="${C_MUTED}"
  [ $MODE_HTTPS = 1 ] && _pill h HTTPS "● on" "$on" || _pill h HTTPS "○ off" "$off"
  [ "$MODE_AUTH" = cookie ] && _pill a auth "cookie·BFF" "$C_VIO" || _pill a auth legacy "$off"
  case "$MODE_CSP" in
    off) _pill c CSP off "$off" ;;
    report) _pill c CSP report "$C_INFO" ;;
    enforce) _pill c CSP enforce "$C_WARN" ;;
  esac
  case "$MODE_API" in
    local) _pill t API local "$off" ;;
    prod) _pill t API "PROD" "$BOLD$C_ERR" ;;
    *) _pill t API "$MODE_API" "$C_ACC2" ;;
  esac
  [ $MODE_LAN = 1 ] && _pill n LAN "● on" "$on" || _pill n LAN "○ off" "$off"
  [ $MODE_OPEN = 1 ] && _pill o open "● on" "$on" || _pill o open "○ off" "$off"
  [ -n "$MODE_PORT" ] && _pill p port "$MODE_PORT" "$C_ACC2" || _pill p port auto "$off"
  [ $MODE_VERBOSE = 1 ] && _pill v logs full "$C_INFO" || _pill v logs short "$off"
}
