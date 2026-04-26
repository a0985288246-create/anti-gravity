document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const authOverlay = document.getElementById('auth-overlay');
    const passwordInput = document.getElementById('password-input');
    const loginBtn = document.getElementById('login-btn');
    const authError = document.getElementById('auth-error');
    const appContainer = document.getElementById('app-container');
    
    const urlInput = document.getElementById('url-input');
    const parseBtn = document.getElementById('parse-btn');
    const btnText = parseBtn.querySelector('.btn-text');
    const spinner = parseBtn.querySelector('.spinner');
    const parseError = document.getElementById('parse-error');
    
    const resultsSection = document.getElementById('results-section');
    const videoTitle = document.getElementById('video-title');
    const coverImg = document.getElementById('cover-img');
    const videoPlayer = document.getElementById('video-player');
    const downloadCoverBtn = document.getElementById('download-cover-btn');
    const downloadVideoBtn = document.getElementById('download-video-btn');
    const toast = document.getElementById('toast');

    // State
    let currentMediaData = null;

    // --- Authentication ---
    const checkAuth = () => {
        const isAuth = sessionStorage.getItem('isAuth');
        if (isAuth === 'true') {
            authOverlay.classList.remove('active');
            appContainer.classList.remove('hidden');
        }
    };

    const handleLogin = () => {
        const pwd = passwordInput.value.trim();
        if (pwd === '123456') {
            sessionStorage.setItem('isAuth', 'true');
            authError.textContent = '';
            authOverlay.classList.remove('active');
            appContainer.classList.remove('hidden');
        } else {
            authError.textContent = '密码错误，请重新输入';
            passwordInput.value = '';
            passwordInput.focus();
        }
    };

    loginBtn.addEventListener('click', handleLogin);
    passwordInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleLogin();
    });

    // --- Toast Notification ---
    let toastTimeout;
    const showToast = (message) => {
        toast.textContent = message;
        toast.classList.add('show');
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    };

    // --- URL Parsing Logic ---
    const extractUrl = (text) => {
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        const matches = text.match(urlRegex);
        return matches ? matches[0] : null;
    };

    const setLoading = (isLoading) => {
        if (isLoading) {
            parseBtn.disabled = true;
            btnText.classList.add('hidden');
            spinner.classList.remove('hidden');
            parseError.textContent = '';
        } else {
            parseBtn.disabled = false;
            btnText.classList.remove('hidden');
            spinner.classList.add('hidden');
        }
    };

    const handleParse = async () => {
        const rawText = urlInput.value.trim();
        if (!rawText) {
            parseError.textContent = '请输入视频链接';
            return;
        }

        const link = extractUrl(rawText) || rawText;
        
        setLoading(true);
        resultsSection.classList.add('hidden');

        try {
            const apiUrl = `https://api.guijianpan.com/waterRemoveDetail/xxmQsyByAk?ak=72f2d1c1b5344e469fe42aa873c7d1c5&link=${encodeURIComponent(link)}`;
            const response = await fetch(apiUrl);
            const data = await response.json();

            if (data.code === "10000" && data.content) {
                currentMediaData = data.content;
                renderResults();
                showToast('解析成功！');
            } else {
                parseError.textContent = data.msg || '解析失败，请检查链接是否有效';
            }
        } catch (error) {
            console.error('API Error:', error);
            parseError.textContent = '网络请求失败，请稍后重试';
        } finally {
            setLoading(false);
        }
    };

    const renderResults = () => {
        if (!currentMediaData) return;

        videoTitle.textContent = currentMediaData.title || '无标题';
        coverImg.src = currentMediaData.cover || '';
        videoPlayer.src = currentMediaData.url || '';
        
        resultsSection.classList.remove('hidden');
        
        // Scroll to results smoothly
        setTimeout(() => {
            resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
    };

    parseBtn.addEventListener('click', handleParse);
    urlInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleParse();
    });

    // --- Download Logic (Frontend Fetch with Fallback) ---
    const downloadMedia = async (url, filename, type) => {
        try {
            showToast(`正在准备下载${type}...`);
            // Attempt to fetch the file directly (may fail due to CORS)
            const response = await fetch(url);
            if (!response.ok) throw new Error('Network response was not ok');
            
            const blob = await response.blob();
            const objectUrl = URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = objectUrl;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            
            URL.revokeObjectURL(objectUrl);
            showToast(`${type}下载成功！`);
        } catch (error) {
            console.warn('Frontend download blocked by CORS, falling back to new tab opening', error);
            // Fallback: open in new tab for user to manually save
            showToast(`跨域限制，已为您在新标签页打开，请右键保存${type}`);
            window.open(url, '_blank', 'noopener,noreferrer');
        }
    };

    downloadCoverBtn.addEventListener('click', () => {
        if (!currentMediaData || !currentMediaData.cover) return;
        const ext = currentMediaData.cover.split('?')[0].split('.').pop() || 'jpg';
        // Handle webp specifically or let the browser figure it out
        downloadMedia(currentMediaData.cover, `cover_${Date.now()}.${ext}`, '封面');
    });

    downloadVideoBtn.addEventListener('click', () => {
        if (!currentMediaData || !currentMediaData.url) return;
        downloadMedia(currentMediaData.url, `video_${Date.now()}.mp4`, '视频');
    });

    // Check Auth on load
    checkAuth();
});
