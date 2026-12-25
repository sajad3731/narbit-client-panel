# shellcheck shell=bash
# Doctor: checks the local toolchain, dependencies, env files and ports.
# Prints env variable NAMES only — never values.

DOC_WARN=0
DOC_FAIL=0

d_ok() { printf '  %s✔%s %-22s %s%s%s\n' "$C_OK" "$RST" "$1" "$DIM" "${2:-}" "$RST"; }
d_info() { printf '  %sℹ%s %-22s %s%s%s\n' "$C_INFO" "$RST" "$1" "$DIM" "${2:-}" "$RST"; }
d_warn() {
  DOC_WARN=$((DOC_WARN + 1))
  printf '  %s⚠%s %-22s %s\n' "$C_WARN" "$RST" "$1" "${2:-}"
  [ -n "${3:-}" ] && printf '    %s↳ %s%s\n' "$DIM" "$3" "$RST"
  return 0
}
d_fail() {
  DOC_FAIL=$((DOC_FAIL + 1))
  printf '  %s✖%s %-22s %s\n' "$C_ERR" "$RST" "$1" "${2:-}"
  [ -n "${3:-}" ] && printf '    %s↳ %s%s\n' "$DIM" "$3" "$RST"
  return 0
}
d_section() { printf '\n  %s%s%s\n' "$BOLD$C_ACC2" "$1" "$RST"; }

# Variable names defined in an env file (KEY=… or export KEY=…).
env_keys() {
  sed -n 's/^[[:space:]]*\(export[[:space:]]\{1,\}\)\{0,1\}\([A-Za-z_][A-Za-z0-9_]*\)=.*/\2/p' "$@" 2>/dev/null | sort -u
}

doctor_env_dir() { # <dir> <label>
  local dir=$1 label=$2 example="$ROOT/$1/.env.example" files=() f missing="" k
  [ -f "$example" ] || return 0
  for f in .env.local .env.development.local .env.development .env; do
    [ -f "$ROOT/$dir/$f" ] && files[${#files[@]}]="$ROOT/$dir/$f"
  done
  if [ ${#files[@]} = 0 ]; then
    d_warn "$label" "no .env.local" "cp $dir/.env.example $dir/.env.local"
    return 0
  fi
  local have
  have="$(env_keys "${files[@]}")"
  for k in $(env_keys "$example"); do
    printf '%s\n' "$have" | grep -qx "$k" || missing="$missing $k"
  done
  local names=""
  for f in "${files[@]}"; do names="$names ${f##*/}"; done
  if [ -n "$missing" ]; then
    d_warn "$label" "${names# } — missing:${C_WARN}$missing${RST}" "optional keys can stay unset; compare with $dir/.env.example"
  else
    d_ok "$label" "${names# } has every key from .env.example"
  fi
}

ver_ge() { # <a.b.c> <x.y.z> — a ≥ x
  local IFS=. a b i
  read -r -a a <<<"$1"
  read -r -a b <<<"$2"
  for i in 0 1 2; do
    [ "${a[i]:-0}" -gt "${b[i]:-0}" ] && return 0
    [ "${a[i]:-0}" -lt "${b[i]:-0}" ] && return 1
  done
  return 0
}

act_doctor() {
  DOC_WARN=0 DOC_FAIL=0
  section "Doctor" "$ROOT"

  d_section "Toolchain"
  local v want
  if command -v node >/dev/null 2>&1; then
    v="$(node -v 2>/dev/null)"
    v="${v#v}"
    want="$(cat "$ROOT/.nvmrc" 2>/dev/null | tr -d ' v\n')"
    if ! ver_ge "$v" 20.9.0; then
      d_fail "node" "v$v — needs >= 20.9.0 (engines)" "nvm install $want && nvm use"
    elif [ -n "$want" ] && [ "${v%%.*}" != "${want%%.*}" ]; then
      d_warn "node" "v$v — .nvmrc pins $want" "nvm use"
    else
      d_ok "node" "v$v"
    fi
  else
    d_fail "node" "not found" "install Node $want (nvm recommended)"
  fi

  want="$(sed -n 's/.*"packageManager": *"pnpm@\([^"]*\)".*/\1/p' "$ROOT/package.json")"
  if command -v pnpm >/dev/null 2>&1; then
    v="$(pnpm -v 2>/dev/null)"
    if [ "$v" = "$want" ]; then
      d_ok "pnpm" "$v"
    elif [ "${v%%.*}" = "${want%%.*}" ]; then
      d_warn "pnpm" "$v — packageManager pins $want" "corepack enable && corepack prepare pnpm@$want --activate"
    else
      d_fail "pnpm" "$v — packageManager pins $want" "corepack enable && corepack prepare pnpm@$want --activate"
    fi
  else
    d_fail "pnpm" "not found" "corepack enable && corepack prepare pnpm@$want --activate"
  fi

  v="$(git -C "$ROOT" config core.hooksPath 2>/dev/null)"
  case "$v" in
    # Relative in a normal checkout, absolute (main checkout's path) in worktrees.
    .husky/_ | .husky | */.husky/_ | */.husky) d_ok "git hooks" "husky installed" ;;
    *) d_warn "git hooks" "husky not installed — lint-staged/commitlint won't run" "pnpm install (runs prepare)" ;;
  esac

  d_section "Dependencies"
  if [ ! -d "$ROOT/node_modules" ]; then
    d_fail "node_modules" "missing" "pnpm install"
  elif [ -f "$ROOT/node_modules/.modules.yaml" ] && [ "$ROOT/pnpm-lock.yaml" -nt "$ROOT/node_modules/.modules.yaml" ]; then
    d_warn "node_modules" "older than pnpm-lock.yaml" "pnpm install"
  else
    d_ok "node_modules" "up to date with pnpm-lock.yaml"
  fi

  d_section "Environment files"
  doctor_env_dir apps/panel "panel"
  doctor_env_dir apps/landing "landing"
  if [ -f "$ROOT/apps/panel/.env.e2e" ]; then
    d_ok "panel e2e" ".env.e2e present"
  else
    d_info "panel e2e" ".env.e2e missing — only needed for the authenticated e2e suite"
  fi

  d_section "Ports"
  local p pids label
  for p in 3000 3001 6006 3101; do
    case $p in
      3000) label="landing :3000" ;;
      3001) label="panel :3001" ;;
      6006) label="storybook :6006" ;;
      3101) label="e2e server :3101" ;;
    esac
    pids="$(port_pids $p)"
    if [ -z "$pids" ]; then
      d_ok "$label" "free"
    else
      d_warn "$label" "in use by $(port_owner "${pids%% *}") (pid ${pids% })" "./narbit kill-port $p"
    fi
  done

  d_section "Optional tools"
  if command -v docker >/dev/null 2>&1; then
    if docker info >/dev/null 2>&1; then
      d_ok "docker" "daemon running"
    else
      d_info "docker" "installed, daemon not running — needed for images, compose, stress"
    fi
  else
    d_info "docker" "not installed — needed for images, compose, stress"
  fi

  local pw="${PLAYWRIGHT_BROWSERS_PATH:-}"
  [ -z "$pw" ] && [ -d "$HOME/Library/Caches/ms-playwright" ] && pw="$HOME/Library/Caches/ms-playwright"
  [ -z "$pw" ] && pw="$HOME/.cache/ms-playwright"
  if ls -d "$pw"/chromium-* >/dev/null 2>&1; then
    d_ok "playwright" "browsers installed"
  else
    d_info "playwright" "browsers not installed — Tools → Install Playwright"
  fi

  if command -v mkcert >/dev/null 2>&1; then
    d_ok "mkcert" "for HTTPS dev"
  else
    d_info "mkcert" "not installed — Next downloads it on the first HTTPS run"
  fi

  printf '\n'
  if [ $DOC_FAIL -gt 0 ]; then
    printf '  %s%s ✖ %s problem(s) %s %s%s warning(s)%s\n' "$B_ERR" "$BOLD$C_WHITE" "$DOC_FAIL" "$RST" "$DIM" "$DOC_WARN" "$RST"
    return 1
  elif [ $DOC_WARN -gt 0 ]; then
    printf '  %s%s ⚠ %s warning(s) %s %sno blockers%s\n' "$B_WARN" "$BOLD$C_WHITE" "$DOC_WARN" "$RST" "$DIM" "$RST"
  else
    printf '  %s%s ✔ all good %s %sready to build%s\n' "$B_OK" "$BOLD$C_WHITE" "$RST" "$DIM" "$RST"
  fi
  return 0
}
