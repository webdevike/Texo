import type { CheckName, QualityBox, QualityIssue } from './types.ts';

export interface MeasureOptions {
  checks: readonly CheckName[];
  scope: string | null;
  spacingScale: readonly number[] | null;
}

/**
 * Runs inside the page (Playwright serializes it), so it must stay self-contained: no imports, no helpers
 * from module scope, nothing a transpiler would rewrite into a shared helper.
 */
export function measure(opts: MeasureOptions): QualityIssue[] {
  type RGBA = { r: number; g: number; b: number; a: number };
  type Edges = { l: number; t: number; r: number; b: number };

  const de = document.documentElement;
  const body = document.body;
  const issues: QualityIssue[] = [];
  const on = (c: CheckName) => opts.checks.includes(c);

  // ---- spacing scale (read before anything is cached: the probe touches the DOM) ----
  let scale: { name: string; px: number }[] = [];
  if (on('spacing')) {
    if (opts.spacingScale)
      scale = opts.spacingScale.map((px) => ({ name: `${px}px`, px }));
    else {
      const rootStyle = getComputedStyle(de);
      const names = new Set(['2xs', 'xs', 'sm', 'md', 'lg', 'xl']);
      for (let i = 0; i < rootStyle.length; i++) {
        const p = rootStyle[i];
        if (p.startsWith('--mantine-spacing-'))
          names.add(p.slice('--mantine-spacing-'.length));
      }
      const probe = document.createElement('div');
      probe.style.cssText =
        'position:absolute;visibility:hidden;height:0;left:0;top:0';
      de.appendChild(probe);
      const resolve = (value: string) => {
        probe.style.width = value;
        return probe.getBoundingClientRect().width;
      };
      for (const name of names)
        if (rootStyle.getPropertyValue(`--mantine-spacing-${name}`).trim())
          scale.push({ name, px: resolve(`var(--mantine-spacing-${name})`) });
      if (scale.length && !scale.some((s) => s.name === '2xs'))
        scale.push({ name: '2xs', px: resolve('0.25rem') });
      probe.remove();
      if (scale.length) scale.push({ name: '0', px: 0 });
    }
    scale.sort((a, b) => a.px - b.px);
  }

  // ---- caches ----
  const styleMemo = new Map<Element, CSSStyleDeclaration>();
  const cs = (el: Element) => {
    let s = styleMemo.get(el);
    if (!s) styleMemo.set(el, (s = getComputedStyle(el)));
    return s;
  };
  const rectMemo = new Map<Element, DOMRect>();
  const rect = (el: Element) => {
    let r = rectMemo.get(el);
    if (!r) rectMemo.set(el, (r = el.getBoundingClientRect()));
    return r;
  };
  const memo = <T>(fn: (el: Element) => T) => {
    const m = new Map<Element, T>();
    return (el: Element): T => {
      if (m.has(el)) return m.get(el) as T;
      const v = fn(el);
      m.set(el, v);
      return v;
    };
  };
  const r1 = (n: number) => Math.round(n * 10) / 10;
  const sx = window.scrollX;
  const sy = window.scrollY;
  const pageBox = (e: Edges): QualityBox => ({
    x: r1(e.l + sx),
    y: r1(e.t + sy),
    width: r1(e.r - e.l),
    height: r1(e.b - e.t),
  });
  const edges = (r: DOMRect): Edges => ({
    l: r.left,
    t: r.top,
    r: r.right,
    b: r.bottom,
  });
  const INF: Edges = { l: -1e7, t: -1e7, r: 1e7, b: 1e7 };

  // ---- selectors ----
  const stableClass = (c: string) =>
    c.length <= 40 &&
    /^[A-Za-z][\w-]*$/.test(c) &&
    !/^m_[0-9a-f]+$|^(css|sc|emotion|jsx)-|\d{3,}/.test(c);
  const stableId = (id: string) =>
    /^[A-Za-z][\w-]*$/.test(id) &&
    !/^(mantine|radix|headlessui|react-aria|rc)[-_]|\d{3,}/.test(id);
  const seg = (e: Element) => {
    if (e === body) return 'body';
    let s = e.tagName.toLowerCase();
    s += [...e.classList]
      .filter(stableClass)
      .slice(0, 2)
      .map((c) => `.${CSS.escape(c)}`)
      .join('');
    const p = e.parentElement;
    if (p) {
      const same = [...p.children].filter((k) => k.tagName === e.tagName);
      if (same.length > 1) s += `:nth-of-type(${same.indexOf(e) + 1})`;
    }
    return s;
  };
  const selector = memo((el: Element) => {
    if (el === de) return 'html';
    const parts: string[] = [];
    for (let e: Element | null = el; e && e !== de; e = e.parentElement) {
      if (
        e.id &&
        stableId(e.id) &&
        document.querySelectorAll(`#${CSS.escape(e.id)}`).length === 1
      ) {
        parts.unshift(`#${CSS.escape(e.id)}`);
        break;
      }
      parts.unshift(seg(e));
      if (
        e === body ||
        document.querySelectorAll(parts.join(' > ')).length === 1
      )
        break;
    }
    return parts.join(' > ');
  });
  const snippet = (el: Element) => {
    const t = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
    return t ? (t.length > 60 ? `${t.slice(0, 59)}...` : t) : undefined;
  };
  const report = (
    check: CheckName,
    severity: QualityIssue['severity'],
    el: Element,
    detail: string,
    box?: Edges,
  ) => {
    const text = snippet(el);
    issues.push({
      check,
      severity,
      selector: selector(el),
      ...(text ? { text } : {}),
      detail,
      box: pageBox(box ?? edges(rect(el))),
    });
  };

  // ---- visibility and layering ----
  // The clip box a parent imposes on its children: its own overflow plus its ancestors'.
  const childClip = memo((p: Element): Edges => {
    if (p === de || p === body) return INF; // page-level overflow is the horizontal-overflow check's business
    const s = cs(p);
    let c =
      s.position === 'fixed' || !p.parentElement
        ? INF
        : childClip(p.parentElement);
    if (
      s.display !== 'contents' &&
      (s.overflowX !== 'visible' || s.overflowY !== 'visible')
    ) {
      const r = rect(p);
      const x = s.overflowX !== 'visible';
      const y = s.overflowY !== 'visible';
      c = {
        l: x ? Math.max(c.l, r.left) : c.l,
        r: x ? Math.min(c.r, r.right) : c.r,
        t: y ? Math.max(c.t, r.top) : c.t,
        b: y ? Math.min(c.b, r.bottom) : c.b,
      };
    }
    return c;
  });
  const clipFor = (el: Element) =>
    cs(el).position === 'fixed' || !el.parentElement
      ? INF
      : childClip(el.parentElement);
  const intersect = (a: Edges, b: Edges): Edges => ({
    l: Math.max(a.l, b.l),
    t: Math.max(a.t, b.t),
    r: Math.min(a.r, b.r),
    b: Math.min(a.b, b.b),
  });
  const faded = memo(
    (el: Element): boolean =>
      +cs(el).opacity < 0.05 || (!!el.parentElement && faded(el.parentElement)),
  );
  const srOnly = (s: CSSStyleDeclaration) =>
    /rect\(0(px)?,? 0|rect\(1px,? 1px|inset\(50%/.test(
      `${s.clip} ${s.clipPath}`,
    );
  const shown = memo((el: Element): boolean => {
    const s = cs(el);
    if (
      s.display === 'none' ||
      s.display === 'contents' ||
      s.visibility !== 'visible' ||
      srOnly(s) ||
      faded(el)
    )
      return false;
    const r = rect(el);
    if (r.width < 1 || r.height < 1 || (r.width <= 1 && r.height <= 1))
      return false;
    const v = intersect(edges(r), clipFor(el));
    return v.r - v.l >= 1 && v.b - v.t >= 1;
  });
  const decorative = (el: Element) =>
    cs(el).pointerEvents === 'none' ||
    !!el.closest('[aria-hidden="true"],[inert]');
  // Shapes inside an SVG (chart internals, icon paths) are drawn on purpose; only the svg itself is a box.
  const inSvg = (el: Element) =>
    el instanceof SVGElement && el.ownerSVGElement !== null;
  // The overlay layer an element paints in: its nearest absolute/fixed ancestor-or-self (popovers, input
  // sections, Overlay, LoadingOverlay, badges pinned to a corner), or null for normal flow.
  const layer = memo((el: Element): Element | null => {
    if (/absolute|fixed/.test(cs(el).position)) return el;
    return el.parentElement && el.parentElement !== de
      ? layer(el.parentElement)
      : null;
  });
  const stuck = memo(
    (el: Element): boolean =>
      cs(el).position === 'sticky' ||
      (!!el.parentElement &&
        el.parentElement !== de &&
        stuck(el.parentElement)),
  );
  const SIDES = ['top', 'right', 'bottom', 'left'] as const;
  // Negative margins and transforms stack boxes on purpose (avatar groups, overlapping cards).
  const pulled = memo((el: Element): boolean => {
    if (el === body || el === de) return false;
    const s = cs(el);
    if (SIDES.some((k) => parseFloat(s.getPropertyValue(`margin-${k}`)) < -0.5))
      return true;
    if (s.transform !== 'none' && s.transform !== 'matrix(1, 0, 0, 1, 0, 0)')
      return true;
    return !!el.parentElement && pulled(el.parentElement);
  });
  const blockOwner = memo((el: Element): Element => {
    const d = cs(el).display;
    if (
      (d !== 'inline' && d !== 'contents') ||
      !el.parentElement ||
      el === body
    )
      return el;
    return blockOwner(el.parentElement);
  });
  const disabled = (el: Element) =>
    !!el.closest(
      ':disabled,[aria-disabled="true"],[data-disabled]:not([data-disabled="false"])',
    );
  const autoMargin = (el: Element, side: string) =>
    String(el.computedStyleMap().get(`margin-${side}`)) === 'auto';

  // ---- text ----
  const range = document.createRange();
  const textRects = (n: Node) => {
    range.selectNodeContents(n);
    return [...range.getClientRects()].filter(
      (r) => r.width > 0.5 && r.height > 0.5,
    );
  };
  const textNodes = (el: Element) =>
    [...el.childNodes].filter(
      (n) => n.nodeType === Node.TEXT_NODE && !!n.textContent?.trim(),
    );

  // ---- colors ----
  let ctx: CanvasRenderingContext2D | null = null;
  const viaCanvas = (str: string): RGBA | null => {
    if (!ctx) {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 1;
      ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return null;
    }
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = 'rgba(0, 0, 0, 0)';
    ctx.fillStyle = str;
    ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    return { r: d[0], g: d[1], b: d[2], a: d[3] / 255 };
  };
  const channel = (v: string, max: number) =>
    v === 'none'
      ? 0
      : v.endsWith('%')
        ? (parseFloat(v) / 100) * max
        : parseFloat(v);
  const alpha = (v: string | undefined) =>
    v === undefined ? 1 : v.endsWith('%') ? parseFloat(v) / 100 : parseFloat(v);
  const parseColor = (raw: string): RGBA | null => {
    const str = raw.trim();
    if (!str || str === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
    let m = /^rgba?\(([^)]*)\)$/i.exec(str);
    if (m) {
      const p = m[1].split(/[\s,/]+/).filter(Boolean);
      return {
        r: channel(p[0], 255),
        g: channel(p[1], 255),
        b: channel(p[2], 255),
        a: alpha(p[3]),
      };
    }
    // Chrome serializes color-mix() and other modern colors as `color(srgb r g b / a)` with 0..1 channels.
    m = /^color\(srgb\s+([^)]*)\)$/i.exec(str);
    if (m) {
      const p = m[1].split(/[\s/]+/).filter(Boolean);
      return {
        r: channel(p[0], 1) * 255,
        g: channel(p[1], 1) * 255,
        b: channel(p[2], 1) * 255,
        a: alpha(p[3]),
      };
    }
    return viaCanvas(str);
  };
  const colorsIn = (image: string) =>
    (
      image.match(
        /(rgba?|color|hsla?|hwb|lab|lch|oklab|oklch)\([^()]*\)|#[0-9a-f]{3,8}\b/gi,
      ) ?? []
    )
      .map(parseColor)
      .filter((c): c is RGBA => !!c);
  const over = (top: RGBA, under: RGBA): RGBA => ({
    r: top.r * top.a + under.r * (1 - top.a),
    g: top.g * top.a + under.g * (1 - top.a),
    b: top.b * top.a + under.b * (1 - top.a),
    a: 1,
  });
  const luminance = (c: RGBA) => {
    const lin = (v: number) => {
      const s = v / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
  };
  const ratio = (a: RGBA, b: RGBA) => {
    const la = luminance(a);
    const lb = luminance(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  };
  const hex = (c: RGBA) =>
    `#${[c.r, c.g, c.b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
  const opacity = memo(
    (el: Element): number =>
      +cs(el).opacity * (el.parentElement ? opacity(el.parentElement) : 1),
  );
  // Every background the text may sit on, from the element's ancestors (gradients give one per color stop).
  // null means an image is underneath and contrast cannot be measured from styles.
  const backgrounds = memo((el: Element): RGBA[] | null => {
    const layers: RGBA[][] = [];
    for (let a: Element | null = el; a; a = a.parentElement) {
      const s = cs(a);
      if (s.backgroundImage !== 'none') {
        const stops = colorsIn(s.backgroundImage);
        if (
          /url\(|image-set\(|element\(/.test(s.backgroundImage) ||
          !stops.length
        )
          return null;
        layers.push(stops);
        if (stops.every((c) => c.a >= 0.999)) break;
      }
      const bg = parseColor(s.backgroundColor);
      if (bg && bg.a > 0) {
        layers.push([bg]);
        if (bg.a >= 0.999) break;
      }
    }
    let result: RGBA[] = [{ r: 255, g: 255, b: 255, a: 1 }]; // the canvas is white unless something paints it
    for (let i = layers.length - 1; i >= 0; i--)
      result = result
        .flatMap((under) => layers[i].map((top) => over(top, under)))
        .slice(0, 64);
    return result;
  });

  // ---- elements in scope ----
  const root = opts.scope ? document.querySelector(opts.scope) : body;
  const all: Element[] = root ? [root, ...root.querySelectorAll('*')] : [];
  const INTERACTIVE =
    'a[href],button,input:not([type="hidden"]),select,textarea,summary,[role="button"],[role="link"],[role="checkbox"],[role="radio"],[role="switch"],[role="tab"],[role="menuitem"],[role="option"],[role="slider"],[contenteditable=""],[contenteditable="true"]';
  const TARGETS = `${INTERACTIVE},[tabindex]:not([tabindex^="-"])`;
  const MEDIA = /^(IMG|VIDEO|CANVAS|IFRAME|svg|PICTURE|OBJECT|EMBED)$/;

  // ---- horizontal-overflow ----
  if (on('horizontal-overflow')) {
    const vw = de.clientWidth;
    const docW = Math.max(de.scrollWidth, body.scrollWidth);
    if (docW > vw + 1) {
      // Name the outermost element that pokes past the right edge.
      let culprit: Element = de;
      let worst = 0;
      for (const el of [body, ...body.querySelectorAll('*')]) {
        if (cs(el).position === 'fixed' || !shown(el) || inSvg(el)) continue;
        const right = Math.min(rect(el).right, clipFor(el).r);
        const p = el.parentElement;
        const parentInside =
          !p || p === de || Math.min(rect(p).right, clipFor(p).r) <= vw + 1;
        if (right > vw + 1 && parentInside && right - vw > worst) {
          worst = right - vw;
          culprit = el;
        }
      }
      report(
        'horizontal-overflow',
        'error',
        culprit,
        `the page is ${docW}px wide in a ${vw}px viewport and scrolls sideways; constrain this element (max-width: 100%, min-width: 0 on flex children, wrap long words)`,
        culprit === de
          ? { l: 0, t: 0, r: docW, b: de.clientHeight }
          : undefined,
      );
    }
  }

  // ---- clipped-text ----
  if (on('clipped-text')) {
    for (const el of all) {
      if (
        /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) ||
        inSvg(el) ||
        !shown(el) ||
        decorative(el)
      )
        continue;
      const h = el as HTMLElement;
      const sw = h.scrollWidth;
      const cw = h.clientWidth;
      const sh = h.scrollHeight;
      const ch = h.clientHeight;
      if (!(sw > cw + 1 || sh > ch + 1) || cw < 4 || ch < 4) continue;
      const s = cs(el);
      const clipsX = /hidden|clip/.test(s.overflowX);
      const clipsY = /hidden|clip/.test(s.overflowY);
      if (!clipsX && !clipsY) continue;
      // A carousel (WAI-ARIA pattern) clips its off-screen slides on purpose; they scroll into view.
      if (el.closest('[aria-roledescription="carousel"]')) continue;
      // A collapsed disclosure region ("Show more" with aria-expanded=false) is cut on purpose.
      if (
        h.id &&
        document.querySelector(
          `[aria-controls="${CSS.escape(h.id)}"][aria-expanded="false"]`,
        )
      )
        continue;
      const ellipsis = clipsX && s.textOverflow === 'ellipsis' && sw > cw + 1;
      const clamp =
        clipsY &&
        !!s.webkitLineClamp &&
        s.webkitLineClamp !== 'none' &&
        sh > ch + 1;
      if (ellipsis || clamp) {
        if (!h.innerText.trim()) continue;
        const full =
          !!el.closest('[title]:not([title=""])') ||
          el.hasAttribute('aria-label') ||
          el.hasAttribute('aria-description');
        if (!full)
          report(
            'clipped-text',
            'warning',
            el,
            `text is truncated with ${ellipsis ? 'an ellipsis' : 'a line clamp'} and the full text is not available; add a title (or a tooltip) or let it wrap`,
          );
        continue;
      }
      // Measure how far the element's own text runs past its padding box.
      const r = rect(el);
      const bw = (k: string) =>
        /none|hidden/.test(s.getPropertyValue(`border-${k}-style`))
          ? 0
          : parseFloat(s.getPropertyValue(`border-${k}-width`)) || 0;
      const inner = {
        l: r.left + bw('left'),
        r: r.right - bw('right'),
        t: r.top + bw('top'),
        b: r.bottom - bw('bottom'),
      };
      let x = 0;
      let y = 0;
      let fs = 0;
      let lineH = 0;
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (!n.textContent?.trim()) continue;
        const p = n.parentElement;
        if (!p || inSvg(p)) continue;
        const ps = cs(p);
        if (ps.visibility !== 'visible' || faded(p) || srOnly(ps)) continue;
        // A nearer clipper or overlay owns this text; it is measured on its own.
        let owned = false;
        for (let a: Element | null = p; a && a !== el; a = a.parentElement) {
          const as = cs(a);
          if (
            as.overflowX !== 'visible' ||
            as.overflowY !== 'visible' ||
            /absolute|fixed/.test(as.position) ||
            as.display === 'none'
          ) {
            owned = true;
            break;
          }
        }
        if (owned) continue;
        for (const tr of textRects(n)) {
          if (clipsX) x = Math.max(x, tr.right - inner.r, inner.l - tr.left);
          if (clipsY) y = Math.max(y, tr.bottom - inner.b, inner.t - tr.top);
          fs = Math.max(fs, parseFloat(ps.fontSize));
          lineH = Math.max(lineH, tr.height);
        }
      }
      const xv = x > 1;
      const yv = y > Math.max(2, 0.25 * fs);
      if (!xv && !yv) continue;
      // A box showing only the top of a much longer text is a deliberate preview or a collapsing panel.
      if (!xv && y > 3 * lineH && sh > 2 * ch) continue;
      report(
        'clipped-text',
        'error',
        el,
        `text is cut off by ${Math.ceil(Math.max(xv ? x : 0, yv ? y : 0))}px ${xv ? 'at the side' : 'at the bottom'} by overflow: ${xv ? s.overflowX : s.overflowY} (box ${cw}x${ch}, content ${sw}x${sh}); let it wrap, give it room, or truncate on purpose with an ellipsis and a title`,
      );
    }
  }

  // ---- contrast ----
  if (on('contrast')) {
    for (const el of all) {
      if (
        inSvg(el) ||
        el.tagName === 'svg' ||
        !textNodes(el).length ||
        !shown(el) ||
        el.closest('[aria-hidden="true"],[inert]') ||
        disabled(el)
      )
        continue;
      const s = cs(el);
      const fill = parseColor(s.webkitTextFillColor || s.color);
      if (!fill || fill.a === 0) continue; // gradient-clipped or invisible text
      const text = { ...fill, a: fill.a * opacity(el) };
      const bgs = backgrounds(el);
      if (!bgs) {
        report(
          'contrast',
          'warning',
          el,
          'text sits on a background image; contrast could not be measured, check it by eye',
        );
        continue;
      }
      const fs = parseFloat(s.fontSize);
      const large =
        fs >= 24 || (fs >= 18.66 && parseInt(s.fontWeight, 10) >= 700);
      const need = large ? 3 : 4.5;
      let worst = Infinity;
      let worstBg = bgs[0];
      for (const bg of bgs) {
        const c = ratio(over(text, bg), bg);
        if (c < worst) {
          worst = c;
          worstBg = bg;
        }
      }
      if (worst < need)
        report(
          'contrast',
          'error',
          el,
          `contrast ${worst.toFixed(2)}:1 is below ${need}:1 (${hex(over(text, worstBg))} on ${hex(worstBg)}, ${r1(fs)}px${large ? ' large' : ''} text); darken the text or lighten the background`,
        );
    }
  }

  // ---- overlap ----
  if (on('overlap')) {
    type Item = {
      el: Element;
      own: Element;
      layer: Element | null;
      e: Edges;
      text: boolean;
    };
    const items: Item[] = [];
    const push = (el: Element, own: Element, e: Edges, text: boolean) => {
      if (e.r - e.l >= 1 && e.b - e.t >= 1)
        items.push({ el, own, layer: layer(el), e, text });
    };
    for (const el of all) {
      if (inSvg(el) || !shown(el) || decorative(el) || stuck(el)) continue;
      const nodes = textNodes(el);
      if (nodes.length) {
        const clip = childClip(el); // text is cut by its own element's overflow too
        for (const n of nodes)
          for (const tr of textRects(n))
            push(el, blockOwner(el), intersect(edges(tr), clip), true);
      }
      // A pulled box that paints a background (an avatar in a group) can hide the text it is stacked over.
      const painted =
        MEDIA.test(el.tagName) ||
        el.matches(INTERACTIVE) ||
        (pulled(el) && (parseColor(cs(el).backgroundColor)?.a ?? 0) > 0.5);
      if (painted) push(el, el, intersect(edges(rect(el)), clipFor(el)), false);
    }
    // Same grid cell on purpose (a stacked hero, a badge laid over a card).
    const sameCell = (a: Element, b: Element) => {
      let ca = a;
      while (ca.parentElement && !ca.parentElement.contains(b))
        ca = ca.parentElement;
      const common = ca.parentElement;
      if (!common || !/grid/.test(cs(common).display)) return false;
      let cb = b;
      while (cb.parentElement && cb.parentElement !== common)
        cb = cb.parentElement;
      const sa = cs(ca);
      const sb = cs(cb);
      return (
        sa.gridRowStart !== 'auto' &&
        sa.gridRowStart === sb.gridRowStart &&
        sa.gridColumnStart === sb.gridColumnStart
      );
    };
    const pairs = new Map<
      string,
      { top: Item; under: Item; area: number; hit: Edges }
    >();
    items.sort((a, b) => a.e.t - b.e.t);
    for (let i = 0; i < items.length; i++) {
      const a = items[i];
      for (let j = i + 1; j < items.length && items[j].e.t < a.e.b - 1; j++) {
        const b = items[j];
        if (a.el === b.el || a.layer !== b.layer) continue;
        const hit = intersect(a.e, b.e);
        const ox = hit.r - hit.l;
        const oy = hit.b - hit.t;
        if (ox < 2 || oy < 2) continue;
        if (
          a.text &&
          b.text &&
          oy < 0.3 * Math.min(a.e.b - a.e.t, b.e.b - b.e.t)
        )
          continue; // line-box slop
        if (
          a.el.contains(b.el) ||
          b.el.contains(a.el) ||
          a.own.contains(b.own) ||
          b.own.contains(a.own)
        )
          continue;
        if (sameCell(a.el, b.el)) continue;
        // The later element in the document paints on top; it is the one reported.
        const [top, under] =
          a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING
            ? [b, a]
            : [a, b];
        // Stacked on purpose (negative margin, transform): fine unless it covers text underneath.
        if ((pulled(a.el) || pulled(b.el)) && !under.text) continue;
        const key = `${selector(top.el)}|${selector(under.el)}`;
        const prev = pairs.get(key);
        if (!prev || ox * oy > prev.area)
          pairs.set(key, { top, under, area: ox * oy, hit });
      }
    }
    const what = (it: Item) =>
      it.text
        ? `text "${snippet(it.el) ?? ''}"`
        : `<${it.el.tagName.toLowerCase()}>`;
    for (const { top, under, hit } of pairs.values())
      report(
        'overlap',
        'error',
        top.el,
        `${what(top)} overlaps ${what(under)} (${selector(under.el)}) by ${Math.round(hit.r - hit.l)}x${Math.round(hit.b - hit.t)}px; remove the offset or negative margin, or give them room`,
        hit,
      );
  }

  // ---- spacing ----
  if (on('spacing')) {
    const flowChildren = (el: Element): Element[] =>
      [...el.children]
        .flatMap((c) => (cs(c).display === 'contents' ? flowChildren(c) : [c]))
        .filter(
          (c) =>
            !inSvg(c) && !/absolute|fixed/.test(cs(c).position) && shown(c),
        );
    for (const el of all) {
      if (inSvg(el) || !shown(el) || decorative(el)) continue;
      const s = cs(el);
      const flex = /flex/.test(s.display);
      const grid = /grid/.test(s.display);
      if (!flex && !grid) continue;
      const colGap = parseFloat(s.columnGap) || 0;
      const rowGap = parseFloat(s.rowGap) || 0;
      if (!colGap && !rowGap) continue;
      const kids = flowChildren(el);
      if (kids.length < 3) continue;
      const gaps: number[] = [];
      if (flex) {
        const row = s.flexDirection.startsWith('row');
        const reverse = s.flexDirection.endsWith('reverse');
        const [start, end, startSide, endSide] = row
          ? (['l', 'r', 'left', 'right'] as const)
          : (['t', 'b', 'top', 'bottom'] as const);
        for (let i = 1; i < kids.length; i++) {
          let [p, n] = [kids[i - 1], kids[i]];
          if (reverse) [p, n] = [n, p];
          const pe = edges(rect(p));
          const ne = edges(rect(n));
          if (ne[start] < pe[end] - 1) continue; // wrapped onto a new line
          if (autoMargin(p, endSide) || autoMargin(n, startSide)) continue; // pushed apart on purpose
          gaps.push(ne[start] - pe[end]);
        }
      } else {
        const stretchX =
          /normal|stretch|legacy/.test(s.justifyItems) &&
          kids.every((k) => /auto|normal|stretch/.test(cs(k).justifySelf));
        const stretchY =
          /normal|stretch/.test(s.alignItems) &&
          kids.every((k) => /auto|normal|stretch/.test(cs(k).alignSelf));
        const rows: Element[][] = [];
        for (const k of [...kids].sort(
          (a, b) => rect(a).top - rect(b).top || rect(a).left - rect(b).left,
        )) {
          const last = rows[rows.length - 1];
          if (last && Math.abs(rect(last[0]).top - rect(k).top) < 1)
            last.push(k);
          else rows.push([k]);
        }
        if (stretchX)
          for (const r of rows)
            for (let i = 1; i < r.length; i++)
              gaps.push(rect(r[i]).left - rect(r[i - 1]).right);
        if (stretchY)
          for (let i = 1; i < rows.length; i++)
            gaps.push(
              Math.min(...rows[i].map((k) => rect(k).top)) -
                Math.max(...rows[i - 1].map((k) => rect(k).bottom)),
            );
      }
      if (gaps.length < 2) continue;
      const spread = Math.max(...gaps) - Math.min(...gaps);
      if (spread > 2)
        report(
          'spacing',
          'warning',
          el,
          `gaps between children are uneven (${gaps.map((g) => `${r1(g)}px`).join(', ')}; declared gap ${rowGap === colGap ? `${rowGap}px` : `${rowGap}px ${colGap}px`}); remove the margins on the children and let gap space them`,
        );
    }

    if (scale.length) {
      const offScale = new Map<
        number,
        { el: Element; count: number; prop: string }
      >();
      const check = (el: Element, prop: string, raw: string) => {
        // Under 3px is an optical nudge (centering an icon), over 96px a layout offset: neither is a spacing step.
        const v = r1(Math.abs(parseFloat(raw) || 0));
        if (v < 3 || v > 96 || scale.some((t) => Math.abs(t.px - v) <= 0.5))
          return;
        const hit = offScale.get(v);
        if (hit) hit.count++;
        else offScale.set(v, { el, count: 1, prop });
      };
      // Mantine's component internals (`mantine-Input-wrapper`, not `-root`) space themselves from the theme
      // on purpose (an input description sits xs / 2 below its label); only authored spacing is judged.
      for (const el of all) {
        if (
          inSvg(el) ||
          !shown(el) ||
          [...el.classList].some(
            (c) => /^mantine-[A-Z]\w*-\w+$/.test(c) && !c.endsWith('-root'),
          )
        )
          continue;
        const s = cs(el);
        for (const k of SIDES) {
          const raw = s.getPropertyValue(`margin-${k}`);
          // A negative margin stacks boxes (judged by overlap), it does not space them.
          if (parseFloat(raw) > 0 && !autoMargin(el, k))
            check(el, `margin-${k}`, raw);
        }
        if (/flex|grid/.test(s.display)) {
          check(el, 'row-gap', s.rowGap);
          check(el, 'column-gap', s.columnGap);
        }
      }
      const tokens = scale.map((t) => `${t.name} ${r1(t.px)}px`).join(', ');
      for (const [v, { el, count, prop }] of offScale) {
        const nearest = scale.reduce((a, b) =>
          Math.abs(b.px - v) < Math.abs(a.px - v) ? b : a,
        );
        report(
          'spacing',
          'warning',
          el,
          `${v}px ${prop} is off the spacing scale${count > 1 ? ` (used on ${count} elements)` : ''}; nearest token ${nearest.name} (${r1(nearest.px)}px). Scale: ${tokens}`,
        );
      }
    }
  }

  // ---- tiny-target ----
  if (on('tiny-target')) {
    for (const el of all) {
      if (
        !el.matches(TARGETS) ||
        inSvg(el) ||
        !shown(el) ||
        decorative(el) ||
        disabled(el)
      )
        continue;
      const s = cs(el);
      // Links inside running text are sized by the line height (WCAG 2.5.8 inline exception).
      if (el.tagName === 'A' && s.display === 'inline') continue;
      // A labelled checkbox or radio extends its target over the label.
      if (
        el instanceof HTMLInputElement &&
        /checkbox|radio/.test(el.type) &&
        el.labels?.length
      )
        continue;
      const r = rect(el);
      if (r.width >= 24 && r.height >= 24) continue;
      report(
        'tiny-target',
        'warning',
        el,
        `target is ${r1(r.width)}x${r1(r.height)}px, under 24x24px (WCAG 2.5.8); give it at least 24px with size or padding`,
      );
    }
  }

  return issues;
}
