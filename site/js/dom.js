// One small helper for building elements, shared by every view.
//   attrs: class sets the class name; on<event> with a function adds a listener;
//   true sets an empty attribute; false, null and undefined leave it out.
//   children: nodes or strings, nested arrays allowed; null and false are skipped.
export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    if (k === 'class') node.className = v;
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v === true ? '' : v);
  }
  node.append(...children.flat(Infinity).filter((c) => c != null && c !== false));
  return node;
}
