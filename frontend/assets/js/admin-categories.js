document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('ssdl_token');
    if (!token) {
        window.location.href = '/auth/login.html';
        return;
    }

    const authHeaders = { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    };
    
    const grid = document.getElementById('categoriesGrid');
    const addForm = document.getElementById('addCategoryForm');
    const newCategoryInput = document.getElementById('newCategoryName');

    // 1. Fetch and Render Categories
    async function loadCategories() {
        try {
            const res = await fetch('/api/admin/categories', { headers: authHeaders });
            if (!res.ok) throw new Error("Auth failed");
            
            const data = await res.json();
            
            if (!data.length) {
                grid.innerHTML = '<p style="color: var(--muted); grid-column: 1/-1;">No categories found. Add one above.</p>';
                return;
            }

            grid.innerHTML = data.map(cat => `
                <article class="compact-card animate-in" style="padding: 1.5rem; display: flex; flex-direction: column; justify-content: space-between; min-height: 120px;">
                    <div>
                        <h3 style="font-size: 1.1rem; color: var(--navy); margin-bottom: 0.2rem;">${cat.name}</h3>
                        <span style="font-size: 0.7rem; color: var(--muted); text-transform: uppercase; letter-spacing: 0.05em;">ID: ${cat.id}</span>
                    </div>
                    <button onclick="deleteCategory(${cat.id}, '${cat.name}')" class="btn btn-outline" style="margin-top: 1rem; padding: 0.4rem; font-size: 0.75rem; color: #dc3545; border-color: #f1c0c5; background: rgba(220, 53, 69, 0.05);">
                        Delete
                    </button>
                </article>
            `).join('');

        } catch (err) {
            console.error(err);
            grid.innerHTML = '<p style="color: #dc3545; grid-column: 1/-1;">Error loading categories.</p>';
        }
    }

    // 2. Add New Category
    addForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = newCategoryInput.value.trim();
        if (!name) return;

        const submitBtn = addForm.querySelector('button');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Adding...';

        try {
            const res = await fetch('/api/admin/categories', {
                method: 'POST',
                headers: authHeaders,
                body: JSON.stringify({ name })
            });
            const data = await res.json();

            if (res.ok) {
                newCategoryInput.value = '';
                loadCategories(); // Reload the grid
            } else {
                alert(data.message || 'Failed to add category');
            }
        } catch (err) {
            console.error(err);
            alert('Network error');
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Add';
        }
    });

    // 3. Delete Category
    window.deleteCategory = async (id, name) => {
        if (!confirm(`Are you sure you want to delete the "${name}" department?`)) return;

        try {
            const res = await fetch(`/api/admin/categories/${id}`, {
                method: 'DELETE',
                headers: authHeaders
            });

            if (res.ok) {
                loadCategories();
            } else {
                const data = await res.json();
                alert(data.message || 'Cannot delete this category.');
            }
        } catch (err) {
            console.error(err);
            alert('Network error');
        }
    };

    // Initial Load
    loadCategories();
});