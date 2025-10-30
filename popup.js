/**
 * popup.js
 */
document.addEventListener("DOMContentLoaded", () => {
    const nendoInput = document.getElementById("nendoInput");
    const gakkiSelect = document.getElementById("gakkiSelect");
    const saveAndCloseButton = document.getElementById("saveAndCloseButton");

    // 保存された年度と学期を読み込んでフォームに設定
    chrome.storage.local.get(["selectedNendo", "selectedGakki"], (data) => {
        if (data.selectedNendo) {
            nendoInput.value = data.selectedNendo;
        }
        if (data.selectedGakki) {
            gakkiSelect.value = data.selectedGakki;
        } else {
            // デフォルトで「前学期」を選択状態にしておく（ストレージにない場合）
            gakkiSelect.value = "前学期";
        }
    });

    // 「設定を保存して閉じる」ボタンの処理
    saveAndCloseButton.addEventListener("click", () => {
        const year = nendoInput.value.trim();
        const semester = gakkiSelect.value;
        let isValidYear = /^\d{4}$/.test(year);

        if (!year) { 
            alert("年度を入力してください。");
            return;
        }
        if (!isValidYear) {
            alert("年度は4桁の数字で入力してください。");
            return;
        }

        // 年度と学期をストレージに保存
        chrome.storage.local.set({ selectedNendo: year, selectedGakki: semester }, () => {
            console.log("設定を保存しました: 年度=", year, ", 学期=", semester);
            // 現在アクティブなタブを取得してリロード
            chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
                if (tabs[0] && tabs[0].id) {
                    chrome.tabs.reload(tabs[0].id, () => {
                        // リロード後にポップアップを閉じる（エラーがあっても閉じる）
                        window.close();
                    });
                } else {
                    console.error("アクティブなタブが見つかりませんでした。");
                    window.close();
                }
            });
        });
    });
});