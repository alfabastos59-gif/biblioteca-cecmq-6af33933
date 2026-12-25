export const ECHO_COOLDOWN_MS = 500;
// Recognition starts only after the user enables the microphone. The name is optional.
export function voiceQuestion(text: string) {
  return text.trim().replace(/^(?:quitério|quiterio|kiterio|quiteria)\b[\s,.!?]*/i, '').trim() || null;
}