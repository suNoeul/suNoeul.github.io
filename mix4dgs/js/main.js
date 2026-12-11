// Mix4DGS project page: scene tabs, lazy video loading, and the two views of a grid video.
//
// A grid video packs every variant of one scene into tiles (data-cols x data-rows). The page crops tiles onto
// canvases, so all variants share one decoder and never drift apart, and switching the compared method needs
// no new download. figure.compare draws two tiles under a divider that follows the cursor. figure.wall draws
// every tile at once. Both read the same attributes, so a figure changes its view by changing that class.
(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Anything that owns a <video> registers here. It loads and plays only while its tab is open and it is
  // near the viewport, and it releases the file again when its tab is closed.
  const controllers = new WeakMap();
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) controllers.get(entry.target)?.setVisible(entry.isIntersecting);
  }, { rootMargin: '300px 0px' });

  class Media {
    constructor(root, video) {
      this.root = root; this.video = video;
      this.visible = false; this.open = !root.closest('[hidden]'); this.loaded = false;
      this.rate = +(root.dataset.rate || 1);   // data-rate="0.5" plays a short clip at half speed without re-encoding it
      controllers.set(root, this); observer.observe(root);
    }
    setVisible(v) { this.visible = v; this.sync(); }
    setOpen(v) { this.open = v; this.sync(); }
    sync() {
      const on = this.visible && this.open;
      if (on && !this.loaded) {
        this.video.src = this.video.dataset.src; this.loaded = true;
        this.video.defaultPlaybackRate = this.video.playbackRate = this.rate;
      }
      if (on) { if (!reduceMotion) this.video.play().catch(() => {}); }
      else if (this.loaded) {
        this.video.pause();
        if (!this.open) { this.video.removeAttribute('src'); this.video.load(); this.loaded = false; }
      }
      this.onSync?.(on);
    }
  }

  // ---------- Plain lazy videos (hero) ----------
  for (const video of document.querySelectorAll('video.lazyvideo')) new Media(video, video);

  // ---------- Grid videos ----------
  // Shared by both views: one off-page <video> that holds every tile, and a poster of the same grid that is
  // drawn until the first video frame is decoded. A subclass builds its canvases, lists them in this.canvases,
  // implements draw(), and then calls start().
  class Grid extends Media {
    constructor(fig) {
      const video = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'none' });
      video.dataset.src = fig.dataset.src;
      super(fig, video);
      this.cols = +fig.dataset.cols; this.rows = +fig.dataset.rows;
      this.labels = fig.dataset.labels.split('|');
      this.poster = new Image();
      this.canvases = [];
      this.onSync = (on) => { if (on) this.loop(); };
    }
    start() {
      const video = this.video;
      this.poster.onload = () => { this.resize(this.poster.naturalWidth, this.poster.naturalHeight); this.draw(); };
      this.poster.src = this.root.dataset.poster;
      video.addEventListener('loadedmetadata', () => this.resize(video.videoWidth, video.videoHeight));
      video.addEventListener('loadeddata', () => this.draw());
      video.addEventListener('seeked', () => this.draw());
    }
    resize(gridW, gridH) {
      const w = Math.round(gridW / this.cols), h = Math.round(gridH / this.rows);
      for (const c of this.canvases) if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    }
    // The current picture (video frame, or the poster before the first frame) and the tile geometry in it.
    frame() {
      const ready = this.video.readyState >= 2;
      const src = ready ? this.video : (this.poster.complete && this.poster.naturalWidth ? this.poster : null);
      if (!src) return null;
      const gw = ready ? this.video.videoWidth : this.poster.naturalWidth;
      const gh = ready ? this.video.videoHeight : this.poster.naturalHeight;
      const tw = gw / this.cols, th = gh / this.rows;
      return { src, tw, th, at: (i) => [(i % this.cols) * tw, Math.floor(i / this.cols) * th] };
    }
    loop() {
      if (this.looping) return;
      this.looping = true;
      const step = () => {
        if (!(this.visible && this.open)) { this.looping = false; return; }
        this.draw();
        if (this.video.requestVideoFrameCallback) this.video.requestVideoFrameCallback(step);
        else requestAnimationFrame(step);
      };
      // requestVideoFrameCallback only fires once frames arrive, so start with one animation frame.
      requestAnimationFrame(step);
    }
  }

  // ---------- Split comparison: two tiles under a divider ----------
  class Compare extends Grid {
    constructor(fig) {
      super(fig);
      this.left = +fig.dataset.left; this.right = +fig.dataset.right; this.split = 0.5;

      const stage = this.stage = el('div', 'compare-stage');
      stage.tabIndex = 0;
      stage.setAttribute('role', 'slider');
      stage.setAttribute('aria-label', 'Comparison position');
      this.canvas = stage.appendChild(document.createElement('canvas'));
      this.canvases = [this.canvas];
      this.ctx = this.canvas.getContext('2d', { alpha: false });
      this.tagL = stage.appendChild(el('span', 'tag tag-l'));
      this.tagR = stage.appendChild(el('span', 'tag tag-r'));
      this.divider = stage.appendChild(el('div', 'divider'));
      fig.appendChild(stage);

      const options = this.labels.map((_, i) => i).filter((i) => i !== this.left && this.labels[i]);
      if (options.length > 1) {
        const pills = el('div', 'pills');
        pills.setAttribute('role', 'group');
        if (fig.dataset.choose) pills.appendChild(el('span', 'pills-label', fig.dataset.choose));
        this.buttons = options.map((i) => {
          const b = el('button', '', this.labels[i]);
          b.type = 'button';
          b.addEventListener('click', () => { this.right = i; this.label(); this.draw(); });
          return pills.appendChild(b);
        });
        this.options = options;
        fig.appendChild(pills);
      }

      // The divider follows the cursor. On touch screens it follows a horizontal drag.
      const move = (e) => {
        const r = stage.getBoundingClientRect();
        this.setSplit((e.clientX - r.left) / r.width);
      };
      stage.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.buttons) move(e); });
      stage.addEventListener('pointerdown', move);
      stage.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') this.setSplit(this.split - 0.04);
        else if (e.key === 'ArrowRight') this.setSplit(this.split + 0.04);
        else return;
        e.preventDefault();
      });

      this.label(); this.setSplit(0.5);
      this.start();
    }
    label() {
      this.tagL.textContent = this.labels[this.left];
      this.tagR.textContent = this.labels[this.right];
      this.buttons?.forEach((b, k) => b.setAttribute('aria-pressed', String(this.options[k] === this.right)));
    }
    setSplit(s) {
      this.split = Math.min(1, Math.max(0, s));
      this.divider.style.left = `${this.split * 100}%`;
      this.stage.setAttribute('aria-valuenow', String(Math.round(this.split * 100)));
      this.draw();
    }
    draw() {
      const f = this.frame();
      if (!f) return;
      const W = this.canvas.width, H = this.canvas.height, s = this.split;
      const [lx, ly] = f.at(this.left), [rx, ry] = f.at(this.right);
      if (s * W >= 1) this.ctx.drawImage(f.src, lx, ly, f.tw * s, f.th, 0, 0, W * s, H);
      if ((1 - s) * W >= 1) this.ctx.drawImage(f.src, rx + f.tw * s, ry, f.tw * (1 - s), f.th, W * s, 0, W * (1 - s), H);
    }
  }

  // ---------- Wall: every tile at once ----------
  // data-ours="<index>" marks our tile, and data-keys="|a|r|s||" puts the group color square before a label.
  // A tile with an empty label is an unused cell of the grid and is skipped.
  class Wall extends Grid {
    constructor(fig) {
      super(fig);
      const keys = (fig.dataset.keys || '').split('|');
      const ours = fig.dataset.ours === undefined ? -1 : +fig.dataset.ours;
      const grid = el('div', 'wall-grid');
      this.tiles = [];
      this.labels.forEach((text, i) => {
        if (!text) return;
        const tile = el('div', i === ours ? 'wall-tile is-ours' : 'wall-tile');
        const canvas = tile.appendChild(document.createElement('canvas'));
        canvas.setAttribute('role', 'img');
        canvas.setAttribute('aria-label', text);
        const label = tile.appendChild(el('span', 'wall-label', text));
        if (keys[i]) label.classList.add('key', `key-${keys[i]}`);
        grid.appendChild(tile);
        this.tiles.push({ i, canvas, ctx: canvas.getContext('2d', { alpha: false }) });
      });
      this.canvases = this.tiles.map((t) => t.canvas);
      fig.appendChild(grid);
      this.start();
    }
    draw() {
      const f = this.frame();
      if (!f) return;
      for (const t of this.tiles) {
        const [x, y] = f.at(t.i);
        t.ctx.drawImage(f.src, x, y, f.tw, f.th, 0, 0, t.canvas.width, t.canvas.height);
      }
    }
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  for (const fig of document.querySelectorAll('figure.compare')) new Compare(fig);
  for (const fig of document.querySelectorAll('figure.wall')) new Wall(fig);

  // ---------- Tabs ----------
  for (const list of document.querySelectorAll('.tabs')) {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const select = (tab) => {
      for (const t of tabs) {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.dataset.panel);
        panel.hidden = !on;
        for (const node of panel.querySelectorAll('figure.compare, figure.wall, video.lazyvideo')) controllers.get(node)?.setOpen(on);
      }
    };
    tabs.forEach((tab, i) => {
      tab.tabIndex = tab.getAttribute('aria-selected') === 'true' ? 0 : -1;
      tab.addEventListener('click', () => select(tab));
      tab.addEventListener('keydown', (e) => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        const next = tabs[(i + d + tabs.length) % tabs.length];
        next.focus(); select(next); e.preventDefault();
      });
    });
  }

  // ---------- Section navigation highlight ----------
  const links = new Map([...document.querySelectorAll('.toc a')].map((a) => [a.getAttribute('href').slice(1), a]));
  const spy = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      for (const a of links.values()) a.classList.remove('is-current');
      links.get(entry.target.id)?.classList.add('is-current');
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  for (const id of links.keys()) { const s = document.getElementById(id); if (s) spy.observe(s); }

  // ---------- Copy BibTeX ----------
  for (const button of document.querySelectorAll('.copy')) {
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(document.querySelector(button.dataset.copy).textContent);
        button.textContent = 'Copied';
      } catch { button.textContent = 'Select and copy'; }
      setTimeout(() => { button.textContent = 'Copy'; }, 1600);
    });
  }
})();
