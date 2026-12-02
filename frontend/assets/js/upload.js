document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('ssdl_token');

    if (!token) {
        alert("You must be logged in to upload a publication.");
        window.location.href = '/auth/login.html';
        return;
    }

    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const dropZoneContent = document.getElementById('dropZoneContent');
    const filePreview = document.getElementById('filePreview');
    const fileNameDisplay = document.getElementById('fileName');
    const fileSizeDisplay = document.getElementById('fileSize');
    const removeFileBtn = document.getElementById('removeFile');
    const pdfPreviewCanvas = document.getElementById('pdfPreviewCanvas');
    const fileIcon = document.querySelector('.file-icon');
    
    const uploadForm = document.getElementById('uploadForm');
    const submitBtn = document.getElementById('submitBtn');
    
    const progressContainer = document.getElementById('progressContainer');
    const progressBar = document.getElementById('progressBar');
    const progressPercent = document.getElementById('progressPercent');

    const descriptionInput = document.getElementById('description');
    const charCount = document.getElementById('charCount');

    let selectedFile = null;
    const MAX_FILE_SIZE = 50 * 1024 * 1024;

    if (descriptionInput && charCount) {
        descriptionInput.addEventListener('input', () => {
            const currentLength = descriptionInput.value.length;
            charCount.textContent = currentLength;
            charCount.style.color = currentLength >= 480 ? '#dc3545' : 'var(--muted)';
        });
    }

    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, e => { e.preventDefault(); e.stopPropagation(); }, false);
    });

    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => dropZone.classList.add('dragover'), false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => dropZone.classList.remove('dragover'), false);
    });

    dropZone.addEventListener('drop', (e) => handleFiles(e.dataTransfer.files));
    dropZone.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', function() { handleFiles(this.files); });

    async function handleFiles(files) {
        if (files.length === 0) return;
        const file = files[0];
        
        if (file.type !== 'application/pdf') return alert("Please upload a PDF file only.");
        if (file.size > MAX_FILE_SIZE) return alert("File is too large. Maximum size is 50MB.");

        selectedFile = file;
        fileNameDisplay.textContent = file.name;
        fileSizeDisplay.textContent = (file.size / (1024 * 1024)).toFixed(2) + ' MB';
        
        dropZoneContent.style.display = 'none';
        filePreview.style.display = 'flex';

        if (typeof pdfjsLib !== 'undefined') {
            try {
                const arrayBuffer = await file.arrayBuffer();
                const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
                const page = await pdf.getPage(1);
                const viewport = page.getViewport({ scale: 0.5 });
                
                const context = pdfPreviewCanvas.getContext('2d');
                pdfPreviewCanvas.height = viewport.height;
                pdfPreviewCanvas.width = viewport.width;

                await page.render({ canvasContext: context, viewport: viewport }).promise;
                
                fileIcon.style.display = 'none';
                pdfPreviewCanvas.style.display = 'block';
            } catch (err) {
                console.warn("Could not generate preview", err);
            }
        }
    }

    removeFileBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        selectedFile = null;
        fileInput.value = '';
        dropZoneContent.style.display = 'block';
        filePreview.style.display = 'none';
        pdfPreviewCanvas.style.display = 'none';
        fileIcon.style.display = 'block';
    });

    uploadForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!selectedFile) return alert("Please upload a PDF file first.");

        const formData = new FormData();
        formData.append('file', selectedFile);
        formData.append('title', document.getElementById('title').value);
        formData.append('author', document.getElementById('author').value);
        formData.append('category_id', document.getElementById('category').value);
        formData.append('description', descriptionInput.value);

        submitBtn.disabled = true;
        submitBtn.innerHTML = 'Uploading...';
        progressContainer.style.display = 'block';

        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/api/publications/upload', true);
        
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);

        xhr.upload.addEventListener('progress', (e) => {
            if (e.lengthComputable) {
                const percentComplete = Math.round((e.loaded / e.total) * 100);
                progressBar.style.width = percentComplete + '%';
                progressPercent.textContent = percentComplete + '%';
            }
        });

        xhr.onload = function() {
            if (xhr.status >= 200 && xhr.status < 300) {
                progressBar.style.width = '100%';
                progressPercent.textContent = '100%';
                setTimeout(() => {
                    alert("Success! Your publication has been submitted and is pending review.");
                    // FIXED: Redirect to the Contributor Dashboard we just built
                    window.location.href = '/contributor/dashboard.html'; 
                }, 500);
            } else {
                let errorMsg = "Upload failed.";
                try {
                    const response = JSON.parse(xhr.responseText);
                    errorMsg = response.error || response.message || errorMsg;
                } catch(e) {}
                alert("Server Error: " + errorMsg);
                resetUploadState();
            }
        };

        xhr.onerror = function() {
            alert("Network error occurred.");
            resetUploadState();
        };

        xhr.send(formData);
    });

    function resetUploadState() {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<span>Submit Publication</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>`;
        progressContainer.style.display = 'none';
        progressBar.style.width = '0%';
        progressPercent.textContent = '0%';
    }
});