/**
 * popup.js
 */
document.addEventListener("DOMContentLoaded", () => {
    const nendoInput = document.getElementById("nendoInput");
    const gakkiSelect = document.getElementById("gakkiSelect");
    const saveAndCloseButton = document.getElementById("saveAndCloseButton");

    const getDefaultTerm = () => {
        const today = new Date();
        const month = today.getMonth();
        return {
            year: String(today.getFullYear() - (month < 3 ? 1 : 0)),
            semester: month >= 3 && month <= 8 ? "前学期" : "後学期"
        };
    };

    chrome.storage.local.get(["selectedNendo", "selectedGakki"], (data) => {
        const defaults = getDefaultTerm();
        nendoInput.value = data.selectedNendo || defaults.year;
        gakkiSelect.value = data.selectedGakki || defaults.semester;
    });

    saveAndCloseButton.addEventListener("click", () => {
        const year = nendoInput.value.trim();
        const semester = gakkiSelect.value;

        if (!year) {
            alert("年度を入力してください。");
            return;
        }
        if (!/^\d{4}$/.test(year)) {
            alert("年度は4桁の数字で入力してください。");
            return;
        }

        chrome.storage.local.set({ selectedNendo: year, selectedGakki: semester }, () => {
            chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
                if (tabs[0]?.id) {
                    chrome.tabs.reload(tabs[0].id, () => window.close());
                } else {
                    window.close();
                }
            });
        });
    });
});
