/**
 * Кнопка «Поделиться»: нативный share sheet, иначе — копирование ссылки.
 */

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}

for (const button of document.querySelectorAll('[data-share]')) {
  button.addEventListener('click', async () => {
    const url = button.dataset.url || window.location.href;
    const title = button.dataset.title || document.title;
    const label = button.querySelector('[data-share-label]');
    const original = label?.textContent ?? '';

    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        /* пользователь отменил — ничего не делаем */
        return;
      }
    }

    const ok = await copyText(url);
    if (label) {
      label.textContent = ok ? 'Ссылка скопирована' : 'Не получилось';
      window.setTimeout(() => {
        label.textContent = original;
      }, 2200);
    }
  });
}
