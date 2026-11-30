# Overlay KEY=VALUE lines from a secrets file onto a base env file.
# Secrets win. Safe to source from other scripts.
overlay_env_secrets() {
  base=$1
  secrets=$2
  dest=$3
  tmp=$(mktemp "${TMPDIR:-/tmp}/voy-env.XXXXXX")
  awk '
    FNR == NR {
      if ($0 ~ /^[A-Za-z_][A-Za-z0-9_]*=/) {
        key = substr($0, 1, index($0, "=") - 1)
        secret[key] = $0
        order[++n] = key
      }
      next
    }
    /^[A-Za-z_][A-Za-z0-9_]*=/ {
      key = substr($0, 1, index($0, "=") - 1)
      if (key in secret) {
        next
      }
    }
    { print }
    END {
      for (i = 1; i <= n; i++) {
        print secret[order[i]]
      }
    }
  ' "$secrets" "$base" > "$tmp"
  mv "$tmp" "$dest"
}
