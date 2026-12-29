let activeCategoryIds = [];
let currentView = 'grid';

if (typeof pdfjsLib !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

// --- Helpers ---
function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str).replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
}

function formatBytes(bytes) {
    if (bytes === null || bytes === undefined || isNaN(bytes)) return 'N/A';
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

// --- PDF Thumbnail (lazy) ---
async function generatePdfThumbnail(containerId, fileUrl) {
    const container = document.getElementById(containerId);
    if (!container || typeof pdfjsLib === 'undefined') return;

    const canvas = container.querySelector('canvas');
    const placeholder = container.querySelector('.placeholder-letter');
    if (!canvas) return;

    try {
        const pdf = await pdfjsLib.getDocument(fileUrl).promise;
        const page = await pdf.getPage(1);
        const viewport = page.getViewport({ scale: 1.2 });
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;

        const img = document.createElement('img');
        img.src = canvas.toDataURL();
        img.loading = 'lazy';
        img.alt = '';
        canvas.remove();
        if (placeholder) placeholder.remove();
        container.appendChild(img);
    } catch (err) {
        console.warn('Thumbnail failed:', fileUrl, err);
    }
}

let thumbObserver = null;
function observeThumbnail(containerId, fileUrl) {
    if (!('IntersectionObserver' in window)) {
        generatePdfThumbnail(containerId, fileUrl);
        return;
    }
    if (!thumbObserver) {
        thumbObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach(e => {
                if (e.isIntersecting) {
                    obs.unobserve(e.target);
                    generatePdfThumbnail(e.target.id, e.target.dataset.fileUrl);
                }
            });
        }, { rootMargin: '300px' });
    }
    const el = document.getElementById(containerId);
    if (el) {
        el.dataset.fileUrl = fileUrl;
        thumbObserver.observe(el);
    }
}

// --- Skeletons ---
function renderSkeletons() {
    const grid = document.getElementById('libraryGrid');
    if (!grid) return;
    grid.className = currentView === 'grid' ? 'compact-grid' : 'compact-grid compact-list-view';

    let html = '';
    for (let i = 0; i < 8; i++) {
        html += `
            <div class="compact-card skeleton-card">
                <div class="skeleton-img"></div>
                <div class="compact-details">
                    <div class="skeleton-text short"></div>
                    <div class="skeleton-text"></div>
                </div>
            </div>`;
    }
    grid.innerHTML = html;
}

// --- Main Load ---
async function loadLibrary() {
    const grid = document.getElementById('libraryGrid');
    const resultCount = document.getElementById('resultCount');
    const searchInput = document.getElementById('searchInput');
    const sortSelect = document.getElementById('sortSelect');
    const token = localStorage.getItem('ssdl_token');
    const userStr = localStorage.getItem('ssdl_user');
    if (!grid) return;

    const searchQuery = searchInput ? searchInput.value.trim() : '';
    const sortOrder = sortSelect ? sortSelect.value : 'newest';

    renderSkeletons();
    if (resultCount) resultCount.textContent = 'Searching catalog...';

    try {
        const params = new URLSearchParams();
        if (searchQuery) params.set('search', searchQuery);
        if (activeCategoryIds.length) params.set('categories', activeCategoryIds.join(','));
        params.set('sort', sortOrder);

        const response = await fetch('/api/publications?' + params.toString());
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const data = await response.json();

        if (resultCount) {
            resultCount.textContent = `${data.length} publication${data.length !== 1 ? 's' : ''} found`;
        }

        if (!data.length) {
            grid.innerHTML = '<p class="empty-results" style="grid-column: 1/-1; text-align: center; color: var(--muted); padding: 2rem;">No publications match your search.</p>';
            return;
        }

        grid.className = currentView === 'grid' ? 'compact-grid' : 'compact-grid compact-list-view';

        grid.innerHTML = data.map((book, index) => {
            const id = escapeHtml(book.id);
            const title = escapeHtml(book.title || 'Untitled');
            const description = escapeHtml(book.description || '');
            const category = escapeHtml(book.category_name || '');
            const filePath = book.file_path ? escapeHtml(book.file_path) : null;
            const firstLetter = (book.title || 'B').trim().charAt(0).toUpperCase() || 'B';
            const containerId = `thumb-container-${id}-${index}`;

            const saveBtn = (token && userStr) 
                ? `<button type="button" onclick="saveFavorite(${Number(book.id)})" class="btn btn-secondary btn-outline">Save</button>` 
                : '';

            const downloadBtn = filePath 
                ? `<button type="button" onclick="logDownload(${Number(book.id)}, '${filePath}')" class="btn btn-secondary btn-download">Download</button>` 
                : '';

            // UPDATED: Cover and Title now link to the Details Page
            return `
            <article class="compact-card">
                <a href="/publication/details.html?id=${id}" class="compact-cover" id="${containerId}" style="text-decoration: none;">
                    <span class="compact-badge">PDF</span>
                    ${category ? `<span class="compact-category">${category}</span>` : ''}
                    ${filePath ? `<canvas style="display:none;"></canvas>` : ''}
                    <div class="placeholder-letter">${escapeHtml(firstLetter)}</div>
                </a>
                <div class="compact-details">
                    <h3 title="${title}">
                        <a href="/publication/details.html?id=${id}" style="color: inherit; text-decoration: none; transition: color 0.2s;" onmouseover="this.style.color='var(--gold)'" onmouseout="this.style.color='inherit'">
                            ${title}
                        </a>
                    </h3>
                    <div class="meta-badges">
                        <span class="meta-badge">💾 ${formatBytes(book.file_size)}</span>
                        <span class="meta-badge verified">✔ Verified</span>
                        <span class="meta-badge open-access">🌐 Open Access</span>
                    </div>
                    <p>${description ? description.substring(0, 120) : 'No description available.'}</p>
                    
                    <div class="compact-actions">
                        <a href="/reader/read.html?id=${id}" class="btn btn-primary-action">Read Online</a>
                        ${downloadBtn}
                        ${saveBtn}
                    </div>
                </div>
            </article>`;
        }).join('');

        // Update Sidebar Counts
        document.querySelectorAll('.category-filter').forEach(cb => {
            const label = cb.parentElement;
            const pill = label.querySelector('.filter-count');
            if (!pill) return;

            const labelClone = label.cloneNode(true);
            const clonePill = labelClone.querySelector('.filter-count');
            if (clonePill) clonePill.remove();
            const cloneInput = labelClone.querySelector('input');
            if (cloneInput) cloneInput.remove();
            const catName = labelClone.textContent.trim().toLowerCase();

            const count = data.filter(book => {
                const bookCat = (book.category_name || '').toLowerCase();
                return bookCat === catName;
            }).length;

            pill.textContent = count;
        });

        // Generate Thumbnails
        data.forEach((book, index) => {
            if (book.file_path) {
                observeThumbnail(`thumb-container-${book.id}-${index}`, `/uploads/${book.file_path}`);
            }
        });

    } catch (err) {
        console.error(err);
        if (resultCount) resultCount.textContent = 'Error';
        grid.innerHTML = '<p style="color: #dc3545; text-align: center; grid-column: 1/-1;">Could not load the library. Please try again.</p>';
    }
}

// --- View toggle ---
const gridBtn = document.getElementById('gridViewBtn');
const listBtn = document.getElementById('listViewBtn');
if (gridBtn) gridBtn.addEventListener('click', () => {
    currentView = 'grid';
    gridBtn.classList.add('active');
    if (listBtn) listBtn.classList.remove('active');
    const g = document.getElementById('libraryGrid');
    if (g) g.className = 'compact-grid';
});
if (listBtn) listBtn.addEventListener('click', () => {
    currentView = 'list';
    listBtn.classList.add('active');
    if (gridBtn) gridBtn.classList.remove('active');
    const g = document.getElementById('libraryGrid');
    if (g) g.className = 'compact-grid compact-list-view';
});

// --- Filters ---
document.querySelectorAll('.category-filter').forEach(cb => {
    cb.addEventListener('change', () => {
        activeCategoryIds = Array.from(
            document.querySelectorAll('.category-filter:checked')
        ).map(input => input.value);
        loadLibrary();
    });
});

const clearBtn = document.getElementById('clearFilters');
if (clearBtn) clearBtn.addEventListener('click', () => {
    document.querySelectorAll('.category-filter').forEach(cb => cb.checked = false);
    activeCategoryIds = [];
    const si = document.getElementById('searchInput'); if (si) si.value = '';
    const ss = document.getElementById('sortSelect'); if (ss) ss.value = 'newest';
    loadLibrary();
});

const sortEl = document.getElementById('sortSelect');
if (sortEl) sortEl.addEventListener('change', loadLibrary);

const formEl = document.getElementById('searchForm');
if (formEl) formEl.addEventListener('submit', e => { e.preventDefault(); loadLibrary(); });

// --- Download Logger ---
async function logDownload(id, filePath) {
    try {
        // 1. Wait for the database to record the download
        await fetch(`/api/publications/${id}/download`, { method: 'POST' });
    } catch (err) { 
        console.error("Failed to log download", err); 
    }
    
    // 2. Then trigger the actual file download
    const link = document.createElement('a');
    link.href = `/uploads/${filePath}`;
    link.download = filePath;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// --- Save Favorite ---
async function saveFavorite(id) {
    const token = localStorage.getItem('ssdl_token');
    const userStr = localStorage.getItem('ssdl_user');

    if (!token || !userStr) { 
        alert('Please log in to save favourites.'); 
        window.location.href = '/auth/login.html';
        return; 
    }

    try {
        const res = await fetch('/api/favorites', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ publication_id: id })
        });
        
        if (res.ok) {
            alert('❤️ Saved to your favourites!');
        } else {
            alert('Could not save. Maybe it is already in your favorites?');
        }
    } catch (e) { 
        console.error(e); 
        alert('Network error.'); 
    }
}

// --- Init ---
document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const s = params.get('search');
    const c = params.get('category');
    const si = document.getElementById('searchInput');
    if (s && si) si.value = s;
    if (c) {
        activeCategoryIds = [c];
        const cb = document.querySelector(`.category-filter[value="${CSS.escape(c)}"]`);
        if (cb) cb.checked = true;
    }
    loadLibrary();
});