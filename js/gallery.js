// Pop-up gallery for the screenshot grids on the detail pages.
// Each [data-gallery] holds <figure><a href="full.png"><img alt></a><figcaption></figure> items.
// Without this script the links still open each image in a new tab.
(() => {
    const groups = document.querySelectorAll('[data-gallery]');
    if (!groups.length) return;

    const dialog = document.createElement('dialog');
    dialog.className = 'gallery';
    dialog.setAttribute('aria-label', 'Screenshot viewer');
    dialog.innerHTML = `
        <figure class="gallery-figure">
            <img class="gallery-img" alt="">
            <figcaption class="gallery-caption mono"></figcaption>
        </figure>
        <button type="button" class="gallery-btn gallery-close" aria-label="Close"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
        <button type="button" class="gallery-btn gallery-prev" aria-label="Previous screenshot"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i></button>
        <button type="button" class="gallery-btn gallery-next" aria-label="Next screenshot"><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button>`;
    document.body.append(dialog);

    const img = dialog.querySelector('.gallery-img');
    const caption = dialog.querySelector('.gallery-caption');
    const prev = dialog.querySelector('.gallery-prev');
    const next = dialog.querySelector('.gallery-next');
    let items = [];
    let index = 0;

    const show = (i) => {
        index = (i + items.length) % items.length;
        const link = items[index];
        img.src = link.href;
        img.alt = link.querySelector('img')?.alt ?? '';
        const text = link.closest('figure')?.querySelector('figcaption')?.textContent.trim() ?? '';
        caption.textContent = `${text}  ·  ${index + 1} / ${items.length}`;
    };

    groups.forEach((group) => {
        const links = [...group.querySelectorAll('a[href]')];
        links.forEach((link, i) => link.addEventListener('click', (e) => {
            if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return; // keep "open in new tab"
            e.preventDefault();
            items = links;
            prev.hidden = next.hidden = links.length < 2;
            show(i);
            dialog.showModal();
        }));
    });

    prev.addEventListener('click', () => show(index - 1));
    next.addEventListener('click', () => show(index + 1));
    dialog.querySelector('.gallery-close').addEventListener('click', () => dialog.close());
    // A click on the dark backdrop (the dialog itself, not its contents) closes it
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => img.removeAttribute('src'));
    dialog.addEventListener('keydown', (e) => {
        if (items.length < 2) return;
        if (e.key === 'ArrowLeft') show(index - 1);
        if (e.key === 'ArrowRight') show(index + 1);
    });

    let touchX = null;
    dialog.addEventListener('touchstart', (e) => { touchX = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    dialog.addEventListener('touchend', (e) => {
        if (touchX === null || items.length < 2) return;
        const dx = e.changedTouches[0].clientX - touchX;
        if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
        touchX = null;
    });
})();
