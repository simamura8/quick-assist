"use strict";

const codeFormat = /^[A-Z0-9]{6}$/;

async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    return false;
  }
}

function selectText(field) {
  field.focus();
  field.select();
}

const teacherForm = document.getElementById("teacher-form");
if (teacherForm) {
  const codeField = document.getElementById("teacher-code");
  const codeError = document.getElementById("code-error");
  const makeLink = document.getElementById("make-link");
  const result = document.getElementById("link-result");
  const linkField = document.getElementById("student-link");
  const status = document.getElementById("teacher-status");
  let latestRequest = 0;

  makeLink.disabled = false;
  linkField.addEventListener("click", () => selectText(linkField));

  codeField.addEventListener("input", () => {
    latestRequest += 1;
    codeField.removeAttribute("aria-invalid");
    codeError.textContent = "";
    result.hidden = true;
    linkField.value = "";
    status.textContent = "";
  });

  teacherForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const request = ++latestRequest;
    const code = codeField.value.trim().replace(/[Ａ-Ｚａ-ｚ０-９]/g, (character) =>
      String.fromCharCode(character.charCodeAt(0) - 0xfee0)
    ).replace(/[a-z]/g, (character) => character.toUpperCase());

    if (!codeFormat.test(code)) {
      codeField.setAttribute("aria-invalid", "true");
      codeError.textContent = "クイック アシストに表示された6文字の英数字を入力してください。";
      codeField.focus();
      return;
    }

    const studentUrl = new URL("./student.html", window.location.href);
    studentUrl.hash = `code=${code}`;
    linkField.value = studentUrl.href;
    result.hidden = false;
    status.textContent = "";

    const copied = await copyText(studentUrl.href);
    if (request !== latestRequest) return;

    if (copied) {
      status.textContent = "リンクをコピーしました。";
    } else {
      status.textContent = "リンクを選択しました。Ctrl ＋ C でコピーしてください。";
      selectText(linkField);
    }
  });
}

const joinPanel = document.getElementById("join-panel");
if (joinPanel) {
  const codeField = document.getElementById("student-code");
  const codeDisplay = document.getElementById("student-code-display");
  const codeCard = document.getElementById("code-card-copy");
  const copyHint = document.getElementById("code-copy-hint");
  const defaultCopyHint = copyHint?.textContent;
  const share = document.getElementById("share-screen");
  const shareGuide = document.getElementById("share-guide");
  const shareGuideStatus = document.getElementById("share-guide-status");
  const status = document.getElementById("student-status");
  const invalid = document.getElementById("invalid-link");
  let latestRequest = 0;
  let copyHintTimer;

  function showCode() {
    latestRequest += 1;
    clearTimeout(copyHintTimer);
    if (shareGuide?.open) shareGuide.close();
    const match = /^#code=([A-Za-z0-9]{6})$/.exec(window.location.hash);
    const code = match ? match[1].toUpperCase() : "";
    codeField.value = code;
    if (codeDisplay) {
      codeDisplay.textContent = code;
      codeField.hidden = true;
      copyHint.textContent = defaultCopyHint;
    }
    joinPanel.hidden = !code;
    invalid.hidden = Boolean(code);
    status.textContent = "";
  }

  async function copyCode(openingApp) {
    const request = ++latestRequest;
    const copied = await copyText(codeField.value);
    if (request !== latestRequest) return;

    clearTimeout(copyHintTimer);
    if (copyHint) {
      copyHint.textContent = copied ? "コピーしたよ！" : defaultCopyHint;
      if (copied) {
        copyHintTimer = setTimeout(() => { copyHint.textContent = defaultCopyHint; }, 3000);
      }
    }

    if (copied) {
      status.textContent = "";
      if (copyHint) codeField.hidden = true;
    } else if (openingApp) {
      status.textContent = "コピーできなかったよ。アプリのコードのらんに、上のコードを入れてね。";
    } else {
      status.textContent = "コードをえらんだよ。Ctrl ＋ C でコピーしてね。";
      codeField.hidden = false;
      selectText(codeField);
    }

    if (openingApp && shareGuideStatus) {
      shareGuideStatus.textContent = copied
        ? ""
        : `コピーできなかったよ。アプリに ${codeField.value} を入れてね。`;
    }
  }

  codeField.addEventListener("click", () => selectText(codeField));
  codeCard?.addEventListener("click", () => copyCode(false));
  // Start copying during the click. Let the link open the app without awaiting the clipboard.
  share.addEventListener("click", () => {
    copyCode(true);
    if (shareGuide && !shareGuide.open) {
      shareGuideStatus.textContent = "";
      shareGuide.showModal();
      shareGuide.querySelector(".share-guide-body")?.scrollTo(0, 0);
    }
  });
  shareGuide?.addEventListener("click", (event) => {
    if (event.target !== shareGuide) return;
    const bounds = shareGuide.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) {
      shareGuide.close();
    }
  });
  window.addEventListener("hashchange", showCode);
  showCode();
}

const practice = document.getElementById("paste-practice");
if (practice) {
  const practiceField = document.getElementById("practice-field");
  const practiceFeedback = document.getElementById("practice-feedback");
  const readyMessage = "キーボードの左下にある Ctrl キーをおしてみよう。";

  function showPracticeStep(step, message) {
    practice.dataset.step = step;
    if (practiceFeedback.textContent !== message) practiceFeedback.textContent = message;
  }

  document.getElementById("practice-jump")?.addEventListener("click", () => practiceField.focus());
  practiceField.addEventListener("focus", () => {
    if (practice.dataset.step !== "done") showPracticeStep("ready", readyMessage);
  });
  practiceField.addEventListener("blur", () => {
    if (practice.dataset.step !== "done") showPracticeStep("ready", "");
  });

  practiceField.addEventListener("keydown", (event) => {
    const isV = event.code === "KeyV" || event.key.toLowerCase() === "v";
    if (event.key === "Control") {
      showPracticeStep("ctrl", "Ctrl、おせてるよ！ そのまま V をおしてみよう。");
    } else if (isV && !event.ctrlKey && !event.metaKey && !event.altKey) {
      showPracticeStep("ready", "V はおせたよ。つぎは Ctrl をおしたまま V をおそう。");
    }
  });

  practiceField.addEventListener("keyup", (event) => {
    if (event.key === "Control" && !event.ctrlKey && practice.dataset.step === "ctrl") {
      showPracticeStep("ready", "もう一ど Ctrl をおして、そのまま V をおしてみよう。");
    }
  });

  practiceField.addEventListener("input", (event) => {
    if (event.inputType === "insertFromPaste") {
      showPracticeStep("done", "バッチリ！ れんしゅう せいこう！ なんかいでも はりつけられるよ。");
    }
  });

  window.addEventListener("hashchange", () => {
    practiceField.value = "";
    showPracticeStep("ready", "");
  });
}
