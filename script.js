// ===== Tab Switching =====
document.querySelectorAll('.tool-tab').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.tool-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tool-panel').forEach(p => p.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById(tab.dataset.tool).classList.add('active');
    });
});

// ===== Toast =====
function toast(msg) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2500);
}

// ===== 1. Image Compress =====
const compressDrop = document.getElementById('compress-drop');
const compressInput = document.getElementById('compress-input');
const compressControls = document.getElementById('compress-controls');
const qualitySlider = document.getElementById('quality');
const qualityVal = document.getElementById('quality-val');
const compressOriginal = document.getElementById('compress-original');
const compressResult = document.getElementById('compress-result');
const originalSize = document.getElementById('original-size');
const resultSize = document.getElementById('result-size');
const downloadBtn = document.getElementById('download-compressed');

compressDrop.addEventListener('click', () => compressInput.click());
compressDrop.addEventListener('dragover', e => { e.preventDefault(); compressDrop.classList.add('dragover'); });
compressDrop.addEventListener('dragleave', () => compressDrop.classList.remove('dragover'));
compressDrop.addEventListener('drop', e => {
    e.preventDefault();
    compressDrop.classList.remove('dragover');
    handleCompressFile(e.dataTransfer.files[0]);
});
compressInput.addEventListener('change', e => handleCompressFile(e.target.files[0]));

qualitySlider.addEventListener('input', () => {
    qualityVal.textContent = qualitySlider.value + '%';
    if (compressResult.src) compressImage(compressResult._file);
});

let compressBlob = null;

function handleCompressFile(file) {
    if (!file || !file.type.startsWith('image/')) { toast('请选择图片文件'); return; }
    compressResult._file = file;
    compressOriginal.src = URL.createObjectURL(file);
    originalSize.textContent = '原图大小: ' + formatSize(file.size);
    compressControls.style.display = 'block';
    compressImage(file);
}

function compressImage(file) {
    const reader = new FileReader();
    reader.onload = e => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);
            canvas.toBlob(blob => {
                compressBlob = blob;
                compressResult.src = URL.createObjectURL(blob);
                resultSize.textContent = '压缩后大小: ' + formatSize(blob.size) +
                    ' (节省 ' + Math.round((1 - blob.size/file.size)*100) + '%)';
            }, file.type, qualitySlider.value / 100);
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

downloadBtn.addEventListener('click', () => {
    if (!compressBlob) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(compressBlob);
    a.download = 'compressed_' + Date.now() + '.' + (compressResult._file.type.split('/')[1] || 'jpg');
    a.click();
    toast('下载中...');
});

// ===== 2. Color Palette =====
const paletteDrop = document.getElementById('palette-drop');
const paletteInput = document.getElementById('palette-input');
const paletteImg = document.getElementById('palette-img');
const paletteColors = document.getElementById('palette-colors');

paletteDrop.addEventListener('click', () => paletteInput.click());
paletteDrop.addEventListener('dragover', e => { e.preventDefault(); paletteDrop.classList.add('dragover'); });
paletteDrop.addEventListener('dragleave', () => paletteDrop.classList.remove('dragover'));
paletteDrop.addEventListener('drop', e => {
    e.preventDefault();
    paletteDrop.classList.remove('dragover');
    handlePaletteFile(e.dataTransfer.files[0]);
});
paletteInput.addEventListener('change', e => handlePaletteFile(e.target.files[0]));

function handlePaletteFile(file) {
    if (!file || !file.type.startsWith('image/')) { toast('请选择图片文件'); return; }
    const url = URL.createObjectURL(file);
    paletteImg.src = url;
    paletteImg.style.display = 'block';
    extractColors(url, 6);
}

function extractColors(imgUrl, count) {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 150;
        const scale = Math.min(maxDim / img.width, maxDim / img.height);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;

        const colorMap = {};
        for (let i = 0; i < data.length; i += 4) {
            const r = data[i], g = data[i+1], b = data[i+2];
            // Quantize to reduce noise
            const key = Math.round(r/32)*32 + ',' + Math.round(g/32)*32 + ',' + Math.round(b/32)*32;
            colorMap[key] = (colorMap[key] || 0) + 1;
        }

        const sorted = Object.entries(colorMap).sort((a, b) => b[1] - a[1]).slice(0, count);
        paletteColors.innerHTML = sorted.map(([key]) => {
            const [r, g, b] = key.split(',').map(Number);
            const hex = '#' + [r,g,b].map(c => c.toString(16).padStart(2,'0')).join('');
            return `<div class="color-chip" style="background:${hex}" onclick="copyColor('${hex}')"><span>${hex}</span></div>`;
        }).join('');
    };
    img.src = imgUrl;
}

function copyColor(hex) {
    navigator.clipboard.writeText(hex).then(() => toast('已复制: ' + hex));
}

// ===== 3. Word Counter =====
const wordInput = document.getElementById('word-input');
wordInput.addEventListener('input', () => {
    const text = wordInput.value;
    document.getElementById('count-chars').textContent = text.length;
    document.getElementById('count-words').textContent = (text.match(/[一-鿿]/g) || []).length;
    document.getElementById('count-en').textContent = (text.match(/[a-zA-Z]+/g) || []).length;
    document.getElementById('count-lines').textContent = text ? text.split('\n').length : 0;
    document.getElementById('count-para').textContent = text ? text.split('\n').filter(l => l.trim()).length : 0;
});

// ===== 4. Password Generator =====
const pwLength = document.getElementById('pw-length');
const pwLengthVal = document.getElementById('pw-length-val');
pwLength.addEventListener('input', () => pwLengthVal.textContent = pwLength.value);

document.getElementById('pw-generate').addEventListener('click', generatePassword);
document.getElementById('pw-copy').addEventListener('click', () => {
    const pw = document.getElementById('pw-output').value;
    if (pw) { navigator.clipboard.writeText(pw).then(() => toast('密码已复制!')); }
});

function generatePassword() {
    const len = parseInt(pwLength.value);
    const upper = document.getElementById('pw-upper').checked;
    const lower = document.getElementById('pw-lower').checked;
    const num = document.getElementById('pw-number').checked;
    const sym = document.getElementById('pw-symbol').checked;

    let chars = '';
    if (upper) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (lower) chars += 'abcdefghijklmnopqrstuvwxyz';
    if (num) chars += '0123456789';
    if (sym) chars += '!@#$%^&*()_+-=[]{}|;:,.<>?';

    if (!chars) { toast('请至少选择一种字符类型'); return; }

    const array = new Uint32Array(len);
    crypto.getRandomValues(array);
    let pw = '';
    for (let i = 0; i < len; i++) pw += chars[array[i] % chars.length];
    document.getElementById('pw-output').value = pw;

    // Strength estimation
    let strength = '弱', color = 'var(--danger)';
    if (len >= 12 && ((upper && lower) || (upper && num) || (lower && num))) { strength = '中等'; color = 'var(--warning)'; }
    if (len >= 16 && upper && lower && num && sym) { strength = '强 💪'; color = 'var(--success)'; }
    if (len >= 24 && upper && lower && num && sym) { strength = '非常强 🔥'; color = 'var(--success)'; }
    const el = document.getElementById('pw-strength');
    el.textContent = '密码强度: ' + strength;
    el.style.color = color;
}

// ===== 5. BMI Calculator =====
document.getElementById('bmi-calc-btn').addEventListener('click', () => {
    const h = parseFloat(document.getElementById('bmi-height').value) / 100;
    const w = parseFloat(document.getElementById('bmi-weight').value);
    if (!h || !w || h <= 0 || w <= 0) { toast('请输入有效的身高和体重'); return; }

    const bmi = w / (h * h);
    const result = document.getElementById('bmi-result');
    result.style.display = 'block';
    document.getElementById('bmi-value').textContent = bmi.toFixed(1);

    let level, color, pct;
    if (bmi < 18.5) { level = '偏瘦'; color = '#3b82f6'; pct = Math.max(5, bmi / 18.5 * 25); }
    else if (bmi < 24) { level = '正常 ✅'; color = 'var(--success)'; pct = 25 + (bmi - 18.5) / 5.5 * 25; }
    else if (bmi < 28) { level = '偏重'; color = 'var(--warning)'; pct = 50 + (bmi - 24) / 4 * 25; }
    else { level = '肥胖'; color = 'var(--danger)'; pct = Math.min(100, 75 + (bmi - 28) / 10 * 25); }

    document.getElementById('bmi-level').innerHTML = `<span style="color:${color}">${level}</span>`;
    document.getElementById('bmi-fill').style.width = pct + '%';
    document.getElementById('bmi-fill').style.background = color;
});

// ===== 6. URL Codec =====
document.getElementById('url-encode').addEventListener('click', () => {
    const input = document.getElementById('url-input').value;
    document.getElementById('url-output').value = encodeURIComponent(input);
});
document.getElementById('url-decode').addEventListener('click', () => {
    const input = document.getElementById('url-input').value;
    try { document.getElementById('url-output').value = decodeURIComponent(input); }
    catch { toast('解码失败，请检查输入'); }
});
document.getElementById('url-copy').addEventListener('click', () => {
    const out = document.getElementById('url-output').value;
    if (out) { navigator.clipboard.writeText(out).then(() => toast('已复制!')); }
});

// ===== 7. Markdown Preview =====
// Simple markdown parser (no library needed)
document.getElementById('md-input').addEventListener('input', () => {
    document.getElementById('md-preview').innerHTML = parseMarkdown(document.getElementById('md-input').value);
});

// Pre-fill markdown and trigger preview
document.getElementById('md-input').dispatchEvent(new Event('input'));

function parseMarkdown(md) {
    let html = md;
    // Escape HTML
    html = html.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    // Code blocks (```)
    html = html.replace(/```(\w*)\n([\s\S]*?)```/g, '<pre><code class="language-$1">$2</code></pre>');
    // Inline code
    html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
    // Bold
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    // Italic
    html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    // Images
    html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1">');
    // Links
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank">$1</a>');
    // Headers
    html = html.replace(/^#### (.+)$/gm, '<h4>$1</h4>');
    html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>');
    html = html.replace(/^## (.+)$/gm, '<h2>$1</h2>');
    html = html.replace(/^# (.+)$/gm, '<h1>$1</h1>');
    // Blockquote
    html = html.replace(/^&gt; (.+)$/gm, '<blockquote>$1</blockquote>');
    // Horizontal rule
    html = html.replace(/^---$/gm, '<hr>');
    // Unordered lists
    html = html.replace(/^[\-\*] (.+)$/gm, '<li>$1</li>');
    html = html.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');
    // Paragraphs
    html = html.replace(/^(?!<[a-z]|<\/|$)(.+)$/gm, '<p>$1</p>');
    // Clean up empty paragraphs
    html = html.replace(/<p><\/p>/g, '');

    return html;
}

// ===== Utility =====
function formatSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024*1024) return (bytes/1024).toFixed(1) + ' KB';
    return (bytes/1024/1024).toFixed(2) + ' MB';
}

// ===== Initial state =====
generatePassword();
