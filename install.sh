#!/usr/bin/env bash
set -e

PNPM_HOME="${PNPM_HOME:-$HOME/.local/share/pnpm}"

# ── Build ─────────────────────────────────────────────────────────────────────
echo "Building..."
pnpm build

# ── Ensure PNPM_HOME exists ───────────────────────────────────────────────────
mkdir -p "$PNPM_HOME"

# ── Setup pnpm global dir & PATH per shell ────────────────────────────────────
setup_bash_zsh() {
  local rc="$1"
  [[ -f "$rc" ]] || return
  if ! grep -q 'PNPM_HOME' "$rc"; then
    cat >> "$rc" <<EOF

export PNPM_HOME="$PNPM_HOME"
case ":\$PATH:" in
  *":\$PNPM_HOME:"*) ;;
  *) export PATH="\$PNPM_HOME:\$PATH" ;;
esac
EOF
    echo "Updated $rc"
  fi
}

setup_fish() {
  local fish_config_dir="${XDG_CONFIG_HOME:-$HOME/.config}/fish"
  local conf_d="$fish_config_dir/conf.d"
  mkdir -p "$conf_d"
  local fish_file="$conf_d/pnpm.fish"
  if [[ ! -f "$fish_file" ]]; then
    cat > "$fish_file" <<EOF
set -gx PNPM_HOME "$PNPM_HOME"
fish_add_path "\$PNPM_HOME"
EOF
    echo "Created $fish_file"
  fi
}

setup_bash_zsh "$HOME/.bashrc"
setup_bash_zsh "$HOME/.zshrc"
setup_fish

# ── Link globally ─────────────────────────────────────────────────────────────
export PATH="$PNPM_HOME:$PATH"
pnpm link --global

echo ""
echo "commiter installed! Restart your shell or run:"
echo "  bash/zsh → source ~/.bashrc / source ~/.zshrc"
echo "  fish     → source ~/.config/fish/conf.d/pnpm.fish"
