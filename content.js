/**
 * content.js
 */
// console.log("✅ content.js が読み込まれました");

/**
 * 科目一覧を表示するUIを作成する
 * @param {Array} subjects - 科目情報の配列
 * @param {string} year - 表示する年度
 * @param {string} semester - 表示する学期
 * @param {string|null} [message] - UIに表示するメッセージ
 */
function createUI(subjects, year = "2025", semester = "前学期", message = null) {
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
  container.style.width = "250px";

  const title = document.createElement("h3");
  title.textContent = `📘 ${year}年度 ${semester}科目`;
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
      if (!uniqueSubjectsMap.has(subject.text)) {
        uniqueSubjectsMap.set(subject.text, subject);
      }
    });

    uniqueSubjectsMap.forEach((subject, text) => {
      const item = document.createElement("li");
      item.style.marginBottom = "3px";

      const link = document.createElement("a");
      link.href = "#";
      link.textContent = text;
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
 * 指定年度・学期の科目を抽出する
 * @param {string} year - 抽出対象の年度
 * @param {string} semester - 抽出対象の学期
 */
function extractSubjects(year = "2025", semester = "前学期") {
  // console.log(`科目抽出開始: ${year}年度 ${semester}`);

  let subjectsToDisplay = [];
  let uiMessage = null;

  const mainTable = document.querySelector("#tab10 > table");
  if (!mainTable || !mainTable.tHead || mainTable.tHead.rows.length < 3) {
    console.log("⚠️ カリキュラム表または必要なヘッダーが見つかりません。");
    uiMessage = "科目のテーブル構造が見つかりません。";
    createUI(subjectsToDisplay, year, semester, uiMessage);
    return;
  }

  const semesterHeaderRow = mainTable.tHead.rows[2];
  if (!semesterHeaderRow) {
    console.log("⚠️ 学期ヘッダー行が見つかりません。");
    uiMessage = "学期情報のテーブル構造が見つかりません。";
    createUI(subjectsToDisplay, year, semester, uiMessage);
    return;
  }

  let targetSemesterCellIndexStart = -1;
  let targetSemesterCellIndexEnd = -1;
  let currentCellIndexOffsetInHead = 0;

  // 学期ヘッダー行の各セルを走査して、対象の年度と学期に該当するセルの開始・終了のインデックスを特定する
  for (const thCell of semesterHeaderRow.cells) {
    const cellColSpan = thCell.colSpan || 1;
    // 各セルに設定されたクラスとテキストが対象年度・学期と一致する場合、対象セルの開始位置と終了位置を確定する
    if (thCell.classList.contains(`nn${year}`) && thCell.classList.contains('gakkiIcon') && thCell.textContent.trim() === semester) {
      targetSemesterCellIndexStart = currentCellIndexOffsetInHead;
      targetSemesterCellIndexEnd = currentCellIndexOffsetInHead + cellColSpan - 1;
      break; // 対象セルが見つかったため、これ以降の探索は不要
    }
    // 現在のセルの colspan 分、次のセルの開始位置を更新する
    currentCellIndexOffsetInHead += cellColSpan;
  }

  // 対象の学期セルが見つからなかった場合
  if (targetSemesterCellIndexStart === -1) {
    console.log(`⚠️ ${year}年度 ${semester} のヘッダー情報が見つかりませんでした。`);
    uiMessage = `${year}年度 ${semester} の科目情報が見つかりません。`;
    createUI(subjectsToDisplay, year, semester, uiMessage);
    return; // 対象情報がないので処理終了
  }
  // 対象セルの位置が特定できたので、ログに詳細を出力する
  // 詳細なインデックス情報はデバッグ時のみ有用
  // console.log(`🔍 ${year}年度 ${semester} は年度内サブスロット範囲 ${targetSemesterCellIndexStart} - ${targetSemesterCellIndexEnd} に対応します。(thead基準)`);

  const tBody = mainTable.tBodies[0];
  if (tBody) {
    // テーブル本体の各行を走査し、各行内のセルの位置情報を元に対象の科目セルを抽出する
    Array.from(tBody.rows).forEach((row, rowIndex) => {
      let accumulatedSlotInRow = 0; // 各行でセルの開始位置を保持する変数

      Array.from(row.cells).forEach((cell, cellIndexInRow) => {
        // 最初のセルが装飾用（tdLine）の場合、処理をスキップする
        if (cellIndexInRow === 0 && cell.classList.contains("tdLine")) {
          return;
        }

        const cellColSpan = cell.colSpan || 1;
        const currentCellSlotStart = accumulatedSlotInRow;

        // セルが非表示状態でなく、かつ特別な列ヘッダーでないことを確認する
        const isVisibleCell = !(cell.style.display === 'none' || (cell.getAttribute('style') || '').includes('display: none'));
        const isNotSpecialColumnHeader = !cell.classList.contains("tateGknn");

        if (isVisibleCell && isNotSpecialColumnHeader) {
          // 対象は年度に対応する科目セルかどうかを判定する
          if (cell.classList.contains("kmkLine") && cell.dataset.nendo === year) {
            const subjectSlotStartInRow = currentCellSlotStart;
            const subjectSlotEndInRow = currentCellSlotStart + cellColSpan - 1;

            // 科目名を取得するため、セル内にあるtitle属性付きのspan要素を選択
            const subjectSpanForLog = cell.querySelector("span[title]");
            // 科目名が取得できなかった場合の代替として、セル内テキスト一部を利用する
            const nameForLog = subjectSpanForLog ? subjectSpanForLog.getAttribute('title').split('<br>')[0].trim() : `(不明な科目セル ${cell.textContent.trim()})`;

            // 対象セルが指定学期の範囲内に重なっているか確認するため、開始・終了位置を比較する
            // 詳細な行単位ログ（大量出力になるため通常はコメントアウト）
            // console.log(`  [行 ${rowIndex} / 元セルIdx ${cellIndexInRow}] 科目: ${nameForLog} (年:${year}), colspan: ${cellColSpan}, accSlotAtStart: ${currentCellSlotStart} -> occupies: ${subjectSlotStartInRow}-${subjectSlotEndInRow}, TargetSemRange: ${targetSemesterCellIndexStart}-${targetSemesterCellIndexEnd}`);

            if (Math.max(subjectSlotStartInRow, targetSemesterCellIndexStart) <= Math.min(subjectSlotEndInRow, targetSemesterCellIndexEnd)) {
              if (subjectSpanForLog) {
                subjectsToDisplay.push({ element: cell, text: nameForLog, year: year, semester: semester });
                // 対象の科目セルを subjectsToDisplay 配列へ追加し、後で UI に反映する
              }
            }
          }
          // 次のセルの開始位置を、現在のセルの colspan 分だけ更新する
          accumulatedSlotInRow += cellColSpan;
        } else {
          // 非表示セルまたは特別なヘッダーセルの場合は、開始位置の更新を行わず、ログに出力する
          const nameForSkipLog = cell.textContent.trim().substring(0, 20);
          // デバッグ用のスキップログ（通常はコメントアウト）
          // console.log(`  [行 ${rowIndex} / 元セルIdx ${cellIndexInRow}] スキップ(非表示等): Text='${nameForSkipLog}', class='${cell.className}', styleDisplay='${cell.style.display}', colspan: ${cellColSpan}. accumulatedSlotInRow は変更なし.`);
        }
      });
    });
  }

  if (subjectsToDisplay.length > 0) {
    // UIでの表示順をテーブルの出現順にするため、ソートは行わない
    console.log(`✨ ${year}年度 ${semester}の科目を${subjectsToDisplay.length}件抽出しました`);
  } else {
    uiMessage = `${year}年度 ${semester}の科目が見つかりませんでした。`;
    console.log(`⚠️ ${year}年度 ${semester}の科目が見つかりませんでした`);
  }
  createUI(subjectsToDisplay, year, semester, uiMessage);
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
    const year = data.selectedNendo || "2025";
    const semester = data.selectedGakki || "前学期";

    // console.log(`ストレージから読み込み: 年度=${year}, 学期=${semester}`);
    chrome.storage.local.set({ selectedNendo: year, selectedGakki: semester });

    extractSubjects(year, semester);
  });
});