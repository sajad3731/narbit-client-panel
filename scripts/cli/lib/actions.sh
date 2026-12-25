# shellcheck shell=bash
# Every action the menu can run, plus the helpers they share.

RUN_ENV=()
RUN_CWD=""
RUN_TEE=""
RUN_OK=""
OPENER_PIDS=""

# run <title> <cmd…> — stream a command on the normal screen.
# Uses RUN_CWD (relative to ROOT), RUN_ENV (KEY=VALUE list), RUN_TEE (also
# copy output to this file) and RUN_OK (extra exit codes that mean success).
run() {
  local title="$1" start st
  shift
  term_leave
  ui_step_header "$title" "$@"
  start=$SECONDS
  # A handler (not an ignore) so the child still receives Ctrl+C and we survive it.
  trap ':' INT
  if [ -n "$RUN_TEE" ]; then
    (
      set -o pipefail
      [ -n "$RUN_CWD" ] && cd "$ROOT/$RUN_CWD"
      env ${RUN_ENV[@]+"${RUN_ENV[@]}"} "$@" 2>&1 | tee "$RUN_TEE"
    )
  else
    (
      [ -n "$RUN_CWD" ] && cd "$ROOT/$RUN_CWD"
      exec env ${RUN_ENV[@]+"${RUN_ENV[@]}"} "$@"
    )
  fi
  st=$?
  trap on_int INT
  case " $RUN_OK " in *" $st "*) st=0 ;; esac
  ui_step_result "$st" $((SECONDS - start))
  return $st
}

section() { # clack-style title on the normal screen
  term_leave
  printf '\n  %s◆%s %s%s%s %s%s%s\n\n' "$C_ACC" "$RST" "$BOLD" "$1" "$RST" "$DIM" "${2:-}" "$RST"
}

turbo_logs() { [ "$MODE_VERBOSE" = 1 ] && echo full || echo new-only; }

# ── Ports & browser ──────────────────────────────────────────────────────────
port_pids() { lsof -nP -iTCP:"$1" -sTCP:LISTEN -t 2>/dev/null | sort -u | tr '\n' ' '; }

port_owner() { # <pid> → process name
  local c
  c="$(ps -p "$1" -o comm= 2>/dev/null)"
  printf '%s' "${c##*/}"
}

next_free_port() {
  local p=$1
  while [ -n "$(port_pids "$p")" ]; do p=$((p + 1)); done
  echo "$p"
}

kill_pids() { # <port> <pids…>
  local port=$1 i
  shift
  kill "$@" 2>/dev/null
  for i in 1 2 3 4 5 6; do
    [ -z "$(port_pids "$port")" ] && return 0
    sleep 0.5
  done
  kill -9 "$@" 2>/dev/null
  sleep 0.5
  [ -z "$(port_pids "$port")" ]
}

# ensure_port <port> [allow-other-port] — sets PORT_OK; 1 if the user cancels.
ensure_port() {
  local port=$1 allow=${2:-1} pids first who free
  PORT_OK=$port
  pids="$(port_pids "$port")"
  [ -z "$pids" ] && return 0
  first="${pids%% *}"
  who="$(port_owner "$first")"
  if [ "$INTERACTIVE" != 1 ]; then
    err "Port $port is in use by $who (pid $first)"
    hint "./narbit kill-port $port"
    return 1
  fi
  free="$(next_free_port $((port + 1)))"
  if [ "$allow" = 1 ]; then
    pick_one "Port $port is busy" "$who (pid ${pids% }) is listening on :$port" \
      "kill|Stop $who and continue|kill ${pids% }" \
      "next|Use :$free instead" \
      "cancel|Cancel" || return 1
  else
    pick_one "Port $port is busy" "$who (pid ${pids% }) is listening on :$port" \
      "kill|Stop $who and continue|kill ${pids% }" \
      "cancel|Cancel" || return 1
  fi
  case "$PICK" in
    kill)
      # shellcheck disable=SC2086
      kill_pids "$port" $pids || { err "could not free :$port"; return 1; }
      ;;
    next) PORT_OK=$free ;;
    *) return 1 ;;
  esac
  return 0
}

# Poll the URL in the background and open the browser once it answers.
start_opener() {
  [ "$MODE_OPEN" = 1 ] || return 0
  local url=$1 opener
  if command -v open >/dev/null 2>&1; then
    opener=open
  elif command -v xdg-open >/dev/null 2>&1; then
    opener=xdg-open
  else
    return 0
  fi
  (
    i=0
    while [ $i -lt 300 ]; do
      code="$(curl -sk -o /dev/null -m 3 -w '%{http_code}' "$url" 2>/dev/null)"
      if [ -n "$code" ] && [ "$code" != 000 ]; then
        "$opener" "$url" >/dev/null 2>&1
        exit 0
      fi
      i=$((i + 1))
      sleep 1
    done
  ) &
  OPENER_PIDS="$OPENER_PIDS $!"
}

stop_openers() {
  # shellcheck disable=SC2086
  [ -n "$OPENER_PIDS" ] && kill $OPENER_PIDS 2>/dev/null
  OPENER_PIDS=""
}

# Ask before pointing local dev at production.
api_guard() {
  [ "$MODE_API" = prod ] || return 0
  confirm "Run against the PRODUCTION API? Real accounts and funds."
}

print_urls() { # <scheme> <port> [app]
  local ip
  printf '  %s➜%s  %sLocal:%s    %s%s://localhost:%s%s\n' "$C_OK" "$RST" "$BOLD" "$RST" "$C_INFO" "$1" "$2" "$RST"
  if [ "$MODE_LAN" = 1 ]; then
    ip="$(lan_ip)"
    if [ -n "$ip" ]; then
      printf '  %s➜%s  %sNetwork:%s  %s%s://%s:%s%s\n' "$C_OK" "$RST" "$BOLD" "$RST" "$C_INFO" "$1" "$ip" "$2" "$RST"
      hint "Phone on the same Wi-Fi? If HMR fails, add $ip to allowedDevOrigins in next.config.js."
      [ "$1" = https ] && hint "The certificate is for localhost; your phone will show a warning."
    else
      printf '  %s➜%s  %sNetwork:%s  %sno LAN address found%s\n' "$C_WARN" "$RST" "$BOLD" "$RST" "$DIM" "$RST"
    fi
  fi
  print_modes "${3:-all}"
}

print_modes() { # [app] — auth and CSP only affect panel
  local s="" app="${1:-all}"
  [ "$MODE_HTTPS" = 1 ] && s="$s HTTPS ·"
  if [ "$app" != landing ]; then
    [ "$MODE_AUTH" = cookie ] && s="$s auth cookie/BFF ·"
    [ "$MODE_CSP" != off ] && s="$s CSP $MODE_CSP ·"
  fi
  [ "$MODE_API" != local ] && s="$s API $MODE_API ·"
  [ "$MODE_LAN" = 1 ] && s="$s LAN ·"
  [ -n "$s" ] && printf '  %s◆%s  %smodes:%s%s\n' "$C_ACC" "$RST" "$DIM" "$RST" "${s% ·}"
  return 0
}

# ── Dev ──────────────────────────────────────────────────────────────────────
# dev_build <panel|landing> [port] — sets DEV_CMD, DEV_PORT, DEV_SCHEME.
dev_build() {
  local app=$1 def=3001
  [ "$app" = landing ] && def=3000
  DEV_PORT=${2:-${MODE_PORT:-$def}}
  DEV_SCHEME=http
  DEV_CMD=(pnpm exec next dev -p "$DEV_PORT")
  if [ "$MODE_HTTPS" = 1 ]; then
    DEV_CMD[${#DEV_CMD[@]}]=--experimental-https
    DEV_SCHEME=https
  fi
  if [ "$MODE_LAN" = 1 ]; then
    DEV_CMD[${#DEV_CMD[@]}]=-H
    DEV_CMD[${#DEV_CMD[@]}]=0.0.0.0
  fi
}

env_preview() {
  local e="" x
  for x in ${RUN_ENV[@]+"${RUN_ENV[@]}"}; do
    case "$x" in API_URL=*) continue ;; esac
    e="$e$x "
  done
  printf '%s' "$e"
}

preview_dev() {
  dev_build "$1"
  mode_env "$1"
  local pre=""
  [ "$1" = panel ] && pre="node scripts/build-sw.mjs && "
  printf '%s%s%s' "$(env_preview)" "$pre" "$(fmt_cmd "${DEV_CMD[@]}")"
}

preview_both() {
  mode_env all
  local script=dev
  [ "$MODE_HTTPS" = 1 ] && script=dev:https
  printf '%spnpm --parallel --filter panel --filter landing run %s' "$(env_preview)" "$script"
}

preview_turbo() { # <filter-or-empty>
  mode_env all
  printf '%sturbo run dev %s--output-logs=%s' "$(env_preview)" "${1:+--filter=$1 }" "$(turbo_logs)"
}

act_dev_app() {
  local app=$1 title
  [ "$app" = panel ] && title="Panel dev server" || title="Landing dev server"
  api_guard || return 1
  dev_build "$app"
  ensure_port "$DEV_PORT" || return 1
  dev_build "$app" "$PORT_OK"
  mode_env "$app"
  RUN_CWD="apps/$app"
  section "$title" "apps/$app"
  print_urls "$DEV_SCHEME" "$DEV_PORT" "$app"
  if [ "$app" = panel ]; then
    spin "Service worker (scripts/build-sw.mjs)" "$LOG_DIR/build-sw.log" node scripts/build-sw.mjs ||
      { ui_log_tail "$LOG_DIR/build-sw.log"; return 1; }
  fi
  start_opener "$DEV_SCHEME://localhost:$DEV_PORT"
  run "$title" "${DEV_CMD[@]}"
  local st=$?
  stop_openers
  return $st
}

act_dev_panel() { act_dev_app panel; }
act_dev_landing() { act_dev_app landing; }

act_dev_both() {
  local script=dev scheme=http
  [ "$MODE_HTTPS" = 1 ] && script=dev:https scheme=https
  api_guard || return 1
  ensure_port 3001 0 || return 1
  ensure_port 3000 0 || return 1
  mode_env all
  section "Panel + landing" "pnpm --parallel"
  [ -n "$MODE_PORT" ] && hint "Port override is ignored here (panel 3001, landing 3000)."
  [ "$MODE_LAN" = 1 ] && hint "LAN mode is only applied to single-app dev."
  printf '  %s➜%s  %sPanel:%s    %s%s://localhost:3001%s\n' "$C_OK" "$RST" "$BOLD" "$RST" "$C_INFO" "$scheme" "$RST"
  printf '  %s➜%s  %sLanding:%s  %s%s://localhost:3000%s\n' "$C_OK" "$RST" "$BOLD" "$RST" "$C_INFO" "$scheme" "$RST"
  print_modes
  start_opener "$scheme://localhost:3001"
  run "Panel + landing" pnpm --parallel --filter panel --filter landing run "$script"
  local st=$?
  stop_openers
  return $st
}

act_dev_all() {
  api_guard || return 1
  mode_env all
  section "Everything (turbo dev)" "apps + libs in watch mode"
  [ "$MODE_HTTPS" = 1 ] && hint "HTTPS is not applied by turbo dev — use “Panel + landing” for HTTPS."
  print_modes
  start_opener "http://localhost:3001"
  run "turbo dev" pnpm exec turbo run dev --output-logs="$(turbo_logs)"
  local st=$?
  stop_openers
  return $st
}

act_storybook() {
  ensure_port 6006 0 || return 1
  local args=()
  [ "$MODE_OPEN" = 1 ] || args=(--no-open)
  run "Storybook · http://localhost:6006" pnpm --filter @narbit/uikit run storybook ${args[@]+"${args[@]}"}
}

act_dev_libs() {
  run "Libs watch" pnpm exec turbo run dev --filter='./libs/*' --output-logs="$(turbo_logs)"
}

act_preview_app() {
  local app=$1 def=3001 port
  [ "$app" = landing ] && def=3000
  api_guard || return 1
  ensure_port "${MODE_PORT:-$def}" || return 1
  port=$PORT_OK
  mode_env "$app"
  run "Build $app (production)" pnpm --filter "$app" build || return 1
  RUN_CWD="apps/$app"
  printf '\n'
  [ "$MODE_HTTPS" = 1 ] && warn "next start has no HTTPS flag — serving over http"
  print_urls http "$port" "$app"
  local cmd=(pnpm exec next start -p "$port")
  [ "$MODE_LAN" = 1 ] && cmd=(pnpm exec next start -p "$port" -H 0.0.0.0)
  start_opener "http://localhost:$port"
  run "Serve $app (next start)" "${cmd[@]}"
  local st=$?
  stop_openers
  return $st
}

act_preview_panel() { act_preview_app panel; }
act_preview_landing() { act_preview_app landing; }

# ── Quality ──────────────────────────────────────────────────────────────────
act_gate() {
  local labels=("Prettier" "ESLint" "TypeScript" "Unit tests (utils)")
  local logs=("format-check" "lint" "type-check" "test-utils")
  local failed=() i start=$SECONDS
  SPIN_ABORT=0
  section "Pre-merge gate" "same checks as CI check:code"
  for i in 0 1 2 3; do
    [ "$SPIN_ABORT" = 1 ] && break
    case $i in
      0) spin "${labels[i]}" "$LOG_DIR/${logs[i]}.log" pnpm format:check ;;
      1) spin "${labels[i]}" "$LOG_DIR/${logs[i]}.log" pnpm lint ;;
      2) spin "${labels[i]}" "$LOG_DIR/${logs[i]}.log" pnpm type-check ;;
      3) spin "${labels[i]}" "$LOG_DIR/${logs[i]}.log" pnpm --filter @narbit/utils test:run ;;
    esac || failed[${#failed[@]}]=$i
  done
  printf '\n'
  if [ "$SPIN_ABORT" = 1 ]; then
    ui_step_result 130 $((SECONDS - start))
    return 130
  fi
  if [ ${#failed[@]} = 0 ]; then
    printf '  %s%s ✔ all checks passed %s %sin %s — ready to push%s\n' "$B_OK" "$BOLD$C_WHITE" "$RST" "$DIM" "$(fmt_duration $((SECONDS - start)))" "$RST"
    return 0
  fi
  for i in "${failed[@]}"; do
    printf '  %s%s%s\n' "$BOLD$C_ERR" "${labels[i]}" "$RST"
    ui_log_tail "$LOG_DIR/${logs[i]}.log" 25
  done
  printf '  %s%s ✖ %s of 4 checks failed %s %sfull logs in .narbit/logs/%s\n' "$B_ERR" "$BOLD$C_WHITE" "${#failed[@]}" "$RST" "$DIM" "$RST"
  [ "${failed[0]}" = 0 ] && hint "Prettier: run Quality → Format to fix."
  return 1
}

# Prettier + ESLint with log tails, and an optional auto-fix.
act_check() {
  local failed=0 pf=0 lf=0 start=$SECONDS
  SPIN_ABORT=0
  section "Prettier + ESLint" "format:check · lint"
  spin "Prettier" "$LOG_DIR/format-check.log" pnpm format:check || { failed=1; pf=1; }
  [ "$SPIN_ABORT" = 1 ] && return 130
  spin "ESLint" "$LOG_DIR/lint.log" pnpm lint || { failed=1; lf=1; }
  [ "$SPIN_ABORT" = 1 ] && return 130
  printf '\n'
  if [ $failed = 0 ]; then
    printf '  %s%s ✔ clean %s %sin %s%s\n' "$B_OK" "$BOLD$C_WHITE" "$RST" "$DIM" "$(fmt_duration $((SECONDS - start)))" "$RST"
    return 0
  fi
  [ $pf = 1 ] && { printf '  %sPrettier%s\n' "$BOLD$C_ERR" "$RST"; ui_log_tail "$LOG_DIR/format-check.log" 15; }
  [ $lf = 1 ] && { printf '  %sESLint%s\n' "$BOLD$C_ERR" "$RST"; ui_log_tail "$LOG_DIR/lint.log" 25; }
  if [ "$INTERACTIVE" = 1 ] || [ "$ASSUME_YES" = 1 ]; then
    if confirm "Auto-fix now (prettier --write, eslint --fix)?"; then
      [ $pf = 1 ] && run "Prettier --write" pnpm format
      [ $lf = 1 ] && run "ESLint --fix" pnpm lint:fix
      return $?
    fi
  fi
  return 1
}

act_lint() { run "ESLint (all packages)" pnpm lint; }
act_lint_fix() { run "ESLint --fix" pnpm lint:fix; }
act_format() { run "Prettier --write" pnpm format; }
act_type_check() { run "TypeScript" pnpm type-check; }

act_test() {
  pick_one "Unit tests" "Vitest" \
    "utils|@narbit/utils|vitest run" \
    "utils-watch|@narbit/utils (watch)|vitest" \
    "uikit|@narbit/uikit|Storybook browser tests" || return 1
  case "$PICK" in
    utils) run "Vitest · utils" pnpm --filter @narbit/utils test:run ;;
    utils-watch) run "Vitest · utils (watch)" pnpm --filter @narbit/utils test ;;
    uikit) run "Vitest · uikit" pnpm --filter @narbit/uikit exec vitest run ;;
  esac
}

act_e2e() {
  pick_one "E2E tests" "Playwright against a production build of panel (:3101)" \
    "chromium|Chromium|test:e2e:chromium" \
    "firefox|Firefox|test:e2e:firefox" \
    "webkit|WebKit|test:e2e:webkit" \
    "all|All browsers|test:e2e" \
    "ui|UI mode|test:e2e:ui" \
    "auth|Authenticated suite|test:e2e:auth · needs .env.e2e" \
    "auth-ui|Authenticated suite (UI)|test:e2e:ui:auth" \
    "report|Open last report|test:e2e:report" || return 1
  local script
  case "$PICK" in
    all) script=test:e2e ;;
    ui) script=test:e2e:ui ;;
    auth) script=test:e2e:auth ;;
    auth-ui) script=test:e2e:ui:auth ;;
    report) script=test:e2e:report ;;
    *) script="test:e2e:$PICK" ;;
  esac
  if [ "$PICK" != report ]; then
    case "$PICK" in
      auth*)
        [ -f "$ROOT/apps/panel/.env.e2e" ] || {
          term_leave
          warn "apps/panel/.env.e2e is missing — copy .env.e2e.example and fill E2E_* values"
        }
        ;;
    esac
    if [ ! -f "$ROOT/apps/panel/.next/BUILD_ID" ]; then
      if confirm "No panel production build found. Build it first?"; then
        run "Build panel" pnpm --filter panel build || return 1
      fi
    fi
  fi
  run "Playwright · $PICK" pnpm --filter panel run "$script"
}

act_format_changed() {
  local files=() f
  while IFS= read -r f; do
    [ -f "$ROOT/$f" ] && files[${#files[@]}]="$f"
  done < <(
    git -C "$ROOT" diff --name-only --diff-filter=ACMR HEAD 2>/dev/null
    git -C "$ROOT" ls-files --others --exclude-standard 2>/dev/null
  )
  if [ ${#files[@]} = 0 ]; then
    section "Format changed files"
    ok "No changed files — nothing to format"
    return 0
  fi
  run "Prettier · ${#files[@]} changed file(s)" pnpm exec prettier --write --ignore-unknown "${files[@]}"
}

# ── Build ────────────────────────────────────────────────────────────────────
act_build_all() {
  mode_env all
  run "Build everything (turbo)" pnpm exec turbo run build --output-logs="$(turbo_logs)"
}

act_build_panel() { mode_env panel; run "Build panel" pnpm --filter panel build; }
act_build_landing() { mode_env landing; run "Build landing" pnpm --filter landing build; }
act_storybook_build() { run "Build static Storybook" pnpm storybook:build; }

docker_ready() {
  if ! command -v docker >/dev/null 2>&1; then
    term_leave
    err "docker is not installed"
    return 1
  fi
  if ! docker info >/dev/null 2>&1; then
    term_leave
    err "Docker daemon is not running — start Docker Desktop / colima first"
    return 1
  fi
}

act_docker() {
  pick_one "Docker image · stage" "build args come from scripts/docker-build-lib.sh" \
    "dev|dev|dev-services API" \
    "beta|beta|beta-services API" \
    "prod|prod|production API" || return 1
  local stage=$PICK tag
  pick_one "Docker image · app" "stage: $stage" \
    "all|panel + landing" \
    "panel|panel" \
    "landing|landing" || return 1
  local app=$PICK
  prompt_input tag "Image tag (optional)" ""
  if [ "$stage" = prod ]; then
    confirm "Build PRODUCTION images ($app)?" || return 1
  fi
  docker_ready || return 1
  if [ -n "$tag" ]; then
    run "Docker · $stage · $app" bash "scripts/docker-build-$stage.sh" "$app" "$tag"
  else
    run "Docker · $stage · $app" bash "scripts/docker-build-$stage.sh" "$app"
  fi
}

act_compose() {
  pick_one "docker compose" "landing :3000 · panel :3001 (production images)" \
    "up|Start|docker compose up" \
    "build|Rebuild and start|docker compose up --build" \
    "down|Stop and remove|docker compose down" \
    "logs|Follow logs|docker compose logs -f" || return 1
  docker_ready || return 1
  case "$PICK" in
    up) run "compose up" docker compose up ;;
    build) run "compose up --build" docker compose up --build ;;
    down) run "compose down" docker compose down ;;
    logs) run "compose logs" docker compose logs -f ;;
  esac
}

# ── Tools ────────────────────────────────────────────────────────────────────
act_install() { run "pnpm install" pnpm install; }
act_gen_api() {
  local spec="$ROOT/libs/data/api.yaml" tmp url changed
  if [ "$INTERACTIVE" != 1 ] && [ ${#ACTION_ARGS[@]} = 0 ]; then
    PICK=local
  else
    local dev_url beta_url age
    api_url_for dev
    dev_url="$API_URL_OUT/openapi.json"
    api_url_for beta
    beta_url="$API_URL_OUT/openapi.json"
    age="$(git -C "$ROOT" log -1 --format='committed %cr' -- libs/data/api.yaml 2>/dev/null)"
    pick_one "Generate API client" "Orval · libs/data/api.yaml → libs/data/src/generated" \
      "local|From the current api.yaml|${age:-local file}" \
      "dev|Download spec from dev, then generate|$dev_url" \
      "beta|Download spec from beta, then generate|$beta_url" || return 1
  fi

  section "Generate API client" "@narbit/data · orval"
  if [ "$PICK" != local ]; then
    api_url_for "$PICK"
    url="$API_URL_OUT/openapi.json"
    tmp="$ROOT/.narbit/openapi.download.json"
    mkdir -p "$ROOT/.narbit"
    spin "Download $url" "$LOG_DIR/openapi-download.log" curl -fsSL -m 120 -o "$tmp" "$url" ||
      { ui_log_tail "$LOG_DIR/openapi-download.log" 10; return 1; }
    if ! head -c 2000 "$tmp" | grep -q '"openapi"'; then
      err "The response is not an OpenAPI document"
      rm -f "$tmp"
      return 1
    fi
    mv "$tmp" "$spec"
    # Keep the raw JSON: scripts/patch-binary-uploads.mjs JSON.parses api.yaml.
    if git -C "$ROOT" diff --quiet -- libs/data/api.yaml; then
      ok "Spec is identical to the committed api.yaml"
    else
      ok "Spec changed: $(git -C "$ROOT" diff --shortstat -- libs/data/api.yaml | sed 's/^ *//')"
    fi
  fi
  run "Orval · API client from libs/data/api.yaml" pnpm --filter @narbit/data generate || return 1
  changed="$(git -C "$ROOT" status --porcelain -- libs/data/src | wc -l | tr -d ' ')"
  printf '\n'
  if [ "$changed" = 0 ]; then
    ok "Generated client unchanged"
  else
    ok "$changed generated file(s) changed in libs/data/src"
    git -C "$ROOT" status --short -- libs/data/src | head -12 | sed 's/^/    /'
    [ "$changed" -gt 12 ] && hint "… see git status for the rest"
  fi
}
act_gen_theme() { run "Theme from narbit-variables.json" pnpm --filter @narbit/uikit generate-theme; }
act_pw_install() { run "Install Playwright browsers" pnpm --filter panel playwright:install; }

# Create or complete .env.local files from .env.example — names only, never values.
act_env_setup() {
  local dir example target files=() f k have missing plan=() kind=() tgt=() keys=() i
  section "Env setup" "create or complete env files from their .env.example"
  for dir in apps/panel apps/landing; do
    example="$ROOT/$dir/.env.example"
    [ -f "$example" ] || continue
    files=()
    for f in .env.local .env.development.local .env.development .env; do
      [ -f "$ROOT/$dir/$f" ] && files[${#files[@]}]="$ROOT/$dir/$f"
    done
    target="$dir/.env.local"
    if [ ${#files[@]} = 0 ]; then
      plan[${#plan[@]}]="create $target from .env.example ($(env_keys "$example" | wc -l | tr -d ' ') keys)"
      kind[${#kind[@]}]=create tgt[${#tgt[@]}]="$target" keys[${#keys[@]}]="$dir/.env.example"
      continue
    fi
    have="$(env_keys "${files[@]}")"
    missing=""
    for k in $(env_keys "$example"); do
      printf '%s\n' "$have" | grep -qx "$k" || missing="$missing $k"
    done
    if [ -n "$missing" ]; then
      plan[${#plan[@]}]="add to $target:$missing"
      kind[${#kind[@]}]=add tgt[${#tgt[@]}]="$target" keys[${#keys[@]}]="$missing"
    else
      ok "$dir has every key from .env.example"
    fi
  done
  if [ -f "$ROOT/apps/panel/.env.e2e.example" ] && [ ! -f "$ROOT/apps/panel/.env.e2e" ]; then
    plan[${#plan[@]}]="create apps/panel/.env.e2e from .env.e2e.example (authenticated e2e)"
    kind[${#kind[@]}]=create tgt[${#tgt[@]}]="apps/panel/.env.e2e" keys[${#keys[@]}]="apps/panel/.env.e2e.example"
  fi
  if [ ${#plan[@]} = 0 ]; then
    printf '\n'
    ok "Nothing to do"
    return 0
  fi
  printf '\n'
  for f in "${plan[@]}"; do printf '    %s•%s %s\n' "$C_ACC" "$RST" "$f"; done
  printf '\n'
  confirm "Apply these changes? Added keys get empty values for you to fill in." || return 1
  for ((i = 0; i < ${#plan[@]}; i++)); do
    if [ "${kind[i]}" = create ]; then
      cp "$ROOT/${keys[i]}" "$ROOT/${tgt[i]}" && ok "created ${tgt[i]}"
    else
      {
        printf '\n# Added by ./narbit env:setup on %s — fill in values\n' "$(date +%Y-%m-%d)"
        for k in ${keys[i]}; do printf '%s=\n' "$k"; done
      } >>"$ROOT/${tgt[i]}" && ok "added$(printf ' %s' ${keys[i]}) to ${tgt[i]}"
    fi
  done
  hint "Env files are gitignored; values stay on your machine."
}

act_deps() {
  section "Dependency check" "pnpm outdated · pnpm audit"
  RUN_OK="1"
  run "Outdated packages (all workspaces)" pnpm outdated -r
  run "Security audit (high and critical)" pnpm audit --audit-level=high
  local st=$?
  RUN_OK=""
  [ $st = 0 ] || hint "pnpm audit may fail if the configured registry has no audit endpoint."
  return 0
}

act_kill_port() {
  local opts=() p pids label
  for p in 3000 3001 3101 6006; do
    case $p in
      3000) label="landing" ;;
      3001) label="panel" ;;
      3101) label="e2e server" ;;
      6006) label="storybook" ;;
    esac
    pids="$(port_pids $p)"
    if [ -n "$pids" ]; then
      opts[${#opts[@]}]="$p|:$p  $label|● $(port_owner "${pids%% *}") pid ${pids% }"
    else
      opts[${#opts[@]}]="$p|:$p  $label|○ free"
    fi
  done
  opts[${#opts[@]}]="custom|Other port…"
  if next_arg; then
    p=$NEXT
  else
    pick_one "Kill port" "stop whatever is listening" "${opts[@]}" || return 1
    p=$PICK
    [ "$p" = custom ] && prompt_input p "Port to free" ""
  fi
  case "$p" in "" | *[!0-9]*) term_leave; err "not a port: $p"; return 1 ;; esac
  pids="$(port_pids "$p")"
  section "Kill port :$p"
  if [ -z "$pids" ]; then
    ok "Nothing is listening on :$p"
    return 0
  fi
  # shellcheck disable=SC2086
  if kill_pids "$p" $pids; then
    ok "Freed :$p (stopped pid ${pids% })"
  else
    err "Could not free :$p"
    return 1
  fi
}

act_clean() {
  pick_one "Clean" "remove generated files" \
    "caches|Next + Turbo caches|.next, .turbo" \
    "build|All build output|.next, .turbo, dist, *.tsbuildinfo, storybook-static" \
    "all|Everything + node_modules|then pnpm install" || return 1
  local what=$PICK targets=() d
  while IFS= read -r d; do targets[${#targets[@]}]="$d"; done < <(
    cd "$ROOT" || exit
    find . -maxdepth 3 \( -name node_modules -prune -o -name .git -prune \) -o -type d \( -name .next -o -name .turbo \) -print
    if [ "$what" != caches ]; then
      find apps libs -maxdepth 2 \( -name node_modules -prune \) -o \( -type d \( -name dist -o -name storybook-static \) -print \)
      find apps libs -maxdepth 2 -name node_modules -prune -o -name '*.tsbuildinfo' -print
    fi
    if [ "$what" = all ]; then
      find . -maxdepth 3 -name .git -prune -o -type d -name node_modules -prune -print
    fi
  )
  if [ ${#targets[@]} = 0 ]; then
    section "Clean"
    ok "Already clean"
    return 0
  fi
  confirm "Delete ${#targets[@]} path(s) ($what)?" || return 1
  section "Clean · $what"
  for d in "${targets[@]}"; do
    rm -rf "${ROOT:?}/${d#./}" && ok "removed ${d#./}"
  done
  if [ "$what" = all ]; then
    run "pnpm install" pnpm install
  fi
}

act_stress() {
  pick_one "Stress test" "Docker + k6 · see stress/README.md" \
    "landing|landing|stress/run-test.sh landing" \
    "panel|panel|stress/run-test.sh panel" \
    "all|full suite|stress/run-all.sh" || return 1
  docker_ready || return 1
  if [ "$PICK" = all ]; then
    run "Stress · full suite" bash stress/run-all.sh
  else
    run "Stress · $PICK" bash stress/run-test.sh "$PICK"
  fi
}

act_reset() {
  modes_reset
  if [ "$TERM_ACTIVE" = 1 ]; then
    STATUS_MSG="All modes reset to defaults"
  else
    ok "CLI settings reset (.narbit/cli.conf removed)"
  fi
}

# ── Registry ─────────────────────────────────────────────────────────────────
register_actions() {
  # tab 0 — Dev
  reg 0 dev:panel "Start panel" "next dev · :3001" act_dev_panel "@preview_dev panel"
  reg 0 dev:landing "Start landing" "next dev · :3000" act_dev_landing "@preview_dev landing"
  reg 0 dev:both "Panel + landing" "both apps, one terminal" act_dev_both "@preview_both"
  reg 0 dev:all "Everything" "turbo dev · apps + libs watch" act_dev_all "@preview_turbo"
  reg 0 storybook "Storybook" "uikit · :6006" act_storybook "pnpm --filter @narbit/uikit storybook"
  reg 0 dev:libs "Libs watch" "tsc --watch for libs/*" act_dev_libs "@preview_turbo ./libs/*"
  reg 0 preview:panel "Preview panel (prod)" "build + next start" act_preview_panel "pnpm --filter panel build && next start"
  reg 0 preview:landing "Preview landing (prod)" "build + next start" act_preview_landing "pnpm --filter landing build && next start"
  # tab 1 — Quality
  reg 1 gate "Pre-merge gate" "format · lint · types · tests" act_gate "pnpm format:check && pnpm lint && pnpm type-check && vitest run"
  reg 1 check "Prettier + ESLint" "check, then offer auto-fix" act_check "pnpm format:check && pnpm lint"
  reg 1 lint "Lint" "eslint, all packages" act_lint "pnpm lint"
  reg 1 lint:fix "Lint & fix" "eslint --fix" act_lint_fix "pnpm lint:fix"
  reg 1 format "Format" "prettier --write ." act_format "pnpm format"
  reg 1 format:changed "Format changed files" "prettier on git changes only" act_format_changed "prettier --write <changed files>"
  reg 1 type-check "Type-check" "tsc --noEmit, all packages" act_type_check "pnpm type-check"
  reg 1 test "Unit tests" "vitest · utils / uikit" act_test "pnpm --filter @narbit/utils test:run"
  reg 1 e2e "E2E tests" "playwright · pick browser" act_e2e "pnpm --filter panel test:e2e:<browser>"
  # tab 2 — Build
  reg 2 build "Build everything" "turbo build" act_build_all "turbo run build"
  reg 2 build:panel "Build panel" "next build" act_build_panel "pnpm --filter panel build"
  reg 2 build:landing "Build landing" "next build" act_build_landing "pnpm --filter landing build"
  reg 2 storybook:build "Build Storybook" "static site" act_storybook_build "pnpm storybook:build"
  reg 2 docker "Docker image" "dev / beta / prod" act_docker "scripts/docker-build-<stage>.sh <app> [tag]"
  reg 2 compose "docker compose" "up / rebuild / down / logs" act_compose "docker compose up"
  reg 2 stress "Stress test" "k6 load test in docker" act_stress "stress/run-test.sh <app>"
  # tab 3 — Git
  reg 3 mr "Create merge request" "push branch → MR into dev" act_mr "git push -u origin HEAD -o merge_request.create -o merge_request.target=dev"
  reg 3 tag "Release tag" "next X.Y.Z-dev|beta|prod → deploy" act_tag "git tag -a <version>-<stage> && git push origin <tag>"
  reg 3 tags "Latest tags" "per stage, with what's unreleased" act_tags "git fetch --tags && git tag -l '*-<stage>'"
  reg 3 notes "Release notes" "changelog since the last stage tag" act_notes "git log --no-merges <latest-tag>..HEAD"
  reg 3 branch:new "New branch" "from origin/dev · feat/… or dev-feat-…" act_branch_new "git switch --no-track -c <type>/<name> origin/dev"
  reg 3 branch:sync "Sync with dev" "merge or rebase origin/dev" act_branch_sync "git fetch origin dev && git merge origin/dev"
  reg 3 branch:prune "Clean merged branches" "delete local branches merged into dev" act_branch_prune "git branch --merged origin/dev | xargs git branch -d"
  # tab 4 — Tools
  reg 4 doctor "Doctor" "check toolchain, env, ports" act_doctor ""
  reg 4 env:setup "Env setup" "create / complete .env.local" act_env_setup "cp .env.example .env.local (missing keys only)"
  reg 4 install "Install deps" "pnpm install" act_install "pnpm install"
  reg 4 gen:api "Generate API client" "orval · optional spec download" act_gen_api "pnpm --filter @narbit/data generate"
  reg 4 gen:theme "Generate theme" "uikit tokens" act_gen_theme "pnpm --filter @narbit/uikit generate-theme"
  reg 4 deps "Dependency check" "outdated + security audit" act_deps "pnpm outdated -r && pnpm audit"
  reg 4 playwright:install "Install Playwright" "browsers for e2e" act_pw_install "pnpm --filter panel playwright:install"
  reg 4 kill-port "Kill port" "free 3000 / 3001 / 6006 …" act_kill_port "lsof -ti :<port> | xargs kill"
  reg 4 clean "Clean" "caches · build output · node_modules" act_clean "rm -rf .next .turbo …"
  # hidden from the menu (key x), still runnable as ./narbit reset
  reg 99 reset "Reset CLI settings" "modes back to defaults" act_reset ""
}
