/**
 * Лайтбокс на нативном <dialog>: клавиатура, свайпы, кнопки.
 * Без этого скрипта ссылки открывают фотографию напрямую — деградация без JS.
 */

const dialog = document.getElementById('lightbox');

if (dialog instanceof HTMLDialogElement && typeof dialog.showModal === 'function') {
  const img = dialog.querySelector('.lightbox__img');
  const caption = dialog.querySelector('.lightbox__caption');
  const counter = dialog.querySelector('.lightbox__counter');
  const prev = dialog.querySelector('[data-lightbox-prev]');
  const next = dialog.querySelector('[data-lightbox-next]');
  const close = dialog.querySelector('[data-lightbox-close]');

  /** @type {{full: string, alt: string, w: number, h: number}[]} */
  let items = [];
  let index = 0;
  let opener = null;
  let touchX = null;

  function preload(i) {
    const item = items[i];
    if (!item) return;
    const pre = new Image();
    pre.src = item.full;
  }

  function render() {
    const item = items[index];
    if (!item) return;
    img.src = item.full;
    img.alt = item.alt;
    img.width = item.w;
    img.height = item.h;
    caption.textContent = item.alt;
    counter.textContent = `${index + 1} / ${items.length}`;
    const single = items.length < 2;
    prev.disabled = single;
    next.disabled = single;
    preload(index + 1);
    preload(index - 1);
  }

  function go(step) {
    if (items.length < 2) return;
    index = (index + step + items.length) % items.length;
    render();
  }

  document.addEventListener('click', (event) => {
    const link = event.target instanceof Element ? event.target.closest('a[data-lightbox]') : null;
    if (!link) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;

    const gallery = link.closest('[data-gallery]');
    const scope = gallery ?? document;
    const links = Array.from(scope.querySelectorAll('a[data-lightbox]'));
    if (!links.length) return;

    items = links.map((el) => ({
      full: el.dataset.full || el.getAttribute('href') || '',
      alt: el.dataset.caption || el.dataset.alt || '',
      w: Number(el.dataset.w) || 0,
      h: Number(el.dataset.h) || 0,
    }));
    index = Math.max(0, links.indexOf(link));
    opener = link;

    event.preventDefault();
    render();
    dialog.showModal();
    document.documentElement.classList.add('no-scroll');
  });

  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  close.addEventListener('click', () => dialog.close());

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      go(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      go(1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      index = 0;
      render();
    } else if (event.key === 'End') {
      event.preventDefault();
      index = items.length - 1;
      render();
    }
  });

  dialog.addEventListener(
    'pointerdown',
    (event) => {
      touchX = event.clientX;
    },
    { passive: true },
  );

  dialog.addEventListener(
    'pointerup',
    (event) => {
      if (touchX === null) return;
      const delta = event.clientX - touchX;
      touchX = null;
      if (Math.abs(delta) < 48) return;
      go(delta < 0 ? 1 : -1);
    },
    { passive: true },
  );

  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('no-scroll');
    items = [];
    index = 0;
    img.removeAttribute('src');
    if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    opener = null;
  });
}
