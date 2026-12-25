# shellcheck shell=bash
# Git & release: merge requests, stage tags (X.Y.Z-dev|beta|prod), release
# notes and branch helpers. Pushing a stage tag deploys it via GitLab CI.

git_dirty() { [ -n "$(git -C "$ROOT" status --porcelain 2>/dev/null)" ]; }
current_branch() { git -C "$ROOT" rev-parse --abbrev-ref HEAD 2>/dev/null; }
short_head() { git -C "$ROOT" rev-parse --short HEAD 2>/dev/null; }

# Newest semver tag for a stage, e.g. 1.2.5-dev.
latest_tag() {
  git -C "$ROOT" tag -l "*-$1" --sort=-v:refname 2>/dev/null |
    grep -E "^[0-9]+\.[0-9]+\.[0-9]+-$1\$" | head -1
}

bump_version() { # <x.y.z> <major|minor|patch>
  local ma mi pa
  IFS=. read -r ma mi pa <<<"$1"
  case "$2" in
    major) echo "$((ma + 1)).0.0" ;;
    minor) echo "$ma.$((mi + 1)).0" ;;
    *) echo "$ma.$mi.$((pa + 1))" ;;
  esac
}

source_stage() { # the stage a release is promoted from
  case "$1" in
    beta) echo dev ;;
    prod) echo beta ;;
  esac
}

# promote_version <stage> — the previous stage's latest version (e.g. 1.3.0 from
# 1.3.0-dev for beta) when it is newer than this stage's and not tagged here yet.
promote_version() {
  local src src_tag v here
  src="$(source_stage "$1")"
  [ -n "$src" ] || return 1
  src_tag="$(latest_tag "$src")"
  [ -n "$src_tag" ] || return 1
  v="${src_tag%-"$src"}"
  git -C "$ROOT" rev-parse -q --verify "refs/tags/$v-$1" >/dev/null && return 1
  here="$(latest_tag "$1")"
  here="${here%-"$1"}"
  if [ -n "$here" ] && ver_ge "$here" "$v"; then return 1; fi
  echo "$v"
}

stage_branch() { # branch a stage is normally tagged from
  case "$1" in
    beta) echo beta ;;
    prod) echo main ;;
    *) echo dev ;;
  esac
}

# busy <title> <message> <cmd…> — run a slow command with a spinner: a
# full-screen frame inside the menu, an inline spinner line otherwise.
busy() {
  local title="$1" msg="$2" pid i=0
  shift 2
  if [ "$TERM_ACTIVE" != 1 ]; then
    spin "$msg" "$LOG_DIR/git-fetch.log" "$@"
    return
  fi
  "$@" >/dev/null 2>&1 &
  pid=$!
  while kill -0 "$pid" 2>/dev/null; do
    sub_header "$title"
    fl "  ${C_ACC}${SPIN_FRAMES[i % 10]}${RST} $msg ${DIM}$((i / 10))s${RST}"
    frame_flush
    i=$((i + 1))
    sleep 0.1
  done
  wait "$pid"
}

# Fetch tags at most every 5 minutes; fetching can take a while.
TAGS_FETCHED_AT=-1000
TAGS_NOTE=""
fetch_tags() { # <title> — on failure, TAGS_NOTE explains that tags are local only
  [ $((SECONDS - TAGS_FETCHED_AT)) -lt 300 ] && return 0
  if busy "$1" "Fetching tags from origin…" git -C "$ROOT" fetch -q origin --tags; then
    TAGS_FETCHED_AT=$SECONDS
    TAGS_NOTE=""
  else
    TAGS_NOTE=" · ⚠ couldn't reach origin, using local tags"
  fi
  return 0
}

print_commits() { # <range> [max]
  local range=$1 max=${2:-15} total
  total="$(git -C "$ROOT" rev-list --count --no-merges "$range" 2>/dev/null)"
  git -C "$ROOT" log --no-merges --format="    ${C_MUTED}%h${RST} %s ${DIM}· %an, %cr${RST}" -n "$max" "$range" 2>/dev/null
  [ "${total:-0}" -gt "$max" ] && hint "… and $((total - max)) more"
  return 0
}

# ── Merge request ────────────────────────────────────────────────────────────
mr_default_title() { # from the only commit, or from the branch name
  local branch=$1 target=$2 n name type rest
  n="$(git -C "$ROOT" rev-list --count --no-merges "origin/$target..HEAD" 2>/dev/null)"
  if [ "$n" = 1 ]; then
    git -C "$ROOT" log -1 --no-merges --format=%s "origin/$target..HEAD"
    return
  fi
  name="${branch#dev-}"
  type="${name%%[/-]*}"
  rest="${name#*[/-]}"
  rest="$(printf '%s' "$rest" | tr '/_-' '   ')"
  case "$type" in
    feat | fix | refactor | chore | perf | docs | hotfix | test) echo "$type: $rest" ;;
    *) printf '%s\n' "$name" | tr '/_-' '   ' ;;
  esac
}

act_mr() {
  local branch target ahead title url log="$LOG_DIR/mr.log"
  branch="$(current_branch)"
  case "$branch" in
    dev | main | beta | HEAD | "")
      term_leave
      err "You're on “${branch:-detached HEAD}” — switch to a feature branch first (Git → New branch)"
      return 1
      ;;
  esac
  pick_one "Merge request" "$branch → ?" \
    "dev|into dev|default" \
    "beta|into beta|release to beta" \
    "main|into main|release to production" || return 1
  target=$PICK
  busy "Merge request" "Fetching origin/$target…" git -C "$ROOT" fetch -q origin "$target"
  ahead="$(git -C "$ROOT" rev-list --count "origin/$target..HEAD" 2>/dev/null)"
  if [ "${ahead:-0}" = 0 ]; then
    term_leave
    err "$branch has no commits that aren't already in origin/$target"
    return 1
  fi
  prompt_input title "Merge request title" "$(mr_default_title "$branch" "$target")"
  [ -n "$title" ] || title="$branch"

  section "Merge request" "$branch → $target"
  printf '  %sTitle%s   %s\n  %sCommits%s %s\n\n' "$DIM" "$RST" "$BOLD$title$RST" "$DIM" "$RST" "$ahead"
  print_commits "origin/$target..HEAD" 12
  printf '\n'
  git_dirty && warn "Uncommitted changes won't be part of the merge request"
  confirm "Push $branch and open a merge request into $target?" || return 1

  mkdir -p "$LOG_DIR"
  RUN_TEE="$log"
  run "git push → GitLab merge request" git push -u origin HEAD \
    -o merge_request.create -o "merge_request.target=$target" -o "merge_request.title=$title"
  local st=$?
  RUN_TEE=""
  [ $st = 0 ] || return $st

  url="$(grep -Eo 'https?://[^ ]+/merge_requests/[0-9]+' "$log" | tail -1)"
  if [ -n "$url" ]; then
    printf '\n  %s➜%s  %sMerge request:%s %s%s%s\n' "$C_OK" "$RST" "$BOLD" "$RST" "$C_INFO" "$url" "$RST"
    if [ "$MODE_OPEN" = 1 ]; then
      if command -v open >/dev/null 2>&1; then open "$url"; elif command -v xdg-open >/dev/null 2>&1; then xdg-open "$url" >/dev/null 2>&1; fi
    fi
  elif grep -q "Everything up-to-date" "$log"; then
    warn "Nothing new was pushed, so GitLab ignored the merge request options."
    hint "If the MR doesn't exist yet, push a new commit and run this again, or open it in GitLab."
  else
    warn "GitLab didn't return a merge request link — check the output above."
  fi
  return 0
}

# ── Tags ─────────────────────────────────────────────────────────────────────
act_tags() {
  local s tag sha date since sb ahead base
  section "Release tags" "latest per stage on origin · pushing X.Y.Z-<stage> deploys it"
  spin "Fetch tags" "$LOG_DIR/git-fetch.log" git fetch origin --tags || return 1
  TAGS_FETCHED_AT=$SECONDS
  git -C "$ROOT" fetch -q origin dev beta main 2>/dev/null
  printf '\n  %s%-6s %-14s %-11s %-9s %-22s %s%s\n' "$DIM" "stage" "latest" "date" "commit" "unreleased" "next patch / minor / major" "$RST"
  for s in dev beta prod; do
    tag="$(latest_tag "$s")"
    sb="$(stage_branch "$s")"
    if [ -z "$tag" ]; then
      printf '  %s%-6s%s %s—%s\n' "$BOLD" "$s" "$RST" "$DIM" "$RST"
      continue
    fi
    sha="$(git -C "$ROOT" rev-parse --short "$tag^{commit}")"
    date="$(git -C "$ROOT" log -1 --format=%cs "$tag")"
    ahead="$(git -C "$ROOT" rev-list --count --no-merges "$tag..origin/$sb" 2>/dev/null)"
    since="${ahead:-?} on origin/$sb"
    base="${tag%-"$s"}"
    printf '  %s%-6s%s %s%-14s%s %-11s %s%-9s%s %-22s %s%s · %s · %s%s\n' \
      "$BOLD" "$s" "$RST" "$C_ACC2" "$tag" "$RST" "$date" "$C_MUTED" "$sha" "$RST" "$since" \
      "$DIM" "$(bump_version "$base" patch)" "$(bump_version "$base" minor)" "$(bump_version "$base" major)" "$RST"
  done
  printf '\n'
  hint "Git → Release tag to create the next one · Git → Release notes for what's unreleased"
}

act_tag() {
  local stage latest base new part sb head branch n promo src_tag="" opts=() pb pp
  fetch_tags "Release tag"
  pb="$(promote_version beta)"
  pp="$(promote_version prod)"
  pick_one "Release tag · stage" "pushing the tag starts the GitLab CI deploy$TAGS_NOTE" \
    "dev|dev|latest $(latest_tag dev)" \
    "beta|beta|latest $(latest_tag beta) · from beta${pb:+ · can promote $pb}" \
    "prod|prod|latest $(latest_tag prod) · from main${pp:+ · can promote $pp}" || return 1
  stage=$PICK
  latest="$(latest_tag "$stage")"
  base="${latest%-"$stage"}"
  [ -n "$latest" ] || base=0.0.0
  promo="$(promote_version "$stage")"
  [ -n "$promo" ] && opts[0]="promote|Promote → $promo-$stage|same version as $promo-$(source_stage "$stage")"
  opts[${#opts[@]}]="patch|Patch  → $(bump_version "$base" patch)-$stage|bug fixes"
  opts[${#opts[@]}]="minor|Minor  → $(bump_version "$base" minor)-$stage|new features"
  opts[${#opts[@]}]="major|Major  → $(bump_version "$base" major)-$stage|breaking changes"
  pick_one "Release tag · $stage" "latest ${latest:-none} · tagging HEAD $(short_head) ($(current_branch))" "${opts[@]}" || return 1
  part=$PICK
  if [ "$part" = promote ]; then
    new="$promo-$stage"
    src_tag="$promo-$(source_stage "$stage")"
  else
    new="$(bump_version "$base" "$part")-$stage"
  fi
  head="$(short_head)"
  branch="$(current_branch)"
  sb="$(stage_branch "$stage")"

  if [ -n "$src_tag" ]; then
    section "Release $new" "promoted from $src_tag · HEAD $head on $branch"
  else
    section "Release $new" "$part bump from ${latest:-nothing} · HEAD $head on $branch"
  fi
  if git -C "$ROOT" rev-parse -q --verify "refs/tags/$new" >/dev/null; then
    err "Tag $new already exists"
    return 1
  fi
  if [ -n "$latest" ]; then
    n="$(git -C "$ROOT" rev-list --count --no-merges "$latest..HEAD")"
    printf '  %s%s commit(s) since %s%s\n\n' "$BOLD" "$n" "$latest" "$RST"
    print_commits "$latest..HEAD" 15
    printf '\n'
    [ "$n" = 0 ] && warn "No new commits since $latest — this would redeploy the same code"
  fi

  # Guard rails: promoted code present, right branch, pushed commit, clean tree.
  if [ -n "$src_tag" ] && ! git -C "$ROOT" merge-base --is-ancestor "$src_tag" HEAD 2>/dev/null; then
    warn "HEAD doesn't contain $src_tag ($(git -C "$ROOT" rev-parse --short "$src_tag^{commit}")) — merge $(source_stage "$stage") into $sb first, or $new won't match it"
  fi
  if [ "$stage" != dev ]; then
    git -C "$ROOT" fetch -q origin "$sb" 2>/dev/null
    if ! git -C "$ROOT" merge-base --is-ancestor HEAD "origin/$sb" 2>/dev/null; then
      warn "HEAD ($head) is not on origin/$sb — $stage is normally tagged from $sb"
    fi
  fi
  if [ -z "$(git -C "$ROOT" branch -r --contains HEAD 2>/dev/null)" ]; then
    warn "HEAD isn't on any remote branch yet (the tag push will upload it anyway)"
  fi
  git_dirty && warn "Uncommitted changes are not part of the tag"

  confirm "Create and push $new? GitLab CI will deploy $stage." || return 1
  if [ "$stage" = prod ]; then
    confirm "This deploys to PRODUCTION. Really push $new?" || return 1
  fi

  if ! git -C "$ROOT" tag -a "$new" -m "Release $new"; then
    err "Could not create tag $new"
    return 1
  fi
  ok "Created tag $new on $head"
  if run "Push tag $new" git push origin "refs/tags/$new"; then
    printf '\n'
    ok "$new pushed — the $stage pipeline should start in GitLab"
  else
    if confirm "Push failed. Delete the local tag $new?"; then
      git -C "$ROOT" tag -d "$new" >/dev/null && ok "Deleted local tag $new"
    else
      hint "Retry later: git push origin $new"
    fi
    return 1
  fi
}

# ── Release notes ────────────────────────────────────────────────────────────
act_notes() {
  local stage latest range out subj feats="" fixes="" other="" n=0
  fetch_tags "Release notes"
  pick_one "Release notes" "what HEAD would ship on top of the latest stage tag$TAGS_NOTE" \
    "dev|since $(latest_tag dev)" \
    "beta|since $(latest_tag beta)" \
    "prod|since $(latest_tag prod)" || return 1
  stage=$PICK
  latest="$(latest_tag "$stage")"
  if [ -n "$latest" ]; then range="$latest..HEAD"; else range="HEAD"; fi
  while IFS= read -r subj; do
    [ -n "$subj" ] || continue
    n=$((n + 1))
    case "$subj" in
      feat:* | feat\(* | feat!:*) feats="$feats- ${subj#*: }"$'\n' ;;
      fix:* | fix\(* | fix!:* | hotfix:* | hotfix\(*) fixes="$fixes- ${subj#*: }"$'\n' ;;
      *) other="$other- $subj"$'\n' ;;
    esac
  done < <(git -C "$ROOT" log --no-merges --format=%s "$range" 2>/dev/null)

  out="## $stage — unreleased since ${latest:-the beginning} ($(date +%Y-%m-%d))"$'\n'
  [ -n "$feats" ] && out="$out"$'\n'"### Features"$'\n'"$feats"
  [ -n "$fixes" ] && out="$out"$'\n'"### Fixes"$'\n'"$fixes"
  [ -n "$other" ] && out="$out"$'\n'"### Other"$'\n'"$other"
  [ $n = 0 ] && out="$out"$'\n'"_No changes._"$'\n'

  section "Release notes · $stage" "$n commit(s) in $range"
  printf '%s\n' "$out" | sed -e "s/^## .*/  ${BOLD}&${RST}/" -e "s/^### .*/  ${C_ACC2}&${RST}/" -e 's/^- /    • /' -e 's/^_/  _/'
  mkdir -p "$ROOT/.narbit"
  printf '%s' "$out" >"$ROOT/.narbit/release-notes-$stage.md"
  printf '\n'
  ok "Saved to .narbit/release-notes-$stage.md"
  if command -v pbcopy >/dev/null 2>&1; then
    printf '%s' "$out" | pbcopy && ok "Copied to clipboard (markdown)"
  fi
}

# ── Branches ─────────────────────────────────────────────────────────────────
act_branch_new() {
  local type name slug b style
  pick_one "New branch · type" "branches start from the latest origin/dev" \
    "feat|feat|new feature" \
    "fix|fix|bug fix" \
    "refactor|refactor|no behaviour change" \
    "chore|chore|tooling, deps, config" \
    "hotfix|hotfix|urgent production fix" || return 1
  type=$PICK
  prompt_input name "Branch name (a few words, e.g. otc history filters)" ""
  slug="$(printf '%s' "$name" | tr '[:upper:]' '[:lower:]' | sed -E 's/[^a-z0-9]+/-/g; s/^-+//; s/-+$//')"
  if [ -z "$slug" ]; then
    term_leave
    err "Branch name is empty"
    return 1
  fi
  if [ "$BRANCH_STYLE" = dash ]; then
    pick_one "New branch · naming" "both styles are used in this repo" \
      "dash|dev-$type-$slug" "slash|$type/$slug" || return 1
  else
    pick_one "New branch · naming" "both styles are used in this repo" \
      "slash|$type/$slug" "dash|dev-$type-$slug" || return 1
  fi
  style=$PICK
  BRANCH_STYLE=$style
  modes_save
  if [ "$style" = dash ]; then b="dev-$type-$slug"; else b="$type/$slug"; fi

  section "New branch" "$b from origin/dev"
  if git -C "$ROOT" rev-parse -q --verify "refs/heads/$b" >/dev/null; then
    err "Branch $b already exists — git switch $b"
    return 1
  fi
  git_dirty && info "Your uncommitted changes come along to the new branch"
  spin "Fetch origin/dev" "$LOG_DIR/git-fetch.log" git fetch origin dev || return 1
  # --no-track: a plain `git push` should go to origin/$b, not to dev.
  run "Create $b" git switch --no-track -c "$b" origin/dev || return 1
  hint "When ready: Git → Create merge request"
  refresh_git_info
}

act_branch_sync() {
  local branch behind
  branch="$(current_branch)"
  if git_dirty; then
    term_leave
    err "You have uncommitted changes — commit or stash them before syncing"
    return 1
  fi
  if [ "$branch" = dev ]; then
    section "Sync dev" "fast-forward to origin/dev"
    spin "Fetch origin/dev" "$LOG_DIR/git-fetch.log" git fetch origin dev || return 1
    run "Fast-forward dev" git merge --ff-only origin/dev
    return
  fi
  busy "Sync with dev" "Fetching origin/dev…" git -C "$ROOT" fetch -q origin dev
  behind="$(git -C "$ROOT" rev-list --count "HEAD..origin/dev" 2>/dev/null)"
  if [ "${behind:-0}" = 0 ]; then
    section "Sync with dev" "$branch"
    ok "$branch already has everything from origin/dev"
    return 0
  fi
  pick_one "Sync $branch with dev" "$behind new commit(s) on origin/dev" \
    "merge|Merge origin/dev|safe for branches you already pushed" \
    "rebase|Rebase onto origin/dev|linear history · needs force-push if pushed" || return 1
  section "Sync with dev" "$branch ← $behind commit(s)"
  print_commits "HEAD..origin/dev" 10
  if [ "$PICK" = merge ]; then
    run "Merge origin/dev" git merge --no-edit origin/dev ||
      { hint "Resolve the conflicts, then: git add … && git merge --continue  (or git merge --abort)"; return 1; }
  else
    run "Rebase onto origin/dev" git rebase origin/dev ||
      { hint "Resolve the conflicts, then: git add … && git rebase --continue  (or git rebase --abort)"; return 1; }
    hint "If $branch was already pushed: git push --force-with-lease"
  fi
  refresh_git_info
}

act_branch_prune() {
  local current b keep list=() gone
  current="$(current_branch)"
  section "Clean merged branches" "local branches already merged into origin/dev"
  spin "Fetch and prune origin" "$LOG_DIR/git-fetch.log" git fetch --prune origin || return 1
  # Branches checked out in any worktree can't be deleted.
  keep=" dev main beta $current $(git -C "$ROOT" worktree list --porcelain | sed -n 's#^branch refs/heads/##p' | tr '\n' ' ') "
  while IFS= read -r b; do
    case "$keep" in *" $b "*) continue ;; esac
    list[${#list[@]}]="$b"
  done < <(git -C "$ROOT" branch --format='%(refname:short)' --merged origin/dev)
  gone="$(git -C "$ROOT" for-each-ref --format='%(refname:short) %(upstream:track)' refs/heads | grep -c '\[gone\]')"
  if [ ${#list[@]} = 0 ]; then
    ok "No merged local branches to delete"
  else
    for b in "${list[@]}"; do printf '    %s•%s %s\n' "$C_MUTED" "$RST" "$b"; done
    printf '\n'
    if confirm "Delete these ${#list[@]} merged branch(es)?"; then
      for b in "${list[@]}"; do
        git -C "$ROOT" branch -d "$b" >/dev/null 2>&1 && ok "deleted $b" || warn "kept $b (git refused)"
      done
    fi
  fi
  [ "${gone:-0}" -gt 0 ] && hint "$gone branch(es) track a deleted remote branch (squash-merged?) — review with: git branch -vv | grep gone"
  return 0
}
