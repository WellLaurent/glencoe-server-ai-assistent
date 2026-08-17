const OLLAMA_API_URL = process.env.OLLAMA_API_URL || 'http://localhost:11434/api/chat';
const SAFEGUARD_MODEL = process.env.SAFEGUARD_MODEL || 'llama-guard3:8b';
const SAFEGUARD_RIGEL_MODEL = process.env.SAFEGUARD_RIGEL_MODEL || SAFEGUARD_MODEL;

module.exports = { OLLAMA_API_URL, SAFEGUARD_MODEL, SAFEGUARD_RIGEL_MODEL };
