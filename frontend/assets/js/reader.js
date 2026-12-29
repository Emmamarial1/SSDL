// Set the worker for PDF.js
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

const urlParams = new URLSearchParams(window.location.search);
const bookId = urlParams.get('id');

if (!bookId) {
    alert("No book selected.");
    window.location.href = '/library.html';
}

// DOM Elements
const pdfContainer = document.getElementById('pdfContainer');
const loadingIndicator = document.getElementById('loadingIndicator');
const docTitle = document.getElementById('docTitle');
const toolbar = document.getElementById('toolbar');
const downloadBtn = document.getElementById('downloadBtn');
const pageNumInput = document.getElementById('pageNum');
const pageCountSpan = document.getElementById('pageCount');
const pageControls = document.getElementById('pageControls');
const modeToggleBtn = document.getElementById('modeToggle');

// State
let pdfDoc = null;
let currentPage = 1;
let scale = 1.5;
let viewMode = 'single'; 
let rendering = false;

// --- Initialization ---
async function init() {
    try {
        const response = await fetch(`/api/publications/${bookId}`);
        const book = await response.json();

        if (!response.ok) throw new Error(book.message);
        
        docTitle.textContent = book.title;
        
        if (!book.file_path) {
            loadingIndicator.innerHTML = "<p>No PDF attached to this publication.</p>";
            return;
        }

        const pdfUrl = `/uploads/${book.file_path}`;
        downloadBtn.href = pdfUrl;
        downloadBtn.setAttribute('download', `${book.title}.pdf`);

        const loadingTask = pdfjsLib.getDocument(pdfUrl);
        pdfDoc = await loadingTask.promise;
        
        pageCountSpan.textContent = pdfDoc.numPages;
        pageNumInput.max = pdfDoc.numPages;
        
        loadingIndicator.style.display = 'none';
        toolbar.style.display = 'flex';

        renderView();
        
        // Log reading history
        trackReadingHistory();

    } catch (err) {
        console.error(err);
        loadingIndicator.innerHTML = "<p>Error loading publication. It may have been removed.</p>";
    }
}

// --- Main Render Logic ---
async function renderView() {
    if (!pdfDoc || rendering) return;
    rendering = true;
    
    pdfContainer.innerHTML = '';
    
    if (viewMode === 'single') {
        pageControls.style.display = 'flex';
        modeToggleBtn.textContent = 'Scroll Mode';
        modeToggleBtn.classList.remove('active');
        await renderSinglePage(currentPage);
    } else {
        pageControls.style.display = 'none';
        modeToggleBtn.textContent = 'Single Page';
        modeToggleBtn.classList.add('active');
        await renderAllPages();
    }
    
    rendering = false;
}

// --- Render Single Page ---
async function renderSinglePage(num) {
    const page = await pdfDoc.getPage(num);
    const viewport = page.getViewport({ scale: scale });
    
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.height = viewport.height;
    canvas.width = viewport.width;
    
    pdfContainer.appendChild(canvas);

    const renderContext = {
        canvasContext: ctx,
        viewport: viewport
    };

    await page.render(renderContext).promise;
    pageNumInput.value = num;
    
    document.getElementById('readerMain').scrollTop = 0;
}

// --- Render All Pages (Scroll Mode) ---
async function renderAllPages() {
    for (let i = 1; i <= pdfDoc.numPages; i++) {
        const page = await pdfDoc.getPage(i);
        const viewport = page.getViewport({ scale: scale });
        
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        
        const pageWrapper = document.createElement('div');
        pageWrapper.appendChild(canvas);
        pdfContainer.appendChild(pageWrapper);

        const renderContext = {
            canvasContext: ctx,
            viewport: viewport
        };
        
        await page.render(renderContext).promise;
    }
}

// --- Event Listeners ---

modeToggleBtn.addEventListener('click', () => {
    viewMode = viewMode === 'single' ? 'scroll' : 'single';
    renderView();
});

document.getElementById('prevPage').addEventListener('click', () => {
    if (currentPage > 1) {
        currentPage--;
        renderSinglePage(currentPage);
    }
});

document.getElementById('nextPage').addEventListener('click', () => {
    if (currentPage < pdfDoc.numPages) {
        currentPage++;
        renderSinglePage(currentPage);
    }
});

pageNumInput.addEventListener('change', (e) => {
    let val = parseInt(e.target.value);
    if (val >= 1 && val <= pdfDoc.numPages) {
        currentPage = val;
        renderSinglePage(currentPage);
    } else {
        pageNumInput.value = currentPage;
    }
});

document.getElementById('zoomIn').addEventListener('click', () => {
    scale += 0.25;
    renderView();
});

document.getElementById('zoomOut').addEventListener('click', () => {
    if (scale > 0.5) {
        scale -= 0.25;
        renderView();
    }
});

// --- Log Reading History Function ---
async function trackReadingHistory() {
    const token = localStorage.getItem('ssdl_token');
    if (!token) return; // Only track if logged in

    try {
        await fetch('/api/history', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ publication_id: bookId })
        });
    } catch (err) {
        console.warn("Could not save reading history", err);
    }
}

// Start app
init();