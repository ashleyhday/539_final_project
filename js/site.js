window.enlarge = function (el) {
    try {
        if (!el) return;

        const card = (el.closest && (el.closest('.book-item') || el.closest('.movie-item'))) || (el.classList && (el.classList.contains('book-item') || el.classList.contains('movie-item'))) ? el : null;
        const cardEl = card || (el.nodeName === 'IMG' ? el.closest('section') : null) || el;
        const img = cardEl.querySelector ? (cardEl.querySelector('img') || (el.nodeName === 'IMG' ? el : null)) : (el.nodeName === 'IMG' ? el : null);
        const src = (img && img.dataset.enlargeSrc) || (img && img.src) || (el && el.src) || '';
        const captionText = (cardEl && (cardEl.querySelector('h3')?.textContent || cardEl.querySelector('figcaption')?.textContent)) || (img && img.alt) || '';

        const existing = document.getElementById('enlargeOverlay');
        if (existing) existing.remove();

        const overlay = document.createElement('div');
        overlay.id = 'enlargeOverlay';
        overlay.className = 'enlarge-overlay';

        const cardWrap = document.createElement('div');
        cardWrap.className = 'enlarge-card';

        const closeBtn = document.createElement('button');
        closeBtn.className = 'enlarge-close';
        closeBtn.setAttribute('aria-label', 'Close enlarged view');
        closeBtn.innerHTML = '&times;';

        const imageEl = document.createElement('img');
        imageEl.className = 'enlarged-image';
        imageEl.src = src;
        imageEl.alt = captionText || '';

        const captionEl = document.createElement('p');
        captionEl.className = 'enlarge-caption';
        captionEl.textContent = captionText;

        cardWrap.appendChild(imageEl);
        if (captionText) cardWrap.appendChild(captionEl);
        overlay.appendChild(closeBtn);
        overlay.appendChild(cardWrap);
        document.body.appendChild(overlay);

        // focus and handlers
        closeBtn.focus();
        function removeOverlay() { overlay.remove(); document.removeEventListener('keydown', onKey); }
        closeBtn.addEventListener('click', removeOverlay);
        overlay.addEventListener('click', (e) => { if (e.target === overlay) removeOverlay(); });
        function onKey(e) { if (e.key === 'Escape') removeOverlay(); }
        document.addEventListener('keydown', onKey);
    } catch (err) { console.error('enlarge error', err); }
};

document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('suggestionForm');
    const submissionsDiv = document.getElementById('submissions');
    const responseEl = document.getElementById('responseMessage');

    const emptyMsg = submissionsDiv?.querySelector('.submissions-empty');
    if (emptyMsg && submissionsDiv?.querySelector('.submission-item')) emptyMsg.remove();

    if (form && submissionsDiv) {
        const esc = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

        form.addEventListener('submit', function (e) {
            e.preventDefault();

            const fd = {
                mediaType: form.mediaType.value,
                title: form.title.value,
                creator: form.creator.value,
                year: form.year.value,
                genres: form.genres.value,
                why: form.why.value
            };

            if (responseEl) {
                responseEl.textContent = `Thank you! You submitted a ${fd.mediaType.toLowerCase()} recommendation: "${fd.title}" (${fd.year}) by ${fd.creator}.`;
            }

            const item = document.createElement('div');
            item.className = 'submission-item';
            item.innerHTML = `
                <strong>${esc(fd.title)}</strong> (${esc(fd.year)})<br>
                <em>${esc(fd.mediaType)}</em> • ${esc(fd.creator)}<br>
                <small style="color: #666;">Genres: ${esc(fd.genres) || 'N/A'}</small><br>
                <p style="margin: 8px 0 0 0; font-size: 0.9rem;">"${esc(fd.why)}"</p>
            `;

            submissionsDiv.insertBefore(item, submissionsDiv.firstChild);

            form.reset();
        });
    }

    const lightboxModal = document.getElementById('lightboxModal');
    const lightboxImage = document.getElementById('lightboxImage');
    const lightboxTriggers = document.querySelectorAll('.lightbox-trigger');
    const closeBtn = document.querySelector('.lightbox-close');
    const prevBtn = document.querySelector('.lightbox-prev');
    const nextBtn = document.querySelector('.lightbox-next');
    const captionEl = document.getElementById('lightboxCaption');

    let currentImageIndex = 0;
    const images = Array.from(lightboxTriggers);

    const openLightbox = (index) => {
        if (index < 0 || index >= images.length) return;
        currentImageIndex = index;
        const img = images[index];
        lightboxImage.src = img.dataset.lightboxSrc;
        lightboxImage.alt = img.dataset.lightboxAlt;
        if (captionEl) {
            captionEl.textContent = img.dataset.lightboxAlt;
        }
        lightboxModal?.classList.add('active');
    };

    const closeLightbox = () => {
        lightboxModal?.classList.remove('active');
    };

    lightboxTriggers.forEach((img, index) => {
        img.addEventListener('click', () => openLightbox(index));
    });

    closeBtn?.addEventListener('click', closeLightbox);
    prevBtn?.addEventListener('click', () => openLightbox(currentImageIndex - 1));
    nextBtn?.addEventListener('click', () => openLightbox(currentImageIndex + 1));

    lightboxModal?.addEventListener('click', (e) => {
        if (e.target.classList.contains('lightbox-overlay')) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
        if (!lightboxModal?.classList.contains('active')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') openLightbox(currentImageIndex - 1);
        if (e.key === 'ArrowRight') openLightbox(currentImageIndex + 1);
    });

    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
});
