(() => {
  function openEntityDetails() {
    const target = document.getElementById(location.hash.slice(1));
    const details = target?.closest("details");
    if (details) details.open = true;
  }

  async function downloadDiagram(svg, background, filename) {
    const copy = svg.cloneNode(true);
    const { width, height } = svg.viewBox.baseVal;
    copy.removeAttribute("style");
    copy.setAttribute("width", width);
    copy.setAttribute("height", height);

    // The rasterizer loads the SVG by itself, without the page's stylesheet.
    const presentation = [
      "fill", "stroke", "stroke-width", "stroke-dasharray", "stroke-linecap",
      "stroke-linejoin", "paint-order", "text-anchor", "dominant-baseline",
      "font-family", "font-size", "font-weight", "letter-spacing",
      "text-decoration-line", "text-underline-offset"
    ];
    const elements = svg.querySelectorAll("circle, ellipse, line, path, polygon, rect, text");
    const copies = copy.querySelectorAll("circle, ellipse, line, path, polygon, rect, text");
    elements.forEach((element, index) => {
      const style = getComputedStyle(element);
      for (const property of presentation) {
        copies[index].style.setProperty(property, style.getPropertyValue(property));
      }
    });
    copy.querySelectorAll("a[href]").forEach(link => link.removeAttribute("href"));

    const source = new XMLSerializer().serializeToString(copy);
    const imageURL = URL.createObjectURL(new Blob([source], { type: "image/svg+xml;charset=utf-8" }));
    try {
      const image = new Image();
      image.src = imageURL;
      await image.decode();

      const scale = Math.max(1, 2400 / width);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas unavailable");
      context.fillStyle = background;
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);

      const png = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
      if (!png) throw new Error("PNG encoding failed");
      const url = URL.createObjectURL(png);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } finally {
      URL.revokeObjectURL(imageURL);
    }
  }

  function initializeGlobalView() {
    const viewport = document.querySelector(".global-canvas");
    const svg = viewport?.querySelector("svg");
    const controls = document.querySelector(".global-controls");
    const readout = controls?.querySelector("output");
    const zoomOut = controls?.querySelector('[data-zoom="out"]');
    const zoomIn = controls?.querySelector('[data-zoom="in"]');
    const save = controls?.querySelector("[data-download]");
    const hint = document.querySelector("#global-hint");
    const status = document.querySelector("#download-status");
    if (!viewport || !svg || !controls || !readout || !zoomOut || !zoomIn || !save || !hint || !status) return;

    const { width, height } = svg.viewBox.baseVal;
    const fitScale = () => {
      const availableWidth = viewport.getBoundingClientRect().width - 2 * viewport.clientLeft;
      const minimumWidth = parseFloat(getComputedStyle(svg).minWidth) || 0;
      return Math.max(availableWidth, minimumWidth) / width;
    };
    const maxScale = 1.6;
    let scale = fitScale();
    let fitted = true;
    let drag;
    let suppressClick = false;

    const zoom = (request, fit = false) => {
      const frame = viewport.getBoundingClientRect();
      const previous = svg.getBoundingClientRect();
      const frameX = frame.left + viewport.clientLeft + viewport.clientWidth / 2;
      const frameY = frame.top + viewport.clientTop + viewport.clientHeight / 2;
      const centerX = (frameX - previous.left) / previous.width;
      const centerY = (frameY - previous.top) / previous.height;
      const minimum = fitScale();
      scale = Math.max(minimum, Math.min(maxScale, request));
      fitted = fit || scale === minimum;
      viewport.style.setProperty("--global-fit-height", `${height * minimum + 2 * viewport.clientTop}px`);
      viewport.toggleAttribute("data-pan", !fitted);
      svg.style.width = fitted ? "" : `${width * scale}px`;
      const next = svg.getBoundingClientRect();
      viewport.scrollLeft = fitted ? 0 : viewport.scrollLeft + next.left + centerX * next.width - (frame.left + viewport.clientLeft + viewport.clientWidth / 2);
      viewport.scrollTop = fitted ? 0 : viewport.scrollTop + next.top + centerY * next.height - (frame.top + viewport.clientTop + viewport.clientHeight / 2);
      readout.value = `${Math.round(scale * 100)} %`;
      zoomOut.disabled = fitted;
      zoomIn.disabled = scale >= maxScale;
    };

    zoom(scale, true);
    controls.hidden = false;
    hint.hidden = false;

    controls.addEventListener("click", ({ target }) => {
      if (!(target instanceof Element)) return;
      const button = target.closest("button[data-zoom]");
      switch (button?.dataset.zoom) {
        case "in": zoom(scale * 1.35); break;
        case "out": zoom(scale / 1.35); break;
        case "fit": zoom(fitScale(), true); break;
        case "actual": zoom(1); break;
      }
    });

    let lastWidth = viewport.getBoundingClientRect().width;
    new ResizeObserver(() => {
      const currentWidth = viewport.getBoundingClientRect().width;
      if (currentWidth === lastWidth) return;
      lastWidth = currentWidth;
      zoom(fitted ? fitScale() : scale, fitted);
    }).observe(viewport, { box: "border-box" });

    save.addEventListener("click", async () => {
      save.disabled = true;
      status.textContent = "Preparando la imagen…";
      try {
        await downloadDiagram(svg, getComputedStyle(viewport).backgroundColor, save.dataset.download);
        status.textContent = "";
      } catch {
        status.textContent = "No se pudo generar el PNG. Vuelve a intentarlo.";
      } finally {
        save.disabled = false;
      }
    });

    viewport.addEventListener("dragstart", event => event.preventDefault());

    viewport.addEventListener("pointerdown", event => {
      if (fitted || event.button !== 0 || event.pointerType === "touch") return;
      suppressClick = false;
      drag = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        left: viewport.scrollLeft,
        top: viewport.scrollTop
      };
    });

    viewport.addEventListener("pointermove", event => {
      if (drag?.id !== event.pointerId || event.buttons !== 1) return;
      const x = event.clientX - drag.x;
      const y = event.clientY - drag.y;
      if (!suppressClick && Math.hypot(x, y) < 5) return;
      suppressClick = true;
      if (!viewport.hasPointerCapture(event.pointerId)) viewport.setPointerCapture(event.pointerId);
      viewport.setAttribute("data-dragging", "");
      viewport.scrollLeft = drag.left - x;
      viewport.scrollTop = drag.top - y;
      event.preventDefault();
    });

    for (const eventName of ["pointerup", "pointercancel", "lostpointercapture"]) {
      viewport.addEventListener(eventName, () => {
        drag = undefined;
        viewport.removeAttribute("data-dragging");
      });
    }

    viewport.addEventListener("click", event => {
      if (suppressClick && event.detail > 0) event.preventDefault();
      suppressClick = false;
    }, true);
  }

  window.addEventListener("hashchange", openEntityDetails);
  openEntityDetails();
  initializeGlobalView();
})();
