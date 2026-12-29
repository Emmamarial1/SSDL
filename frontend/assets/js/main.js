// 1. Load PDF.js dynamically if it's not already loaded (needed for thumbnails)
if (typeof pdfjsLib === 'undefined') {
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    script.onload = () => {
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    };
    document.head.appendChild(script);
}

document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. Dynamic Navigation ---
    const nav = document.querySelector('.site-header nav');
    const currentPath = window.location.pathname;

    const isActive = (path) => currentPath.includes(path) ? 'active' : '';
    const isHomePage = currentPath === '/' || (currentPath.endsWith('index.html') && !currentPath.includes('dashboard'));
    
    if (nav) {
        const token = localStorage.getItem('ssdl_token');
        const userStr = localStorage.getItem('ssdl_user');
        
        if (token && userStr) {
            const user = JSON.parse(userStr);
            const displayName = user.name ? user.name.split(' ')[0] : (user.email ? user.email.split('@')[0] : 'User');
            
            // ==========================================
            // ADMIN NAVIGATION
            // ==========================================
            if (user.role === 'admin' || user.role === 'owner') {
                nav.innerHTML = `
                    <a href="/library.html" class="${isActive('library.html') ? 'active' : ''}">Library</a>
                    <a href="/categories.html" class="${isActive('categories.html') ? 'active' : ''}">Categories</a>
                    <a href="/contact.html" class="${isActive('contact.html') ? 'active' : ''}">Contact</a>
                    
                    <div class="dropdown">
                        <a href="#" class="dropdown-toggle ${isActive('admin') ? 'active' : ''}" style="color: var(--gold); font-weight: 700;">Admin Tools</a>
                        <div class="dropdown-content">
                            <a href="/admin/dashboard.html">Moderation Queue</a>
                            <a href="/admin/publications.html">All Publications</a>
                            <a href="/admin/users.html">Manage Users</a>
                            <a href="/admin/categories.html">Departments</a>
                            <!-- NEW LINK ADDED HERE -->
                            <a href="/admin/messages.html">Contact Inbox</a>
                            <a href="/admin/reports.html">Reports & Analytics</a>
                        </div>
                    </div>

                    <div class="nav-user-profile" style="display: flex; align-items: center; gap: 1rem; margin-left: 1rem; border-left: 1px solid var(--border); padding-left: 1rem;">
                        <a href="/reader-dashboard/index.html" style="font-weight: 600; color: var(--navy); text-decoration: none;">👤 ${displayName}</a>
                        <a href="#" id="logoutBtn" style="color: var(--muted); font-weight: 500;">Logout</a>
                    </div>
                `;
            } 
            // ==========================================
            // READER / CONTRIBUTOR NAVIGATION
            // ==========================================
            else {
                nav.innerHTML = `
                    <a href="/index.html" class="${isHomePage ? 'active' : ''}">Home</a>
                    <a href="/library.html" class="${isActive('library.html') ? 'active' : ''}">Library</a>
                    <a href="/categories.html" class="${isActive('categories.html') ? 'active' : ''}">Categories</a>
                    <a href="/about.html" class="${isActive('about.html') ? 'active' : ''}">About</a>
                    <a href="/contact.html" class="${isActive('contact.html') ? 'active' : ''}">Contact</a>
                    <a href="/contributor/upload.html" class="${isActive('upload.html') ? 'active' : ''}">Contribute</a>
                    
                    <div class="nav-user-profile" style="display: flex; align-items: center; gap: 1rem; margin-left: 1rem; border-left: 1px solid var(--border); padding-left: 1rem;">
                        <a href="/reader-dashboard/index.html" class="nav-user-name ${isActive('dashboard') ? 'active' : ''}" style="text-decoration: none; font-weight: 600; color: var(--navy);">👤 ${displayName}</a>
                        <a href="#" id="logoutBtn" style="color: var(--muted); font-weight: 500;">Logout</a>
                    </div>
                `;
            }

            document.getElementById('logoutBtn').addEventListener('click', (e) => {
                e.preventDefault();
                localStorage.removeItem('ssdl_token');
                localStorage.removeItem('ssdl_user');
                window.location.href = '/index.html';
            });

        } else {
            // ==========================================
            // GUEST NAVIGATION
            // ==========================================
            nav.innerHTML = `
                <a href="/index.html" class="${isHomePage ? 'active' : ''}">Home</a>
                <a href="/library.html" class="${isActive('library.html') ? 'active' : ''}">Library</a>
                <a href="/categories.html" class="${isActive('categories.html') ? 'active' : ''}">Categories</a>
                <a href="/about.html" class="${isActive('about.html') ? 'active' : ''}">About</a>
                <a href="/contact.html" class="${isActive('contact.html') ? 'active' : ''}">Contact</a>
                <a href="/auth/login.html" class="${isActive('login.html') ? 'active' : ''}" style="color: var(--gold); font-weight: 600;">Login</a>
                <a href="/auth/register.html" class="btn ${isActive('register.html') ? 'active' : ''}" style="padding: 0.4rem 1rem;">Register</a>
            `;
        }
    }

    // --- 2. Sticky Header Shadow on Scroll ---
    const header = document.querySelector('.site-header');
    if (header) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 10) header.classList.add('scrolled');
            else header.classList.remove('scrolled');
        });
    }

    // --- 3. Scroll Reveal Animations ---
    const revealElements = document.querySelectorAll('.reveal');
    if (revealElements.length > 0) {
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });
        revealElements.forEach(el => revealObserver.observe(el));
    }

    // --- 4. Animated Counters ---
    const counters = document.querySelectorAll('.counter');
    if (counters.length > 0) {
        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const counter = entry.target;
                    const target = +counter.getAttribute('data-target');
                    const duration = 2000; 
                    const increment = target / (duration / 16); 
                    let current = 0;
                    const updateCounter = () => {
                        current += increment;
                        if (current < target) {
                            counter.innerText = Math.ceil(current);
                            requestAnimationFrame(updateCounter);
                        } else counter.innerText = target;
                    };
                    updateCounter();
                    counterObserver.unobserve(counter);
                }
            });
        }, { threshold: 0.5 });
        counters.forEach(el => counterObserver.observe(el));
    }

    // --- 5. Fetch Recently Added Publications (Homepage Only) ---
    const featuredGrid = document.getElementById('featuredGrid');
    if (featuredGrid) {
        fetch('/api/publications?sort=newest')
            .then(res => res.json())
            .then(data => {
                if (!data.length) {
                    featuredGrid.innerHTML = '<p style="color: var(--muted); grid-column: 1/-1; text-align: center;">No publications added yet. Be the first to contribute!</p>';
                    return;
                }

                const recent = data.slice(0, 3);
                
                featuredGrid.innerHTML = recent.map((book, index) => {
                    const firstLetter = book.title ? book.title.charAt(0).toUpperCase() : 'B';
                    return `
                    <article class="book-card" style="padding: 0; overflow: hidden; display: flex; flex-direction: column;">
                        <div class="compact-cover" id="home-thumb-${book.id}-${index}" style="height: 180px;">
                            <span class="compact-badge">PDF</span>
                            <span class="compact-category">${book.category_name || 'General'}</span>
                            ${book.file_path ? `<canvas style="display:none;"></canvas>` : ''}
                            <div class="placeholder-letter">${firstLetter}</div>
                        </div>
                        <div style="padding: 1.5rem; display: flex; flex-direction: column; flex-grow: 1;">
                            <h3 style="font-size: 1.1rem; margin-bottom: 0.5rem; color: var(--navy);">
                                <a href="/publication/details.html?id=${book.id}" style="color: inherit; text-decoration: none;">${book.title}</a>
                            </h3>
                            <p style="font-size: 0.85rem; color: var(--muted); margin-bottom: 1.5rem; flex-grow: 1;">${book.description ? book.description.substring(0, 80) + '...' : 'No description.'}</p>
                            <div class="card-actions" style="margin-top: auto;">
                                <a href="/reader/read.html?id=${book.id}" class="btn" style="width: 100%;">Read Now</a>
                            </div>
                        </div>
                    </article>`;
                }).join('');

                recent.forEach((book, index) => {
                    if (book.file_path) generatePdfThumbnail(`home-thumb-${book.id}-${index}`, `/uploads/${book.file_path}`);
                });
            })
            .catch(err => {
                console.error(err);
                featuredGrid.innerHTML = '<p style="color: #dc3545; grid-column: 1/-1; text-align: center;">Failed to load recent publications.</p>';
            });
    }
});

// Helper for PDF Thumbnails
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
        img.style.width = '100%';
        img.style.height = '100%';
        img.style.objectFit = 'cover';
        img.style.objectPosition = 'top';
        
        canvas.remove();
        if (placeholder) placeholder.remove();
        container.appendChild(img);
    } catch (err) { console.warn('Thumbnail failed:', fileUrl, err); }
}