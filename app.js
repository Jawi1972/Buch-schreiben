const STORAGE_KEY = 'schreibfortschritt-projects';

let projects = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
projects.forEach(p => {
    if (p.content === undefined) p.content = '';
});

const bookForm = document.getElementById('book-form');
const bookList = document.getElementById('book-list');
const emptyState = document.getElementById('empty-state');
const shareModal = document.getElementById('share-modal');
const sharePreview = document.getElementById('share-preview');
const copyBtn = document.getElementById('copy-btn');
const shareBtn = document.getElementById('share-btn');

bookForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('book-title').value.trim();
    const targetWords = parseInt(document.getElementById('target-words').value);
    const chapters = parseInt(document.getElementById('book-chapters').value) || null;

    if (!title || targetWords < 1) return;

    projects.push({
        id: Date.now(),
        title,
        targetWords,
        content: '',
        chapters
    });

    saveAndRender();
    bookForm.reset();
});

function saveAndRender() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    renderBooks();
}

function formatNumber(n) {
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function countWords(text) {
    if (!text || !text.trim()) return 0;
    return text.trim().split(/\s+/).filter(w => w.length > 0).length;
}

function renderBooks() {
    bookList.innerHTML = '';

    if (projects.length === 0) {
        emptyState.classList.remove('hidden');
        return;
    }

    emptyState.classList.add('hidden');

    projects.forEach((project, index) => {
        const content = project.content || '';
        const currentWords = project.content !== undefined ? countWords(content) : (project.currentWords || 0);
        if (project.content !== undefined) project.currentWords = currentWords;
        const percent = Math.round((currentWords / project.targetWords) * 100);

        const card = document.createElement('div');
        card.className = 'book-card';
        card.dataset.id = project.id;

        card.innerHTML = `
            <h3>${escapeHtml(project.title)}</h3>
            ${project.chapters ? `<p class="author">${project.chapters} Kapitel</p>` : ''}
            <div class="progress-bar-container">
                <div class="progress-bar" style="width: ${percent}%"></div>
            </div>
            <div class="progress-info">
                <span class="progress-text">${formatNumber(currentWords)} von ${formatNumber(project.targetWords)} Wörter</span>
                <span class="progress-percent">${percent}%</span>
            </div>
            <div class="editor-section">
                <label class="editor-label">Schreiben</label>
                <textarea data-book-id="${project.id}" class="writer-textarea" placeholder="Schreibe hier deinen Text…">${escapeHtml(content)}</textarea>
            </div>
            <div class="card-actions">
                <button class="btn btn-primary btn-small share-book-btn" data-index="${index}">📤 Teilen</button>
                <button class="btn btn-secondary btn-small delete-book-btn" data-id="${project.id}">Löschen</button>
            </div>
        `;

        bookList.appendChild(card);
    });

    document.querySelectorAll('.writer-textarea').forEach(textarea => {
        textarea.addEventListener('input', () => {
            const id = parseInt(textarea.dataset.bookId);
            const project = projects.find(p => p.id === id);
            if (project) {
                project.content = textarea.value;
                project.currentWords = countWords(project.content);
                localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
                const percent = Math.round((project.currentWords / project.targetWords) * 100);
                const card = textarea.closest('.book-card');
                if (card) {
                    card.querySelector('.progress-bar').style.width = percent + '%';
                    card.querySelector('.progress-text').textContent = `${formatNumber(project.currentWords)} von ${formatNumber(project.targetWords)} Wörter`;
                    card.querySelector('.progress-percent').textContent = percent + '%';
                }
            }
        });
    });

    document.querySelectorAll('.share-book-btn').forEach(btn => {
        btn.addEventListener('click', () => openShareModal(parseInt(btn.dataset.index)));
    });

    document.querySelectorAll('.delete-book-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            projects = projects.filter(p => p.id !== parseInt(btn.dataset.id));
            saveAndRender();
        });
    });
}

function openShareModal(projectIndex) {
    const project = projects[projectIndex];
    const percent = Math.round((project.currentWords / project.targetWords) * 100);

    const text = `✍️ Ich schreibe gerade an "${project.title}"

📝 ${formatNumber(project.currentWords)} von ${formatNumber(project.targetWords)} Wörter (${percent}%)`;

    sharePreview.textContent = text;
    shareModal.classList.add('active');
    shareModal.dataset.currentIndex = projectIndex;

    copyBtn.onclick = () => {
        navigator.clipboard.writeText(text).then(() => {
            copyBtn.textContent = '✓ Kopiert!';
            setTimeout(() => { copyBtn.textContent = '📋 In Zwischenablage kopieren'; }, 2000);
        });
    };

    shareBtn.onclick = () => {
        if (navigator.share) {
            navigator.share({
                title: `Schreibfortschritt: ${project.title}`,
                text: text
            }).then(() => shareModal.classList.remove('active'));
        }
    };
}

document.querySelector('.modal-close').addEventListener('click', () => {
    shareModal.classList.remove('active');
});

shareModal.addEventListener('click', (e) => {
    if (e.target === shareModal) shareModal.classList.remove('active');
});

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

renderBooks();
