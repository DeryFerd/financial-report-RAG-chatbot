// =================================================================
// SCRIPT.JS VERSI FINAL DEFINITIF (SEMUA FITUR & PERBAIKAN)
// =================================================================

// --- KONFIGURASI PENTING ---
const BACKEND_URL = 'https://glorious-space-enigma-wpppwrvjqvvhv455-8000.app.github.dev';

// --- DOM Elements ---
const themeToggle = document.getElementById('themeToggle');
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const manualUploadBtn = document.getElementById('manualUploadBtn');
const documentList = document.getElementById('documentList');
const chatContainer = document.getElementById('chatContainer');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const clearBtn = document.getElementById('clearBtn');
const exportBtn = document.getElementById('exportBtn');
// (dan semua elemen DOM lainnya)

// --- State ---
let uploadedFiles = [];
let currentFileName = "";
let chatHistory = [];

// --- Theme Toggle ---
themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    themeToggle.innerHTML = document.body.classList.contains('dark-mode') ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
});

// --- File Upload Logic ---
manualUploadBtn.addEventListener('click', () => fileInput.click());
uploadArea.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', (e) => handleFiles(e.target.files));
['dragover', 'dragleave', 'drop'].forEach(eventName => {
    uploadArea.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (eventName === 'dragover') uploadArea.classList.add('drag-over');
        else uploadArea.classList.remove('drag-over');
        if (eventName === 'drop') handleFiles(e.dataTransfer.files);
    });
});

async function handleFiles(files) {
    if (!files || files.length === 0) return;
    const file = files[0];
    
    documentList.innerHTML = '';
    const fileId = Date.now();
    const fileObj = { id: fileId, name: file.name, status: 'processing' };
    uploadedFiles = [fileObj];
    renderDocumentList();

    const formData = new FormData();
    formData.append("file", file);

    try {
        addMessage('bot', `Mengunggah dan memproses '${file.name}'... Proses ini bisa memakan waktu hingga 1-2 menit di CPU. Mohon tunggu...`, null, false);
        manualUploadBtn.disabled = true;
        
        const response = await fetch(`${BACKEND_URL}/upload`, { method: 'POST', body: formData });
        const data = await response.json();
        if (!response.ok) throw new Error(data.detail || 'Upload failed from server');

        const index = uploadedFiles.findIndex(f => f.id === fileId);
        if (index !== -1) {
            uploadedFiles[index].status = 'success';
            currentFileName = uploadedFiles[index].name;
            renderDocumentList();
            addMessage('bot', `✅ File '${file.name}' berhasil diproses. Anda bisa mulai bertanya.`);
        }
    } catch (error) {
        console.error('Error uploading file:', error);
        const index = uploadedFiles.findIndex(f => f.id === fileId);
        if (index !== -1) { uploadedFiles[index].status = 'error'; renderDocumentList(); }
        addMessage('bot', `❌ Error: ${error.message}.`);
    } finally {
        manualUploadBtn.disabled = false;
    }
}

function renderDocumentList() {
    documentList.innerHTML = '';
    uploadedFiles.forEach(file => {
        const item = document.createElement('div');
        item.className = 'document-item';
        let statusText = '';
        switch(file.status) {
            case 'processing': statusText = '⏳ Processing'; break;
            case 'success': statusText = '✅ Selesai'; break;
            case 'error': statusText = '❌ Error'; break;
        }
        item.innerHTML = `<span>${file.name}</span><div><span class="status ${file.status}">${statusText}</span></div>`;
        documentList.appendChild(item);
    });
}

// --- Chat Logic ---
sendBtn.addEventListener('click', sendMessage);
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
});

async function sendMessage() {
    const text = userInput.value.trim();
    if (!text || !currentFileName) {
        if (!currentFileName) alert("Silakan upload dokumen yang sudah diproses terlebih dahulu.");
        return;
    }

    addMessage('user', text);
    userInput.value = '';
    showTypingIndicator(); // <-- Memanggil fungsi loading shimmer

    try {
        const response = await fetch(`${BACKEND_URL}/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query: text })
        });
        const data = await response.json();
        removeTypingIndicator();
        if (!response.ok) throw new Error(data.detail || 'Failed to get response');
        const citation = { doc: currentFileName, page: data.source };
        addMessage('bot', data.answer, citation);
    } catch (error) {
        removeTypingIndicator();
        console.error('Chat Error:', error);
        addMessage('bot', `Sorry, an error occurred: ${error.message}`);
    }
}

// --- UI Functions ---
function addMessage(sender, text, citation = null, saveToHistory = true) {
    const bubble = document.createElement('div');
    bubble.className = sender === 'user' ? 'user-bubble chat-bubble' : 'bot-bubble chat-bubble';
    
    const p = document.createElement('p');
    p.textContent = text.trim();
    bubble.appendChild(p);

    if (sender === 'bot' && citation && citation.page) {
        const citationEl = document.createElement('div');
        citationEl.className = 'citation';
        citationEl.textContent = `[Sumber: ${citation.page}]`;
        bubble.appendChild(citationEl);
    }
    
    const timeEl = document.createElement('div');
    timeEl.className = 'timestamp';
    timeEl.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    bubble.appendChild(timeEl);

    chatContainer.appendChild(bubble);
    chatContainer.scrollTop = chatContainer.scrollHeight;

    if (saveToHistory) {
        chatHistory.push({ sender, text, citation, timestamp: new Date() });
        localStorage.setItem('financialChatHistory', JSON.stringify(chatHistory));
    }
}

// --- [BARU] FUNGSI LOADING SHIMMER ---
function showTypingIndicator() {
    removeTypingIndicator();
    const indicator = document.createElement('div');
    indicator.className = 'bot-bubble chat-bubble';
    indicator.id = 'typingIndicator';
    indicator.innerHTML = `
        <div class="shimmer-wrapper">
            <div class="shimmer-line"></div>
        </div>
    `;
    chatContainer.appendChild(indicator);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function removeTypingIndicator() {
    const indicator = document.getElementById('typingIndicator');
    if (indicator) indicator.remove();
}

// --- Event Listeners Lainnya ---
clearBtn.addEventListener('click', () => {
    if (confirm('Hapus semua percakapan dan reset sesi?')) {
        chatContainer.innerHTML = '';
        documentList.innerHTML = '';
        chatHistory = [];
        uploadedFiles = [];
        currentFileName = "";
        localStorage.removeItem('financialChatHistory');
        addMessage('bot', 'Sesi telah direset. Silakan unggah dokumen baru.', null, false);
        const submitButton = document.getElementById('manualUploadBtn');
        if (submitButton) submitButton.disabled = false;
        const fileInput = document.getElementById('fileInput');
        if(fileInput) fileInput.value = '';
    }
});

exportBtn.addEventListener('click', () => {
    alert("Fungsi ekspor belum terhubung ke backend.");
});

// Hapus pemanggilan loadHistory untuk sesi yang bersih setiap saat
document.addEventListener('DOMContentLoaded', () => {
    addMessage('bot', 'Halo! Saya adalah Financial RAG Chatbot. Silakan unggah dokumen untuk memulai.', null, false);
});