// دالة مساعدة: تحديث أرقام العناصر المعروضة فقط
function updateVisibleIds() {
  chrome.storage.local.get({ transcripts: [] }, (data) => {
    const items = document.querySelectorAll("#list .item");
    const reversed = [...data.transcripts].reverse();

    items.forEach((item, index) => {
      const idDiv = item.querySelector(".meta div:last-child");
      const nameDiv = item.querySelector(".copy-name");

      if (reversed[index]) {
        if (idDiv) {
          idDiv.textContent = reversed[index].id;
        }
        // تحديث الاسم فقط إذا لم يكن مخصصًا
        if (nameDiv && !reversed[index].customName) {
          nameDiv.textContent = `المحاضرة (${reversed[index].id})`;
        }
      }
    });
  });
}

// دالة الحفظ (مع دعم callback وإدارة المساحة و customName)
function saveTranscriptsSafely(transcripts, callback) {
  const renumbered = transcripts.map((t, index) => ({
    ...t,
    id: index + 1,
    customName: t.customName && t.customName.trim() ? t.customName : undefined
  }));

  chrome.storage.local.set({ transcripts: renumbered }, () => {
    if (chrome.runtime.lastError) {
      const msg = chrome.runtime.lastError.message || "";
      console.error("Storage Error:", msg);

      if (msg.includes("FILE_ERROR_NO_SPACE") || msg.includes("QUOTA_BYTES")) {
        console.warn("المساحة ممتلئة، سيتم حذف أقدم العناصر...");
        renumbered.splice(0, 5);
        const final = renumbered.map((t, index) => ({
          ...t,
          id: index + 1,
          customName: t.customName && t.customName.trim() ? t.customName : undefined
        }));

        chrome.storage.local.set({ transcripts: final }, () => {
          if (chrome.runtime.lastError) {
            alert("حدث خطأ: مساحة التخزين ممتلئة تمامًا.");
          } else {
            console.log("تم حذف أقدم العناصر.");
            updateVisibleIds();
            if (callback) callback();
          }
        });
      } else {
        alert("خطأ في الحفظ: " + msg);
      }
    } else {
      updateVisibleIds();
      if (callback) callback();
    }
  });
}

// قالب HTML للـ item
const itemTemplate = (t, i, isNew = false) => {
  const displayName = t.customName && t.customName.trim()
    ? t.customName
    : `المحاضرة (${t.id})`;

  return `
    <div class="item ${isNew ? "new-txt" : ""}">
      <!-- الرأس -->
      <div class="item-header">
        <button class="Wave-cloud" title="نسخ">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path opacity="0.4" d="M17.0998 2H12.8998C9.44976 2 8.04977 3.37 8.00977 6.75H11.0998C15.2998 6.75 17.2498 8.7 17.2498 12.9V15.99C20.6298 15.95 21.9998 14.55 21.9998 11.1V6.9C21.9998 3.4 20.5998 2 17.0998 2Z" fill="#3894ff"/>
            <path d="M11.1 8H6.9C3.4 8 2 9.120 2 12.9V17.1C2 20.6 3.4 22 6.9 22H11.1C14.6 22 16 20.6 16 17.1V12.9C16 9.4 14.6 8 11.1 8ZM12.29 13.65L8.58 17.36C8.44 17.5 8.26 17.57 8.07 17.57C7.88 17.57 7.7 17.5 7.56 17.36L5.7 15.5C5.42 15.22 5.42 14.77 5.7 14.49C5.98 14.21 6.43 14.21 6.71 14.49L8.06 15.84L11.27 12.63C11.55 12.35 12 12.35 12.28 12.63C12.56 12.91 12.57 13.37 12.29 13.65Z" fill="#3894ff"/>
          </svg>
        </button>
        <button class="Wave-cloud" title="حذف"><icon>close</icon></button>
        <div class="szxx">
          <div class="copy-name" contenteditable="false">${displayName}</div>
          <button class="Wave-cloud EY001" title="تنزيل كملف نصي">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3894ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
          </button>
        </div>
      </div>
      <!-- النص -->
      <div class="text Wave-cloud">${t.text.replace(/\n/g, "<hr>")}</div>
      <!-- الميتا -->
      <div class="meta">
        <div>${t.date}</div>
        <div>${t.id}</div>
      </div>
    </div>
  `;
};

// دالة الرسم الأولي والتحديث الكامل
function renderList() {
  const list = document.getElementById("list");
  list.innerHTML = "";

  chrome.storage.local.get({ transcripts: [] }, (data) => {
    if (!data.transcripts || data.transcripts.length === 0) {
      list.innerHTML = '<p class="sde2">لا توجد ترجمات منسوخة حتى الآن.</p>';
      return;
    }

    const reversed = [...data.transcripts].reverse();

    reversed.forEach((t, i) => {
      setTimeout(() => {
        const tempDiv = document.createElement("div");
        tempDiv.innerHTML = itemTemplate(t, i, i === 0);
        const div = tempDiv.firstElementChild;
        list.appendChild(div);

        // أنيميشن الظهور
        requestAnimationFrame(() => {
          div.style.opacity = "0";
          div.style.transform = "translateY(20px)";
          div.style.transition = "opacity 0.4s ease, transform 0.4s ease";
          requestAnimationFrame(() => {
            div.style.opacity = "1";
            div.style.transform = "translateY(0)";
          });
        });

        // أحداث الأزرار
        const copyBtn = div.querySelector(".item-header button:nth-child(1)");
        const deleteBtn = div.querySelector(".item-header button:nth-child(2)");
        const downloadBtn = div.querySelector(".item-header .szxx button");
        const copyNameDiv = div.querySelector(".copy-name");

        if (!copyBtn || !deleteBtn || !downloadBtn || !copyNameDiv) {
          console.error("Error: One or more elements not found in item", div);
          return;
        }

        // نسخ
        copyBtn.addEventListener("click", () => {
          navigator.clipboard.writeText(t.text);
        });

        // حذف
        deleteBtn.addEventListener("click", () => {
          const itemDiv = deleteBtn.closest(".item");
          const originalIndex = data.transcripts.length - 1 - i;

          data.transcripts.splice(originalIndex, 1);

          // أنيميشن الحذف
          itemDiv.style.transition = "opacity 0.3s ease, transform 0.3s ease";
          itemDiv.style.opacity = "0";
          itemDiv.style.transform = "translateY(-20px)";

          setTimeout(() => {
            itemDiv.remove();
            updateVisibleIds();
          }, 300);

          saveTranscriptsSafely(data.transcripts);
        });

        // تنزيل
        downloadBtn.addEventListener("click", () => {
          const blob = new Blob([t.text], { type: "text/plain;charset=utf-8" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          const fileName = t.customName && t.customName.trim()
            ? `${t.customName.replace(/[/\\?%*:|"<>]/g, '_')}`
            : `ترجمة_${t.id}`;
          a.download = `${fileName}_${t.date.replace(/[/:\s]/g, "_")}.txt`;
          a.href = url;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        });

        // === تعديل الاسم عند النقر مرتين ===
        let isEditing = false;
        let originalName = t.customName && t.customName.trim()
          ? t.customName
          : `المحاضرة (${t.id})`;

        copyNameDiv.addEventListener("dblclick", (e) => {
          if (isEditing) return;
          isEditing = true;
          e.target.contentEditable = "true";
          e.target.focus();
          e.target.classList.add("editing");

          // تحديد النص
          const range = document.createRange();
          range.selectNodeContents(e.target);
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
        });

        const saveName = () => {
          if (!isEditing) return;
          isEditing = false;

          let newName = copyNameDiv.textContent.trim();

          // إذا كان فارغًا → إعادة الاسم الأصلي
          if (!newName) {
            newName = originalName;
            copyNameDiv.textContent = newName;
          }

          copyNameDiv.contentEditable = "false";
          copyNameDiv.classList.remove("editing");

          // تحديث في المصفوفة
          const originalIndex = data.transcripts.length - 1 - i;
          if (newName === `المحاضرة (${data.transcripts[originalIndex]?.id || t.id})`) {
            delete data.transcripts[originalIndex].customName;
          } else {
            data.transcripts[originalIndex].customName = newName;
          }

          // حفظ
          saveTranscriptsSafely(data.transcripts);
        };

        copyNameDiv.addEventListener("blur", saveName);
        copyNameDiv.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            copyNameDiv.blur();
          }
          if (e.key === "Escape") {
            copyNameDiv.textContent = originalName;
            copyNameDiv.blur();
          }
        });

      }, i * 100);
    });
  });
}

// تحميل القائمة عند بدء التشغيل
document.addEventListener("DOMContentLoaded", renderList);

// === CSS مضمن للتحرير (أضفه في <style> في HTML إذا أردت) ===
const style = document.createElement("style");
style.textContent = `
  .copy-name {
    cursor: pointer;
    border-radius: 4px;
    transition: background 0.2s;
    outline: 1px solid #0000;
  }
  .copy-name:hover {
    background: rgba(56, 148, 255, 0.1);
  }
  .copy-name.editing {
    cursor: text;
    background: #fff;
    outline-color: #3894ff;
    box-shadow: 0 0 0 3px rgba(56, 148, 255, 0.2);
  }
`;
document.head.appendChild(style);












 // قائمة الصور
  const images = [
    "image/download.webp",
    "image/download2.webp"
  ];

  const div = document.getElementById("changing-background");
  let index = 0;

  // دالة لتغيير الصورة
  function changeBackground() {
    div.style.backgroundImage = `url(${images[index]})`;
    index = (index + 1) % images.length; // التبديل بين الصور
  }

  // استدعاء أولي
  changeBackground();

  // التبديل كل ثانيتين
setInterval(changeBackground, 3000);
  





window.addEventListener("scroll", function() {
  if (window.scrollY > 0) {
    document.body.classList.add("scroll-body");
  } else {
    document.body.classList.remove("scroll-body");
  }
});