/**
 * content.js
 */
// console.log("✅ content.js が読み込まれました");

const COURSE_CONFIGS = {
  undergraduate: {
    label: "学部",
    containerSelector: "#tabGakubu",
    tabHref: "#tabGakubu",
  },
  masters: {
    label: "修士",
    containerSelector: "#tabShushi",
    tabHref: "#tabShushi",
  },
};

/**
 * 保存値から対象課程の設定を取得する。
 * @param {string} course - 対象課程の識別子
 * @returns {{label: string, containerSelector: string, tabHref: string}}
 */
function getCourseConfig(course) {
  return COURSE_CONFIGS[course] || COURSE_CONFIGS.undergraduate;
}

/**
 * 対象課程のカリキュラム表を取得する。
 * 固定 ID ではなく、学期ヘッダーを持つ表を課程コンテナ内から探す。
 * @param {string} course - 対象課程の識別子
 * @returns {HTMLTableElement|null}
 */
function getCurriculumTable(course) {
  const courseContainer = document.querySelector(getCourseConfig(course).containerSelector);
  if (!courseContainer) return null;

  return Array.from(courseContainer.querySelectorAll("table")).find((table) => {
    const semesterHeaderRow = table.tHead?.rows[2];
    return semesterHeaderRow && Array.from(semesterHeaderRow.cells).some((cell) => cell.classList.contains("gakkiIcon"));
  }) || null;
}

/**
 * 指定した課程タブを選択する。
 * @param {string} course - 対象課程の識別子
 */
function activateCourseTab(course) {
  const { tabHref } = getCourseConfig(course);
  const tabLink = document.querySelector(`a[href="${tabHref}"]`);
  if (tabLink) tabLink.click();
}

/**
 * 指定年度・学期の履修科目一覧を表示するUIを作成する
 * @param {Array} subjects - 科目情報の配列
 * @param {string} year - 表示する年度
 * @param {string} semester - 表示する学期
 * @param {string|null} [message] - UIに表示するメッセージ
 */
function createUI(subjects, year, semester, message = null) {
  const existing = document.getElementById("subject-ui-container");
  if (existing) existing.remove();

  const container = document.createElement("div");
  container.id = "subject-ui-container";
  container.style.position = "fixed";
  container.style.bottom = "20px";
  container.style.left = "20px";
  container.style.zIndex = "9999";
  container.style.background = "#e8f5e9";
  container.style.border = "2px solid #388e3c";
  container.style.borderRadius = "8px";
  container.style.padding = "15px";
  container.style.boxShadow = "0 4px 10px rgba(0,0,0,0.2)";
  container.style.maxHeight = "70vh";
  container.style.overflowY = "auto";
  container.style.fontSize = "14px";
  container.style.width = "300px";

  const title = document.createElement("h3");
  title.textContent = `${year}年 ${semester}`;
  title.style.margin = "0 0 10px 0";
  title.style.fontSize = "16px";
  title.style.color = "#388e3c";
  title.style.cursor = 'move';
  container.appendChild(title);

  const messageDiv = document.createElement('div');
  messageDiv.id = "ui-message-area";
  messageDiv.style.color = "#d32f2f";
  messageDiv.style.marginBottom = "8px";
  messageDiv.style.fontSize = "13px";
  if (message) {
    messageDiv.textContent = message;
  }
  container.appendChild(messageDiv);

  const list = document.createElement("ul");
  list.style.listStyle = "none";
  list.style.padding = "0";
  list.style.margin = "0";

  if (subjects && subjects.length > 0) {
    const uniqueSubjectsMap = new Map();
    subjects.forEach(subject => {
      const key = `${subject.course}:${subject.text}`;
      if (!uniqueSubjectsMap.has(key)) {
        uniqueSubjectsMap.set(key, subject);
      }
    });
    const showCourseLabels = Array.from(uniqueSubjectsMap.values()).some((subject) => subject.course === "masters");

    uniqueSubjectsMap.forEach((subject) => {
      const item = document.createElement("li");
      item.style.marginBottom = "3px";

      const link = document.createElement("a");
      link.href = "#";
      link.textContent = showCourseLabels ? `[${getCourseConfig(subject.course).label}] ${subject.text}` : subject.text;
      link.style.color = "#000000";
      link.style.textDecoration = "underline";
      link.style.fontWeight = "bold";
      link.style.cursor = "pointer";
      link.style.display = "block";
      link.style.padding = "4px";
      link.style.borderRadius = "4px";
      link.style.transition = "background-color 0.2s";
      link.tabIndex = 0;

      link.onmouseover = () => { link.style.backgroundColor = "#c8e6c9"; };
      link.onmouseout = () => { link.style.backgroundColor = "transparent"; };

      link.onclick = (e) => {
        e.preventDefault();
        if (subject.element && typeof subject.element.click === 'function') {
          activateCourseTab(subject.course);
          subject.element.click();
        } else {
          // デバッグ用の詳細ログ（通常はコメントアウト）
          // console.log("クリック対象の要素が見つからないか、クリックできません:", subject);
        }
      };
      item.appendChild(link);
      list.appendChild(item);
    });
  } else if (!message) {
    messageDiv.textContent = "表示する科目がありません。";
    messageDiv.style.color = "#388e3c";
  }

  container.appendChild(list);

  container.tabIndex = -1;
  container.style.outline = "none";
  if (document.body.firstChild) {
    document.body.insertBefore(container, document.body.firstChild);
  } else {
    document.body.appendChild(container);
  }

  let isDragging = false;
  let offsetX = 0, offsetY = 0;
  title.addEventListener('mousedown', (e) => {
    if (e.target === title) {
      isDragging = true;
      offsetX = e.clientX - container.offsetLeft;
      offsetY = e.clientY - container.offsetTop;
      document.body.style.userSelect = 'none';
    }
  });
  document.addEventListener('mousemove', (e) => {
    if (isDragging) {
      container.style.left = `${e.clientX - offsetX}px`;
      container.style.top = `${e.clientY - offsetY}px`;
    }
  });
  document.addEventListener('mouseup', () => {
    if (isDragging) {
      isDragging = false;
      document.body.style.userSelect = '';
    }
  });
}

/**
 * 指定した課程・年度・学期の科目を抽出する。
 * @param {string} course - 対象課程の識別子
 * @param {string} year - 抽出対象の年度
 * @param {string} semester - 抽出対象の学期
 * @returns {Array<{element: HTMLTableCellElement, text: string, course: string}>}
 */
function extractSubjectsForTerm(course, year, semester) {
  const mainTable = getCurriculumTable(course);
  if (!mainTable?.tHead || mainTable.tHead.rows.length < 3) return [];

  const semesterHeaderRow = mainTable.tHead.rows[2];
  let targetStart = -1;
  let targetEnd = -1;
  let headerOffset = 0;

  for (const headerCell of semesterHeaderRow.cells) {
    const colSpan = headerCell.colSpan || 1;
    if (headerCell.classList.contains(`nn${year}`) && headerCell.classList.contains("gakkiIcon") && headerCell.textContent.trim() === semester) {
      targetStart = headerOffset;
      targetEnd = headerOffset + colSpan - 1;
      break;
    }
    headerOffset += colSpan;
  }

  if (targetStart === -1) return [];

  const subjects = [];
  const tBody = mainTable.tBodies[0];
  if (!tBody) return subjects;

  Array.from(tBody.rows).forEach((row) => {
    let rowOffset = 0;

    Array.from(row.cells).forEach((cell, cellIndex) => {
      if (cellIndex === 0 && cell.classList.contains("tdLine")) return;

      const colSpan = cell.colSpan || 1;
      const isVisible = !(cell.style.display === "none" || (cell.getAttribute("style") || "").includes("display: none"));
      const isCourseCell = cell.classList.contains("kmkLine") && cell.dataset.nendo === year;

      if (isVisible && !cell.classList.contains("tateGknn")) {
        const cellEnd = rowOffset + colSpan - 1;
        if (isCourseCell && Math.max(rowOffset, targetStart) <= Math.min(cellEnd, targetEnd)) {
          const title = cell.querySelector("span[title]")?.getAttribute("title");
          const name = title?.split("<br>")[0].trim();
          if (name) subjects.push({ element: cell, text: name, course });
        }
        rowOffset += colSpan;
      }
    });
  });

  return subjects;
}

/**
 * 学部・修士の選択された年度・学期の科目を、1つの一覧に統合する。
 * @param {string} year - 抽出対象の年度
 * @param {string} semester - 抽出対象の学期
 */
function extractSubjects(year, semester) {
  const subjects = Object.keys(COURSE_CONFIGS).flatMap((course) => extractSubjectsForTerm(course, year, semester));
  const uniqueSubjectCount = new Set(subjects.map((subject) => `${subject.course}:${subject.text}`)).size;
  const message = uniqueSubjectCount === 0 ? `${year}年度 ${semester}の科目が見つかりませんでした。` : null;
  console.log(`✨ ${year}年度 ${semester}の科目を${uniqueSubjectCount}件抽出しました`);
  createUI(subjects, year, semester, message);
}

/**
 * 現在日から初期表示用の年度・学期を取得する。
 * @returns {{year: string, semester: string}}
 */
function getDefaultTerm() {
  const today = new Date();
  const month = today.getMonth();
  const year = today.getFullYear() - (month < 3 ? 1 : 0);
  const semester = month >= 3 && month <= 8 ? "前学期" : "後学期";
  return { year: String(year), semester };
}

/**
 * ページ読み込み完了時の初期化処理
 */
window.addEventListener("load", () => {
  try {
    if (typeof window.isResponsible !== 'undefined') {
      window.isResponsible = false;
    }
    document.body.classList.remove("responsible");
    document.body.classList.add("notResponsible");
    window.dispatchEvent(new Event("resize"));
    // console.log("🖥️ PC版表示モードを試みました");
  } catch (e) {
    console.log("⚠️ PC版表示モードの適用に失敗:", e);
  }

  chrome.storage.local.get(["selectedNendo", "selectedGakki"], (data) => {
    const defaults = getDefaultTerm();
    const year = data.selectedNendo || defaults.year;
    const semester = data.selectedGakki || defaults.semester;

    chrome.storage.local.set({ selectedNendo: year, selectedGakki: semester });
    extractSubjects(year, semester);
  });
});
