// ==========================================================
// クリップボードへのコピー（共通関数）
//
// navigator.clipboard.writeText() は「セキュアな文脈」
// （HTTPS、または localhost）でしか使えない。
// IPアドレス＋HTTPでのアクセス（例: http://192.168.x.x:5000）など
// 非セキュアな文脈では navigator.clipboard 自体が存在しないため、
// 古い document.execCommand("copy") にフォールバックする。
// ==========================================================
function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(text);
    }

    return new Promise((resolve, reject) => {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        // 画面には表示せず、スクロール位置もずらさない
        textarea.style.position = "fixed";
        textarea.style.top = "0";
        textarea.style.left = "0";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();

        try {
            const ok = document.execCommand("copy");
            document.body.removeChild(textarea);
            if (ok) {
                resolve();
            } else {
                reject(new Error("execCommand('copy') に失敗しました"));
            }
        } catch (err) {
            document.body.removeChild(textarea);
            reject(err);
        }
    });
}

// ==========================================================
// ボタン自体の表示を切り替える（alert の代わりに使う）
// ==========================================================

// 一時的に「✓ コピー済み」のように表示し、ms ミリ秒後に元へ戻す。
// 連続で押された場合は、戻るまでの時間を数え直す。
function showButtonDone(btn, doneText, ms) {
    if (btn._doneTimer) {
        clearTimeout(btn._doneTimer);
    } else {
        btn._originalText = btn.textContent;   // 最初の1回だけ元の文字を覚える
    }

    btn.textContent = doneText;
    btn.classList.add("btn-done");

    btn._doneTimer = setTimeout(() => {
        btn.textContent = btn._originalText;
        btn.classList.remove("btn-done");
        btn._doneTimer = null;
    }, ms);
}

// ローカルお気に入りボタンを「✓ 追加済み」にして押せなくする（元に戻さない）
// 色は変えず（アンバーのまま）、文字だけで状態を示す
function markLocalFavoriteAdded(btn) {
    btn.textContent = "✓ 追加済み";
    btn.disabled = true;
}

// ページ表示時・検索結果の再描画時に、すでにお気に入りのものを「追加済み」にする
function syncLocalFavoriteButtons() {
    let fav = [];
    try {
        fav = JSON.parse(localStorage.getItem("local_fav") || "[]");
    } catch (e) {
        return;
    }
    const names = new Set(fav.map(item => item.name));

    document.querySelectorAll(".local-fav-btn").forEach(btn => {
        if (names.has(btn.dataset.name)) {
            markLocalFavoriteAdded(btn);
        }
    });
}