#!/usr/bin/env bash
set -euo pipefail

# ------------------------------------------------------------
# Ollama + Modelle fuer SafeGuard und DomainGuard installieren
# ------------------------------------------------------------
#
# Standardmodelle:
#   SafeGuard:   llama-guard3:8b
#   DomainGuard: llama3.1:8b
#
# Du kannst die Modelle beim Ausfuehren ueberschreiben:
#
#   SAFEGUARD_MODEL="llama-guard3:8b" DOMAIN_GUARD_MODEL="llama3.1:8b" ./install_ollama_models.sh
#
# Optional kannst du auch das Embedding-Modell fuer RAG mitladen:
#
#   PULL_EMBEDDING=true ./install_ollama_models.sh
#
# ------------------------------------------------------------

SAFEGUARD_MODEL="${SAFEGUARD_MODEL:-llama-guard3:8b}"
DOMAIN_GUARD_MODEL="${DOMAIN_GUARD_MODEL:-llama3.1:8b}"
EMBEDDING_MODEL="${EMBEDDING_MODEL:-nomic-embed-text}"
PULL_EMBEDDING="${PULL_EMBEDDING:-false}"

echo "=========================================="
echo "Ollama Setup fuer SafeGuard / DomainGuard"
echo "=========================================="
echo "SafeGuard-Modell:   ${SAFEGUARD_MODEL}"
echo "DomainGuard-Modell: ${DOMAIN_GUARD_MODEL}"
echo "Embedding-Modell:   ${EMBEDDING_MODEL} (PULL_EMBEDDING=${PULL_EMBEDDING})"
echo

command_exists() {
  command -v "$1" >/dev/null 2>&1
}

install_zstd() {
  if command_exists zstd; then
    echo "[OK] zstd ist bereits installiert."
    return
  fi

  echo "[INFO] zstd fehlt. Installation wird versucht ..."

  if command_exists apt-get; then
    sudo apt-get update
    sudo apt-get install -y zstd
  elif command_exists dnf; then
    sudo dnf install -y zstd
  elif command_exists yum; then
    sudo yum install -y zstd
  elif command_exists pacman; then
    sudo pacman -Sy --noconfirm zstd
  else
    echo "[FEHLER] Kein unterstuetzter Paketmanager gefunden."
    echo "Bitte zstd manuell installieren und das Skript erneut ausfuehren."
    exit 1
  fi

  echo "[OK] zstd wurde installiert."
}

install_ollama() {
  if command_exists ollama; then
    echo "[OK] Ollama ist bereits installiert."
    ollama --version || true
    return
  fi

  echo "[INFO] Ollama wird installiert ..."
  curl -fsSL https://ollama.com/install.sh | sh

  echo "[OK] Ollama wurde installiert."
}

start_ollama() {
  echo "[INFO] Ollama-Service wird gestartet/geprueft ..."

  if command_exists systemctl; then
    sudo systemctl enable ollama >/dev/null 2>&1 || true
    sudo systemctl start ollama >/dev/null 2>&1 || true
  fi

  if ! curl -fsS http://127.0.0.1:11434/api/tags >/dev/null 2>&1; then
    echo "[INFO] Starte Ollama im Hintergrund ..."
    nohup ollama serve >/tmp/ollama.log 2>&1 &
    sleep 3
  fi

  if curl -fsS http://127.0.0.1:11434/api/tags >/dev/null 2>&1; then
    echo "[OK] Ollama laeuft."
  else
    echo "[FEHLER] Ollama konnte nicht gestartet werden."
    echo "Pruefe Logs mit:"
    echo "  journalctl -u ollama -n 100 --no-pager"
    echo "oder:"
    echo "  cat /tmp/ollama.log"
    exit 1
  fi
}

pull_model() {
  local model="$1"

  echo
  echo "[INFO] Lade Modell: ${model}"
  ollama pull "${model}"
  echo "[OK] Modell geladen: ${model}"
}

main() {
  install_zstd
  install_ollama
  start_ollama

  pull_model "${SAFEGUARD_MODEL}"
  pull_model "${DOMAIN_GUARD_MODEL}"

  if [[ "${PULL_EMBEDDING}" == "true" ]]; then
    pull_model "${EMBEDDING_MODEL}"
  fi

  echo
  echo "=========================================="
  echo "[FERTIG] Installation abgeschlossen."
  echo "=========================================="
  echo
  echo "Installierte Modelle:"
  ollama list
  echo
  echo "Hinweis:"
  echo "Wenn dein DomainGuard ein anderes Modell nutzt, starte das Skript so:"
  echo "  DOMAIN_GUARD_MODEL=\"dein-modellname\" ./install_ollama_models.sh"
}

main "$@"