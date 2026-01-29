// ===== グローバル変数 =====
const currentTimeEl = document.getElementById("currentTime");
const remainingTimeEl = document.getElementById("remainingTime");
const audio = document.getElementById("audio");
const lyricsEl = document.getElementById("lyrics");
const slider = document.getElementById("slider");

let userScrolling = false;
let scrollTimeout;

// ===== 歌詞データ =====
const lyricsData = [
  { time: 8.00,  text: "きらめいた朝陽がその横顔を照らしたから", color: "pink" },
  { time: 15.30, text: "空気が少し揺れた 少し揺れた", color: "purple" },
  { time: 22.00, text: "知らない声に笑顔で振り向いた君の隣で", color: "yellow" },
  { time: 28.90, text: "笑えない自分を知った 自分を知った", color: "purple" },
  { time: 36.50, text: "描いたままの未来とか", color: "green" },
  { time: 39.90, text: "途方もない360度の藍のカタチ", color: "blue" },
  { time: 47.50, text: "刻もう", color: "blue" },
  { time: 51.00, text: "青い。", color: "pink" },
  { time: 52.00, text: "空が解くeuphoria ループしてよいつまでも", color: "pink" },
  { time: 58.00, text: "ぐるり絡まったまま アンダースタンド？繋がってたい", color: "white" },
  { time: 65.00, text: "急かすチャイムが鳴り響いても僕らは探していたんだ", color: "yellow" },
  { time: 71.80, text: "ノートの端に書いた、数多 その続きは君と", color: "red" },
  { time: 92.00, text: "涙から芽生えたぬくもりがすべてを包み込んだ", color: "green" },
  { time: 99.00, text: "君が君でいる理由 僕が僕でいる痛みさえ", color: "purple" },
  { time: 105.50, text: "それさえも", color: "green" },
  { time: 107.00, text: "（幾度考えた）", color: "white" },
  { time: 110.50, text: "（傷もすきもやっぱ）", color: "red" },
  { time: 114.00, text: "（いつも光の中）", color: "white" },
  { time: 116.80, text: "思っていたよりも透明だから", color: "blue" },
  { time: 120.90, text: "（一瞬で過ぎ去った）", color: "red" },
  { time: 124.20, text: "（一分でいいから）", color: "white" },
  { time: 127.50, text: "(This Love Will Last Forever)", color: "red" },
  { time: 136.80, text: "ひらり空にかざす手のひら リフレインはいつまでも", color: "pink" },
  { time: 143.50, text: "白い雲流れた彼方 目を凝らした", color: "yellow" },
  { time: 150.50, text: "君の顔が見えない程に 世界中が照らされて", color: "blue" },
  { time: 157.50, text: "全部嘘みたいで 全部ホントのこと", color: "white" },
  { time: 164.20, text: "Let Me Show", color: "white" },
  { time: 167.90, text: "青い。", color: "pink" },
  { time: 168.90, text: "空が解くeuphoria ループしてよいつまでも", color: "pink" },
  { time: 174.70, text: "ぐるり絡まったまま", color: "white" },
  { time: 177.80, text: "アンダースタンド？繋がってたい", color: "white" },
  { time: 181.50, text: "今度振り向いたら言えるかな？答えなんて今は無いさ", color: "yellow" },
  { time: 188.30, text: "いつか大人になる僕ら友達よりも…", color: "red" },
  { time: 195.30, text: "いつか大人になる 僕らあの空よりも青い", color: "red" }
];

// ===== 共通関数 =====

// 時間をフォーマット (例: 65秒 → "1:05")
function formatTime(seconds) {
  const totalSeconds = Math.floor(seconds);
  const minutes = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

// スライダーの進捗バーを更新
function updateSliderFill(value, max) {
  const percent = (value / max) * 100;
  slider.style.background = `
    linear-gradient(
      to right,
      white 0%,
      white ${percent}%,
      rgba(255,255,255,0.3) ${percent}%,
      rgba(255,255,255,0.3) 100%
    )
  `;
}

// UI全体を更新（時間表示 + 歌詞ハイライト）
function updateUI(currentTime) {
  const duration = audio.duration || 229;
  
  // 時間表示を更新
  currentTimeEl.textContent = formatTime(currentTime);
  remainingTimeEl.textContent = "-" + formatTime(duration - currentTime);
  
  // スライダーの見た目を更新
  updateSliderFill(currentTime, slider.max);

  // 歌詞のハイライトとスクロール
  lyricsData.forEach((line, i) => {
    const el = lyricsEl.children[i];
    const nextTime = lyricsData[i + 1]?.time ?? Infinity;

    if (currentTime >= line.time && currentTime < nextTime) {
      el.classList.add("active");
      // ユーザーが手動スクロール中でなければ自動スクロール
      if (!userScrolling) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    } else {
      el.classList.remove("active");
    }
  });
}

// ===== 歌詞を画面に表示 =====
lyricsData.forEach((line, i) => {
  const div = document.createElement("div");
  div.className = "line";
  div.style.color = line.color;
  div.textContent = line.text;
  
  // 歌詞をクリックしたらその位置にジャンプ
  div.addEventListener("click", () => {
    audio.currentTime = line.time;
    audio.play();
    document.getElementById("playBtn").style.display = "none";
    document.getElementById("pauseBtn").style.display = "block";
  });

  lyricsEl.appendChild(div);
});

// ===== ユーザースクロール検知 =====
lyricsEl.addEventListener("touchstart", () => {
  userScrolling = true;
  clearTimeout(scrollTimeout);
});

lyricsEl.addEventListener("touchend", () => {
  scrollTimeout = setTimeout(() => {
    userScrolling = false;
  }, 1500);
});

// マウスでのスクロールも検知（PC用）
lyricsEl.addEventListener("wheel", () => {
  userScrolling = true;
  clearTimeout(scrollTimeout);
  scrollTimeout = setTimeout(() => {
    userScrolling = false;
  }, 1500);
});

// ===== スライダー操作 =====
slider.addEventListener("input", () => {
  const t = parseFloat(slider.value);
  audio.currentTime = t;
  updateUI(t);
});

// ===== 音声再生中の更新 =====
audio.addEventListener("timeupdate", () => {
  slider.value = audio.currentTime;
  updateUI(audio.currentTime);
});

// ===== 再生・停止ボタン =====
document.getElementById("playBtn").onclick = async () => {
  try {
    await audio.play();
    document.getElementById("playBtn").style.display = "none";
    document.getElementById("pauseBtn").style.display = "block";
  } catch (error) {
    console.error("再生エラー:", error);
    alert("音声の再生に失敗しました");
  }
};

document.getElementById("pauseBtn").onclick = () => {
  audio.pause();
  document.getElementById("pauseBtn").style.display = "none";
  document.getElementById("playBtn").style.display = "block";
};

// ===== 初期設定 =====
// スライダーの最大値を設定
audio.addEventListener("loadedmetadata", () => {
  slider.max = audio.duration;
});