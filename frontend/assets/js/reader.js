// Get the book ID from the URL (e.g., read.html?id=1)
const urlParams = new URLSearchParams(window.location.search);
const bookId = urlParams.get('id');

if (!bookId) {
    document.getElementById('loading').textContent = "No book selected.";
    throw new Error("No book ID provided");
}

// Set the path for PDF.js worker (required for it to function)
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

async function loadBook() {
    const container = document.getElementById('canvas-container');
    const loadingText = document.getElementById('loading');
    const titleEl = document.getElementById('bookTitle');

    try {
        // 1. Fetch book details from our API
        const response = await fetch(`/api/publications/${bookId}`);
        const book = await response.json();

        if (!response.ok) {
            throw new Error(book.message || "Failed to load book details");
        }

        titleEl.textContent = book.title;

        if (!book.file_path) {
            loadingText.textContent = "No PDF file attached to this publication.";
            return;
        }

        // 2. Construct the URL to the PDF
        const pdfUrl = `/uploads/${book.file_path}`;

        // 3. Load the PDF using PDF.js
        const loadingTask = pdfjsLib.getDocument(pdfUrl);
        const pdf = await loadingTask.promise;

        // 4. Render each page
        loadingText.style.display = 'none'; // Hide loading text

        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
            const page = await pdf.getPage(pageNum);
            
            // Set scale (zoom) to 1.5 for good readability
            const viewport = page.getViewport({ scale: 1.5 });
            
            // Create a canvas for this page
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            canvas.height = viewport.height;
            canvas.width = viewport.width;
            
            // Add canvas to the container
            container.appendChild(canvas);

            // Render the page into the canvas
            const renderContext = {
                canvasContext: context,
                viewport: viewport
            };
            await page.render(renderContext).promise;
        }
    } catch (error) {
        console.error(error);
        loadingText.textContent = "Error loading PDF. It may have been moved or deleted.";
    }
}

document.addEventListener('DOMContentLoaded', loadBook);