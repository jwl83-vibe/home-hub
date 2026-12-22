/* @font-face is ignored inside a shadow root, so add Inter to the document once. The font file
 * sits beside the built card, wherever that is (HACS or /local). */
if (!window.__homeHubFont) {
  window.__homeHubFont = true;
  const inter = new FontFace("Inter", `url(${new URL("InterVariable.woff2", import.meta.url)})`, {
    weight: "100 900",
    display: "swap",
  });
  document.fonts.add(inter);
  inter.load().catch(() => {}); // the system font is the fallback
}
