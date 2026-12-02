if (typeof pdfjsLib !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

// State
let pdfDoc = null;
let pageNum = 1;
let scale = 1.5;
let viewMode = 'page'; // 'page' or 'scroll'
let pdfUrlGlobal = null;

// DOM Elements
const container = document.getElementById('pdfContainer');
const loadingIndicator = document.getElementById('loadingIndicator');
const toolbar = document.getElementById('toolbar');
const pageNumEl = document.getElementById('pageNum');
const pageCountEl = document.getElementById('pageCount');
const docTitle = document.getElementById('docTitle');
const downloadBtn = document.getElementById('downloadBtn');
const modeToggle = document.getElementById('modeToggle');
const pageControls = document.getElementById('pageControls');

// Intersection Observer for Scroll Mode (Lazy Loading)
let scrollObserver = null;
function setupScrollObserver() {
    if (scrollObserver) scrollObserver.disconnect();
    scrollObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const canvas = entry.target;
                const pageNumber = parseInt(canvas.dataset.page);
                if (!canvas.dataset.rendered) {
                    renderPageToCanvas(pageNumber, canvas, scale);
                    canvas.dataset.rendered = 'true';
                }
                // Update page indicator based on what's on screen
                if (viewMode === 'scroll') {
                    pageNumEl.value = pageNumber;
                }
            }
        });
    }, { root: document.getElementById('readerMain'), rootMargin: '200px' });
}

// --- Core Rendering ---
async function renderPageToCanvas(num, canvas, currentScale) {
    try {
        const page = await pdfDoc.getPage(num);
        const viewport = page.getViewport({ scale: currentScale });
        
        // Use a higher DPI for sharper text
        const outputScale = window.devicePixelRatio || 1;
        canvas.width = Math.floor(viewport.width * outputScale);
        canvas.height = Math.floor(viewport.height * outputScale);
        canvas.style.width = Math.floor(viewport.width) + "px";
        canvas.style.height = Math.floor(viewport.height) + "px";

        const transform = outputScale !== 1 ? [outputScale, 0, 0, outputScale, 0, 0] : null;
        const renderContext = {
            canvasContext: canvas.getContext('2d'),
            transform: transform,
            viewport: viewport
        };
        await page.render(renderContext).promise;
    } catch (err) {
        console.error("Error rendering page " + num, err);
    }
}

async function renderCurrentView() {
    container.innerHTML = '';
    
    if (viewMode === 'page') {
        container.className = 'pdf-container single-page-mode';
        pageControls.style.display = 'flex';
        modeToggle.textContent = 'Scroll';
        
        const canvas = document.createElement('canvas');
        canvas.className = 'pdf-page-canvas';
        container.appendChild(canvas);
        await renderPageToCanvas(pageNum, canvas, scale);
        
    } else {
        container.className = 'pdf-container scroll-mode';
        pageControls.style.display = 'none';
        modeToggle.textContent = 'Page';
        setupScrollObserver();

        for (let i = 1; i <= pdfDoc.numPages; i++) {
            const canvas = document.createElement('canvas');
            canvas.className = 'pdf-page-canvas';
            canvas.dataset.page = i;
            canvas.style.marginBottom = '1rem';
            container.appendChild(canvas);
            scrollObserver.observe(canvas);
        }
    }
}

// --- Controls Logic ---
document.getElementById('prevPage').addEventListener('click', () => {
    if (pageNum <= 1) return;
    pageNum--;
    renderCurrentView();
});

document.getElementById('nextPage').addEventListener('click', () => {
    if (pageNum >= pdfDoc.numPages) return;
    pageNum++;
    renderCurrentView();
});

pageNumEl.addEventListener('change', (e) => {
    let val = parseInt(e.target.value);
    if (val >= 1 && val <= pdfDoc.numPages) {
        pageNum = val;
        renderCurrentView();
    } else {
        e.target.value = pageNum;
    }
});

document.getElementById('zoomIn').addEventListener('click', () => {
    scale += 0.25;
    renderCurrentView();
});

document.getElementById('zoomOut').addEventListener('click', () => {
    if (scale <= 0.75) return;
    scale -= 0.25;
    renderCurrentView();
});

modeToggle.addEventListener('click', () => {
    viewMode = viewMode === 'page' ? 'scroll' : 'page';
    // When switching to page mode from scroll, try to keep the current visible page
    renderCurrentView();
});

// --- Initialization ---
document.addEventListener('DOMContentLoaded', async () => {
    const params = new URLSearchParams(window.location.search);
    const bookId = params.get('id');
    
    if (!bookId) {
        docTitle.textContent = "Error: No document ID.";
        loadingIndicator.style.display = 'none';
        return;
    }

    try {
        const response = await fetch('/api/publications');
        const data = await response.json();
        const book = data.find(b => b.id == bookId);
        
        if (!book || !book.file_path) {
            docTitle.textContent = "Document not found.";
            loadingIndicator.style.display = 'none';
            return;
        }

        docTitle.textContent = book.title;
        downloadBtn.href = `/uploads/${book.file_path}`;
        pdfUrlGlobal = `/uploads/${book.file_path}`;
        
        pdfjsLib.getDocument(pdfUrlGlobal).promise.then(function(pdfDoc_) {
            pdfDoc = pdfDoc_;
            pageCountEl.textContent = pdfDoc.numPages;
            loadingIndicator.style.display = 'none';
            toolbar.style.display = 'flex';
            
            // Start in Page Mode
            renderCurrentView();
        });
    } catch (err) {
        console.error(err);
        loadingIndicator.innerHTML = "<p style='color:#ff6b6b'>Network Error.</p>";
    }
});