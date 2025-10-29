(function () {
  // أيقونة زر النسخ
  const copySVG = `
    <svg xmlns="http://www.w3.org/2000/svg" title="Copy" width="30" height="30" viewBox="0 0 24 24">
      <path opacity="0.4" d="M17.0998 2H12.8998C9.44976 2 8.04977 3.37 8.00977 6.75H11.0998C15.2998 6.75 17.2498 8.7 17.2498 12.9V15.99C20.6298 15.95 21.9998 14.55 21.9998 11.1V6.9C21.9998 3.4 20.5998 2 17.0998 2Z" fill="#3894ff"/>
      <path d="M11.1 8H6.9C3.4 8 2 9.4 2 12.9V17.1C2 20.6 3.4 22 6.9 22H11.1C14.6 22 16 20.6 16 17.1V12.9C16 9.4 14.6 8 11.1 8ZM12.29 13.65L8.58 17.36C8.44 17.5 8.26 17.57 8.07 17.57C7.88 17.57 7.7 17.5 7.56 17.36L5.7 15.5C5.42 15.22 5.42 14.77 5.7 14.49C5.98 14.21 6.43 14.21 6.71 14.49L8.06 15.84L11.27 12.63C11.55 12.35 12 12.35 12.28 12.63C12.56 12.91 12.57 13.37 12.29 13.65Z" fill="#3894ff"/>
    </svg>
  `;

  const checkSVG = `
    <svg xmlns="http://www.w3.org/2000/svg" title="Copied!" width="30" height="30" viewBox="0 0 30 30">
      <path fill="#3B6EA5" d="M11.54 20.80L6.27 15.53c-0.41-0.41-0.41-1.05 0-1.46 0.41-0.41 1.05-0.41 1.46 0l3.81 3.81L24.03 5.12c0.41-0.41 1.05-0.41 1.46 0s0.41 1.05 0 1.46L13.00 20.80c-0.41 0.41-1.05 0.41-1.46 0z"/>
      <path fill="#68B0F3" d="M15.00 27.66c-6.97 0-12.66-5.68-12.66-12.66s5.68-12.66 12.66-12.66c2.34 0 4.57 0.64 6.50 1.88 0.47 0.29 0.59 0.94 0.29 1.41s-0.94 0.59-1.41 0.29c-1.58-1.00-3.46-1.52-5.38-1.52-5.86 0-10.55 4.69-10.55 10.55s4.69 10.55 10.55 10.55c1.93 0 3.81-0.53 5.38-1.52 0.47-0.29 1.11-0.18 1.41 0.29s0.18 1.11-0.29 1.41c-1.93 1.23-4.16 1.88-6.50 1.88z"/>
    </svg>
  `;

  // أيقونة إخفاء اللوحة
  const hideSVG = `
    <svg xmlns="http://www.w3.org/2000/svg" height="24" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 330 330" xml:space="preserve">
      <g>
        <path d="M35,270h45v45c0,8.284,6.716,15,15,15h200c8.284,0,15-6.716,15-15V75c0-8.284-6.716-15-15-15h-45V15c0-8.284-6.716-15-15-15H35c-8.284,0-15,6.716-15,15v240C20,263.284,26.716,270,35,270z M280,300H110V90h170V300z M50,30h170v30H95c-8.284,0-15,6.716-15,15v165H50V30z"/>
        <path d="M155,120c-8.284,0-15,6.716-15,15s6.716,15,15,15h80c8.284,0,15-6.716,15-15s-6.716-15-15-15H155z"/>
        <path d="M235,180h-80c-8.284,0-15,6.716-15,15s6.716,15,15,15h80c8.284,0,15-6.716,15-15S243.284,180,235,180z"/>
        <path d="M235,240h-80c-8.284,0-15,6.716-15,15c0,8.284,6.716,15,15,15h80c8.284,0,15-6.716,15-15C250,246.716,243.284,240,235,240z"/>
      </g>
    </svg>
  `;

  // أيقونة إظهار اللوحة
  const showSVG = `
    <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 24 24">
      <path d="M21.0006 12.0007C19.2536 15.5766 15.8779 18 12 18M12 18C8.12204 18 4.7463 15.5766 2.99977 12.0002M12 18L12 21M19.4218 14.4218L21.4999 16.5M16.2304 16.9687L17.5 19.5M4.57812 14.4218L2.5 16.5M7.76953 16.9687L6.5 19.5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;

  // متغير لتتبع الفيديو الحالي
  let currentVideoId = null;
  
  // دالة لاستخراج معرف الفيديو من URL
  function getVideoIdFromUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('v');
  }

  // دالة للتحقق مما إذا كان الفيديو قد تغير
  function hasVideoChanged() {
    const newVideoId = getVideoIdFromUrl();
    if (newVideoId !== currentVideoId) {
      currentVideoId = newVideoId;
      return true;
    }
    return false;
  }

  // دالة لإعادة تعيين الحالة عند تغيير الفيديو
  function resetStateForNewVideo() {
    // إزالة الأزرار الموجودة
    const existingToggleBtn = document.querySelector(".toggle-panel-btn");
    if (existingToggleBtn) existingToggleBtn.remove();
    
    const existingCopyBtn = document.querySelector(".copy-all-btn");
    if (existingCopyBtn) existingCopyBtn.remove();
    
    // إزالة السمة المضافة
    const container = document.querySelector("ytd-transcript-search-panel-renderer");
    if (container) container.removeAttribute("data-copy-all-added");
    
    // تحديث لوحة العنوان
    updateEngagementPanel();
    
    // إعادة تهيئة الأزرار
    setTimeout(() => {
      addCopyAllButton();
      addTogglePanelButton();
    }, 2000);
  }

  // دالة لتحديث لوحة ytd-engagement-panel-title-header-renderer
  function updateEngagementPanel() {
    const panelHeader = document.querySelector("ytd-engagement-panel-title-header-renderer");
    if (panelHeader) {
      // إجبار تحديث اللوحة عن طريق إعادة رسمها
      panelHeader.style.display = "none";
      panelHeader.offsetHeight; // Trigger reflow
      panelHeader.style.display = "";
      
      // إذا كان هناك محتوى داخل اللوحة، قم بتحديثه أيضاً
      const panelContent = panelHeader.nextElementSibling;
      if (panelContent) {
        panelContent.style.display = "none";
        panelContent.offsetHeight; // Trigger reflow
        panelContent.style.display = "";
      }
    }
  }

  /* ---------- مساعدات التحكم في اللوحة ---------- */
  function hidePanel(panel) {
    panel.style.cssText = `
      display: none !important;
      visibility: hidden !important;
      opacity: 0 !important;
      pointer-events: none !important;
    `;
    panel.setAttribute("hidden", "");
    panel.setAttribute("visibility", "ENGAGEMENT_PANEL_VISIBILITY_HIDDEN");
  }

  function showPanel(panel) {
    panel.style.cssText = "";
    panel.removeAttribute("hidden");
    panel.removeAttribute("visibility");
  }

  /* ---------- تحديد لوحة "In this video" بدقة عالية ---------- */
  function findVideoPanel() {
    const panels = document.querySelectorAll("ytd-engagement-panel-section-list-renderer");
    for (const panel of panels) {
      const identifier = panel.getAttribute("panel-identifier") || "";
      const hasTranscript = !!panel.querySelector("ytd-transcript-segment-list-renderer");
      const title = panel.querySelector("#title")?.innerText || "";

      if (
        identifier.includes("transcript") ||
        hasTranscript ||
        /transcript|in this video|النص|في هذا الفيديو/i.test(title)
      ) {
        return panel;
      }
    }
    return null;
  }

  /* ---------- فتح الوصف أو النص إذا كان مخفيًا ---------- */
  function openVideoPanel() {
    // زر "Show more" في الوصف
    const showMoreBtn = document.querySelector('#description-inline-expander button[aria-label*="Show more"], #description-inline-expander button[aria-label*="عرض المزيد"]');
    if (showMoreBtn) { showMoreBtn.click(); return true; }

    // زر النص داخل الوصف
    const transcriptBtn = document
      .querySelector("ytd-structured-description-content-renderer")
      ?.querySelector("ytd-video-description-transcript-section-renderer button");
    if (transcriptBtn) { transcriptBtn.click(); return true; }

    return false;
  }

  /* ---------- زر نسخ النص ---------- */
  function addCopyAllButton() {
    const container = document.querySelector(
      "ytd-transcript-search-panel-renderer"
    );
    if (!container || container.getAttribute("data-copy-all-added")) return;

    const btn = document.createElement("button");
    btn.className = "copy-all-btn";
    btn.title = "نسخ ترجمة الفيديو";
    btn.innerHTML = copySVG;
    btn.style.cssText = `
      position: absolute;
      top: 8px;
      right: 8px;
      z-index: 10;
      border: none;
      cursor: pointer;
    `;

    btn.addEventListener("click", () => {
      const texts = Array.from(
        container.querySelectorAll(
          ".segment-text.ytd-transcript-segment-renderer, .ytd-transcript-segment-renderer span"
        )
      )
        .map((t) => t.innerText.trim())
        .filter((t) => t)
        .join("\n");

      if (!texts) return;

      navigator.clipboard.writeText(texts).then(() => {
        btn.innerHTML = checkSVG;
        setTimeout(() => (btn.innerHTML = copySVG), 2000);
      });

      // حفظ في التخزين المحلي
      const now = new Date();
      chrome.storage.local.get({ transcripts: [] }, (data) => {
        const transcripts = data.transcripts;
        transcripts.push({
          text: texts,
          date: `${now.toLocaleDateString()} ${now.toLocaleTimeString()}`,
          id: transcripts.length + 1,
        });
        chrome.storage.local.set({ transcripts });
      });
    });

    container.style.position = "relative";
    container.appendChild(btn);
    container.setAttribute("data-copy-all-added", "true");

    // إعادة رسم القائمة لتجنب الفراغ
    const list = document.querySelector("ytd-transcript-segment-list-renderer");
    if (list) {
      list.style.display = "none";
      list.offsetHeight;
      list.style.display = "";
    }
  }

  /* ---------- زر تبديل اللوحة (إظهار/إخفاء) ---------- */
  function addTogglePanelButton() {
    const topLevelButtons = document.querySelector("#top-level-buttons-computed");
    if (!topLevelButtons || topLevelButtons.querySelector(".toggle-panel-btn")) return;

    const btn = document.createElement("button");
    btn.className = "toggle-panel-btn";
    btn.title = "إظهار النص في الفيديو";
    btn.innerHTML = showSVG;
    btn.style.cssText = `
      all: unset;
      cursor: pointer;
      margin-right: 8px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      border-radius: 25px;
      background: #f2f2f2;
      transition: background 0.2s;
    `;
    btn.onmouseover = () => (btn.style.background = "rgba(190, 190, 190, 0.28)");
    btn.onmouseout = () => (btn.style.background = "transparent");

    topLevelButtons.insertBefore(btn, topLevelButtons.firstChild);

    let videoPanel = null;
    let isPanelVisible = false;

    function updateButtonState() {
      if (isPanelVisible) {
        btn.innerHTML = hideSVG;
        btn.title = "إخفاء النص في الفيديو";
      } else {
        btn.innerHTML = showSVG;
        btn.title = "إظهار النص في الفيديو";
      }
    }

    function togglePanel() {
      // البحث عن اللوحة في كل مرة للتأكد من وجودها
      videoPanel = findVideoPanel();
      
      // إذا لم تكن اللوحة موجودة، حاول فتحها ثم البحث عنها مرة أخرى
      if (!videoPanel) {
        openVideoPanel();
        setTimeout(() => {
          videoPanel = findVideoPanel();
          if (!videoPanel) {
            // إنشاء لوحة وهمية إذا لم توجد
            const panelsContainer = document.querySelector("#panels");
            if (panelsContainer) {
              videoPanel = document.createElement("ytd-engagement-panel-section-list-renderer");
              videoPanel.innerHTML = `
                <div id="title" class="style-scope ytd-engagement-panel-section-list-renderer">In this video</div>
                <div class="style-scope ytd-engagement-panel-section-list-renderer">No transcript available.</div>
              `;
              panelsContainer.appendChild(videoPanel);
            }
          }
          
          if (videoPanel) {
            isPanelVisible = true;
            showPanel(videoPanel);
            updateButtonState();
          }
        }, 300);
      } else {
        // إذا كانت اللوحة موجودة، قم بتبديل حالتها
        isPanelVisible = !isPanelVisible;
        if (isPanelVisible) {
          showPanel(videoPanel);
        } else {
          hidePanel(videoPanel);
        }
        updateButtonState();
      }
    }

    btn.addEventListener("click", togglePanel);

    // مراقب ظهور اللوحة لتحديث الحالة عند إغلاقها من خارج السكربت
    const panelObserver = new MutationObserver(() => {
      const currentPanel = findVideoPanel();
      if (currentPanel) {
        // تحقق مما إذا كانت اللوحة مرئية بالفعل
        const isVisible = currentPanel.style.display !== "none" && 
                         !currentPanel.hasAttribute("hidden") &&
                         currentPanel.getAttribute("visibility") !== "ENGAGEMENT_PANEL_VISIBILITY_HIDDEN";
        
        // تحديث الحالة إذا تغيرت حالة الرؤية
        if (isVisible !== isPanelVisible) {
          isPanelVisible = isVisible;
          updateButtonState();
        }
      } else if (isPanelVisible) {
        // إذا كانت اللوحة مرئية ولكنها لم تعد موجودة، قم بتحديث الحالة
        isPanelVisible = false;
        updateButtonState();
      }
    });
    
    panelObserver.observe(document.body, { childList: true, subtree: true });

    // إخفاء اللوحة افتراضيًا عند تحميل الصفحة
    setTimeout(() => {
      openVideoPanel();
      setTimeout(() => {
        videoPanel = findVideoPanel();
        if (!videoPanel) {
          const panelsContainer = document.querySelector("#panels");
          if (panelsContainer) {
            videoPanel = document.createElement("ytd-engagement-panel-section-list-renderer");
            videoPanel.innerHTML = `
              <div id="title" class="style-scope ytd-engagement-panel-section-list-renderer">In this video</div>
              <div class="style-scope ytd-engagement-panel-section-list-renderer">No transcript available.</div>
            `;
            panelsContainer.appendChild(videoPanel);
          }
        }
        if (videoPanel) {
          isPanelVisible = false;
          hidePanel(videoPanel);
          updateButtonState();
        }
      }, 600);
    }, 1000);
  }

  /* ---------- مراقب التغييرات في الـ DOM ---------- */
  const observer = new MutationObserver(() => {
    // تحقق مما إذا كان الفيديو قد تغير
    if (hasVideoChanged()) {
      resetStateForNewVideo();
    } else {
      addCopyAllButton();
      addTogglePanelButton();
    }
  });

  observer.observe(document.body, { childList: true, subtree: true });

  // مراقب تغييرات URL
  window.addEventListener('popstate', () => {
    if (hasVideoChanged()) {
      resetStateForNewVideo();
    }
  });

  // مراقب تغييرات history API
  const originalPushState = history.pushState;
  history.pushState = function() {
    originalPushState.apply(this, arguments);
    setTimeout(() => {
      if (hasVideoChanged()) {
        resetStateForNewVideo();
      }
    }, 1000);
  };

  // تهيئة معرف الفيديو الحالي
  currentVideoId = getVideoIdFromUrl();

  // تشغيل فوري
  addCopyAllButton();
  addTogglePanelButton();
})();