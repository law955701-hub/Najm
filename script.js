const video = document.getElementById('videoPlayer');
const videoContainer = document.getElementById('videoContainer');
const playPauseBtn = document.getElementById('playPauseBtn');
const centerPlayBtn = document.getElementById('centerPlayBtn');
const muteBtn = document.getElementById('muteBtn');
const volumeSlider = document.getElementById('volumeSlider');
const fullscreenBtn = document.getElementById('fullscreenBtn');
const settingsBtn = document.getElementById('settingsBtn');
const settingsMenu = document.getElementById('settingsMenu');
const qualityOptions = document.getElementById('qualityOptions');

const streamUrl = "https://live.kooran53.cfd/goolato3_720/index.m3u8";
let hls = null;

function loadStream(url) {
    if (hls) {
        hls.destroy();
    }
    
    if (Hls.isSupported()) {
        hls = new Hls();
        hls.loadSource(url);
        hls.attachMedia(video);
        
        hls.on(Hls.Events.MANIFEST_PARSED, function(event, data) {
            setupQualityButtons(data.levels);
            video.play().catch(e => console.log("Auto-play prevented:", e));
        });
        
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = url;
        video.addEventListener('loadedmetadata', () => {
            video.play().catch(e => console.log("Auto-play prevented:", e));
        });
    }
}

function setupQualityButtons(levels) {
    qualityOptions.innerHTML = '';

    // زر التلقائي
    const autoBtn = document.createElement('button');
    autoBtn.className = 'quality-btn active';
    autoBtn.textContent = 'تلقائي (Auto)';
    autoBtn.onclick = () => changeQuality(autoBtn, -1);
    qualityOptions.appendChild(autoBtn);

    // استخراج الجودات من السيرفر وترتيبها
    levels.slice().reverse().forEach((level) => {
        const btn = document.createElement('button');
        btn.className = 'quality-btn';
        btn.textContent = `${level.height}p`;
        btn.onclick = () => changeQuality(btn, level.id);
        qualityOptions.appendChild(btn);
    });
}

function changeQuality(clickedBtn, levelId) {
    document.querySelectorAll('.quality-btn').forEach(b => b.classList.remove('active'));
    clickedBtn.classList.add('active');
    
    if (hls) {
        hls.currentLevel = levelId;
    }
    
    settingsMenu.classList.remove('active');
}

// تشغيل البث
loadStream(streamUrl);

// تشغيل وإيقاف
function togglePlayPause() {
    if (video.paused) {
        video.play();
    } else {
        video.pause();
    }
}

video.addEventListener('play', () => {
    videoContainer.classList.remove('paused');
    playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
});

video.addEventListener('pause', () => {
    videoContainer.classList.add('paused');
    playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
});

playPauseBtn.addEventListener('click', togglePlayPause);
centerPlayBtn.addEventListener('click', togglePlayPause);

// الصوت
muteBtn.addEventListener('click', () => {
    video.muted = !video.muted;
    muteBtn.innerHTML = video.muted ? '<i class="fas fa-volume-mute"></i>' : '<i class="fas fa-volume-high"></i>';
});

volumeSlider.addEventListener('input', (e) => {
    video.volume = e.target.value;
    video.muted = e.target.value == 0;
    muteBtn.innerHTML = video.muted ? '<i class="fas fa-volume-mute"></i>' : (video.volume > 0.5 ? '<i class="fas fa-volume-high"></i>' : '<i class="fas fa-volume-low"></i>');
});

// الشاشة الكاملة
fullscreenBtn.addEventListener('click', () => {
    if (!document.fullscreenElement) {
        videoContainer.requestFullscreen().catch(err => alert(`Error attempting to enable full-screen mode: ${err.message}`));
        fullscreenBtn.innerHTML = '<i class="fas fa-compress"></i>';
    } else {
        document.exitFullscreen();
        fullscreenBtn.innerHTML = '<i class="fas fa-expand"></i>';
    }
});

// قائمة الإعدادات
settingsBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    settingsMenu.classList.toggle('active');
});

document.addEventListener('click', (e) => {
    if (!settingsBtn.contains(e.target) && !settingsMenu.contains(e.target)) {
        settingsMenu.classList.remove('active');
    }
});

// إظهار/إخفاء الأدوات باللمس للهواتف
let hideControlsTimer;
videoContainer.addEventListener('touchstart', () => {
    videoContainer.classList.add('show-controls');
    clearTimeout(hideControlsTimer);
    hideControlsTimer = setTimeout(() => {
        if (!video.paused) {
            videoContainer.classList.remove('show-controls');
        }
    }, 3000);
});