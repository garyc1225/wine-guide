import { html, clear } from "../svg.js";

export function renderSoon(root, { i18n }) {
  const draw = () => {
    clear(root).append(
      html("section", { class: "soon" }, [
        html("h2", { text: i18n.ui("soon.title") }),
        html("p", { text: i18n.ui("soon.body") }),
      ])
    );
  };
  draw();
  return { update: draw, destroy() {} };
}
