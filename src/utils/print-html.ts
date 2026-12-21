/** Prints a whole HTML document through a hidden frame, so the page itself isn't printed. */
export function printHtml(html: string): void {
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;";
  document.body.appendChild(frame);
  const doc = frame.contentDocument;
  if (!doc || !frame.contentWindow) {
    frame.remove();
    return;
  }
  doc.open();
  doc.write(html);
  doc.close();
  const cleanup = () => setTimeout(() => frame.remove(), 1000);
  frame.contentWindow.addEventListener("afterprint", cleanup, { once: true });
  const print = () => {
    frame.contentWindow?.focus();
    frame.contentWindow?.print();
    setTimeout(cleanup, 60_000);
  };
  // Wait for the logo, but never longer than two seconds; then give the frame a moment to lay out.
  const pictures = [...doc.images].filter((image) => !image.complete);
  const loaded = Promise.all(pictures.map((image) => new Promise((done) => (image.onload = image.onerror = done))));
  void Promise.race([loaded, new Promise((done) => setTimeout(done, 2000))]).then(() => setTimeout(print, 50));
}
