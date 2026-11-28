// Minimal SVG/HTML element builder used by chart and UI modules.
const SVG_NS = "http://www.w3.org/2000/svg";

export function svg(tag, attrs = {}, children = []) {
  return build(document.createElementNS(SVG_NS, tag), attrs, children);
}

export function html(tag, attrs = {}, children = []) {
  return build(document.createElement(tag), attrs, children);
}

// Returns the string to set for attribute k with value v, or null to skip.
// null/false skipped; true → ""; aria-* booleans → "true"/"false".
export function attrValue(k, v) {
  if (v == null) return null;
  if (k.startsWith("aria-") && typeof v === "boolean") return String(v);
  if (v === false) return null;
  if (v === true) return "";
  return String(v);
}

// Attributes: null/false skipped; true → ""; aria-* booleans → "true"/"false"; onX → event listener.
function build(node, attrs, children) {
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith("on") && typeof v === "function") {
      node.addEventListener(k.slice(2).toLowerCase(), v);
    } else if (k === "text") {
      node.textContent = v;
    } else {
      const val = attrValue(k, v);
      if (val !== null) node.setAttribute(k, val);
    }
  }
  for (const c of [].concat(children).flat(Infinity)) {
    if (c == null || c === false) continue;
    node.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return node;
}

export function clear(node) {
  while (node.firstChild) node.firstChild.remove();
  return node;
}
