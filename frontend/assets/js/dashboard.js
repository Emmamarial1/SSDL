document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('ssdl_token');
    const userStr = localStorage.getItem('ssdl_user');

    if (!token || !userStr) {
        window.location.href = '/auth/login.html';
        return;
    }

    const user = JSON.parse(userStr);
    
    // --- 1. Populate User Data ---
    const firstName = user.name.split(' ')[0];
    const initials = user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

    document.getElementById('welcomeName').textContent = `Welcome back, ${firstName}.`;
    document.getElementById('userAvatar').textContent = initials;
    document.getElementById('profileDisplayName').textContent = user.name;
    document.getElementById('profileRoleBadge').textContent = user.role;
    
    document.getElementById('profileName').value = user.name;
    document.getElementById('profileEmail').value = user.email;
    document.getElementById('profileRole').value = user.role;

    // --- 2. Tab Switching Logic ---
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => {
                b.classList.remove('active');
                b.style.background = 'transparent';
                b.style.color = 'var(--muted)';
                b.style.boxShadow = 'none';
            });
            
            tabPanes.forEach(p => p.style.display = 'none');
            
            btn.classList.add('active');
            btn.style.background = 'var(--white)';
            btn.style.color = 'var(--navy)';
            btn.style.boxShadow = '0 4px 10px rgba(0,0,0,0.08)';
            
            const targetPane = document.getElementById(btn.dataset.target);
            targetPane.style.display = 'block';
            targetPane.style.animation = 'fadeIn 0.4s ease';
        });
    });

    const userId = parseInt(user.id);

    // --- 3. Fetch My Uploads ---
    const uploadsGrid = document.getElementById('uploadsGrid');
    
    fetch(`/api/dashboard/publications?userId=${userId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
    })
        .then(res => res.json())
        .then(data => {
            if (!data.length) {
                uploadsGrid.innerHTML = `
                    <div class="empty-state" style="grid-column: 1/-1; text-align: center; padding: 4rem 2rem; background: white; border: 2px dashed var(--border); border-radius: 12px;">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" stroke-width="1.5" style="margin-bottom: 1rem;"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                        <h3 style="font-family: var(--font-heading); color: var(--navy); font-size: 1.6rem; margin-bottom: 0.5rem;">No publications yet</h3>
                        <p style="color: var(--muted); font-size: 0.9rem; margin-bottom: 1.5rem;">You haven't uploaded any research or literature to the archive.</p>
                        <a href="/contributor/upload.html" class="btn" style="padding: 0.6rem 1.5rem;">Upload Your First Document</a>
                    </div>
                `;
                return;
            }
            
            uploadsGrid.innerHTML = data.map(book => {
                // Determine text color based on status
                let statusColor = '#d39e00'; // pending (orange)
                if (book.status === 'approved') statusColor = 'var(--green)';
                if (book.status === 'rejected') statusColor = '#dc3545';

                // Get the day and month for a cleaner date
                const dateObj = new Date(book.created_at);
                const dateStr = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

                return `
                <article class="compact-card">
                    <div class="compact-cover">
                        <span class="compact-badge" style="color: ${statusColor}; border-bottom: 2px solid ${statusColor};">${book.status}</span>
                        <div class="placeholder-letter">${book.title.charAt(0).toUpperCase()}</div>
                    </div>
                    <div class="compact-details">
                        <h3>${book.title}</h3>
                        <p>
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                            ${dateStr}
                        </p>
                        <a href="/reader/read.html?id=${book.id}" class="btn">Read Document</a>
                    </div>
                </article>
                `;
            }).join('');
        })
        .catch(err => {
            console.error(err);
            uploadsGrid.innerHTML = '<p style="color: #dc3545; grid-column: 1/-1;">Error loading your uploads.</p>';
        });

    // --- 4. Fetch My Favorites ---
    const favoritesGrid = document.getElementById('favoritesGrid');
    fetch(`/api/dashboard/favorites?userId=${userId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
    })
        .then(res => res.json())
        .then(data => {
            if (!data.length) {
                favoritesGrid.innerHTML = `
                    <div class="empty-state" style="grid-column: 1/-1; text-align: center; padding: 4rem 2rem; background: white; border: 2px dashed var(--border); border-radius: 12px;">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" stroke-width="1.5" style="margin-bottom: 1rem;"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>
                        <h3 style="font-family: var(--font-heading); color: var(--navy); font-size: 1.6rem; margin-bottom: 0.5rem;">No saved favorites</h3>
                        <p style="color: var(--muted); font-size: 0.9rem; margin-bottom: 1.5rem;">Browse the library and click "Save" to build your personal collection.</p>
                        <a href="/library.html" class="btn" style="padding: 0.6rem 1.5rem;">Explore the Library</a>
                    </div>
                `;
                return;
            }
            favoritesGrid.innerHTML = data.map(book => `
                <article class="compact-card">
                    <div class="compact-cover">
                        <span class="compact-badge" style="color: var(--navy); border-bottom: 2px solid var(--navy);">PDF</span>
                        <div class="placeholder-letter">${book.title.charAt(0).toUpperCase()}</div>
                    </div>
                    <div class="compact-details">
                        <h3>${book.title}</h3>
                        <p>
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                            ${book.description ? book.description.substring(0, 35) + '...' : 'Saved Document'}
                        </p>
                        <a href="/reader/read.html?id=${book.id}" class="btn">Read Document</a>
                    </div>
                </article>
            `).join('');
        })
        .catch(err => {
            console.error(err);
            favoritesGrid.innerHTML = '<p style="color: #dc3545; grid-column: 1/-1;">Error loading favorites.</p>';
        });
});