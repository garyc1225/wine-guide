// Rebuild a subtree without losing keyboard/VoiceOver focus: elements carry data-key.
export function withFocusKept(root, rebuild) {
  const a = document.activeElement;
  const key = a && root.contains(a) ? a.getAttribute("data-key") : null;
  rebuild();
  if (key) root.querySelector(`[data-key="${CSS.escape(key)}"]`)?.focus({ preventScroll: true });
}
