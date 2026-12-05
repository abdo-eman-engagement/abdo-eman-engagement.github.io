const openButton = document.getElementById("openInvite");
const envelope = document.querySelector(".envelope");
const invitation = document.getElementById("invitation");
const intro = document.getElementById("intro");
let opened = false;

// الأغنية: ملف صوت MP3 على الموقع نفسه (بيشتغل من ضغطة فتح الظرف، وبيتكرر).
const MUSIC_FILE = "song.mp3?v=1";
let musicAudio = null;
let musicMuted = false;
const muteMusicButton = document.getElementById("muteMusicButton");
function startInvitationMusic() {
  if (musicAudio) return;
  musicAudio = new Audio(MUSIC_FILE);
  musicAudio.loop = true;
  musicAudio.preload = "auto";
  musicAudio.volume = 0.8;
  muteMusicButton.hidden = false;
  const p = musicAudio.play();
  if (p && p.catch) {
    p.catch(() => {
      musicMuted = true;
      muteMusicButton.textContent = "تشغيل الأغنية ♫";
    });
  }
}
muteMusicButton.addEventListener("click", () => {
  if (!musicAudio) return;
  if (musicAudio.paused || musicMuted) {
    musicMuted = false;
    musicAudio.muted = false;
    musicAudio.play();
    muteMusicButton.textContent = "كتم الموسيقى ♫";
  } else {
    musicMuted = true;
    musicAudio.pause();
    muteMusicButton.textContent = "تشغيل الأغنية ♫";
  }
});

openButton.addEventListener("click", () => {
  if (opened) return;
  opened = true;
  startInvitationMusic();
  envelope.classList.add("open");
  document.querySelector(".tap-hint").textContent = "لحظة واحدة...";
  setTimeout(() => {
    invitation.style.display = "block";
    requestAnimationFrame(() => invitation.classList.add("show"));
    invitation.setAttribute("aria-hidden", "false");
    invitation.scrollIntoView({ behavior: "smooth", block: "start" });
  }, 1150);
});

// العد التنازلي حتى 7 يناير 2027
const eventDate = new Date("2027-01-07T20:00:00+02:00").getTime();
function updateCountdown() {
  const distance = eventDate - Date.now();
  if (distance <= 0) {
    document.getElementById("countdown").innerHTML = '<p class="date-label">اليوم هو يوم فرحتنا! ♡</p>';
    return;
  }
  const values = {
    days: Math.floor(distance / 86400000),
    hours: Math.floor((distance % 86400000) / 3600000),
    minutes: Math.floor((distance % 3600000) / 60000),
    seconds: Math.floor((distance % 60000) / 1000)
  };
  Object.entries(values).forEach(([id, value]) => {
    document.getElementById(id).textContent = String(value).padStart(2, "0");
  });
}
updateCountdown();
setInterval(updateCountdown, 1000);

// تشغيل الموسيقى مرتبط بضغطة فتح الظرف، وزر التحكم الوحيد هو كتم الصوت.

// مشاركة رابط الدعوة
document.getElementById("shareButton").addEventListener("click", async () => {
  const shareData = {
    title: "دعوة خطوبة عبدالرحمن وإيمان",
    text: "يشرفنا حضوركم ومشاركتنا فرحتنا يوم 7 يناير 2027 ♡",
    url: window.location.href
  };
  if (navigator.share) {
    try { await navigator.share(shareData); } catch (e) {}
  } else {
    try {
      await navigator.clipboard.writeText(window.location.href);
      document.getElementById("shareButton").textContent = "تم نسخ رابط الدعوة ✓";
    } catch (e) {
      document.getElementById("shareButton").textContent = "انسخ رابط الصفحة من المتصفح";
    }
  }
});

// نجوم ذهبية خفيفة
const sparkleLayer = document.querySelector(".sparkles");
for (let i = 0; i < 34; i++) {
  const dot = document.createElement("span");
  dot.className = "sparkle";
  dot.style.left = Math.random() * 100 + "vw";
  dot.style.top = Math.random() * 100 + "vh";
  dot.style.animationDelay = (Math.random() * 4) + "s";
  dot.style.animationDuration = (3 + Math.random() * 4) + "s";
  sparkleLayer.appendChild(dot);
}


// دفتر رسائل التهنئة: كل تهنئة بتوصل بالإيميل لصاحب الدعوة عن طريق Web3Forms،
// وبنحفظ نسخة محلية على جهاز الزائر علشان رسالته تظهر له في القائمة.
const WISH_ENDPOINT = "https://api.web3forms.com/submit";
const WISH_ACCESS_KEY = "efd25aa3-9424-49cb-b8b4-7e514b07b33c"; // المفتاح العام من Web3Forms، آمن إنه يظهر في الكود
const wishesConfigured = Boolean(WISH_ACCESS_KEY);
const messageForm = document.getElementById("messageForm");
const messagesList = document.getElementById("messagesList");
const formStatus = document.getElementById("formStatus");
const sendMessageButton = document.getElementById("sendMessageButton");
const guestbook = document.getElementById("guestbook");
const localMessagesKey = "abdelrahman-iman-guestbook-v1";

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}
function formatMessageDate(value) {
  const date = value ? new Date(value) : new Date();
  try {
    return new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium", timeStyle: "short" }).format(date);
  } catch (error) {
    // متصفحات قديمة ما بتدعمش dateStyle/timeStyle
    try {
      return date.toLocaleString("ar-EG");
    } catch (error2) {
      const pad = n => (n < 10 ? "0" + n : "" + n);
      return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
    }
  }
}
function renderMessages(messages) {
  if (!messages.length) {
    messagesList.innerHTML = "";
    return;
  }
  messagesList.innerHTML = messages.map(item => {
    let when = "";
    try { when = formatMessageDate(item.created_at); } catch (error) { when = ""; }
    return `<article class="guest-message">
      <strong>♡ ${escapeHTML(item.name)}</strong>
      <p>${escapeHTML(item.message)}</p>
      <time>${escapeHTML(when)}</time>
    </article>`;
  }).join("");
}
function getLocalMessages() {
  try { return JSON.parse(localStorage.getItem(localMessagesKey) || "[]"); }
  catch { return []; }
}
function saveLocalMessage(item) {
  const current = getLocalMessages();
  current.unshift(item);
  const trimmed = current.slice(0, 100);
  try { localStorage.setItem(localMessagesKey, JSON.stringify(trimmed)); } catch (error) {}
  return trimmed;
}
function loadMessages() {
  renderMessages(getLocalMessages());
}
async function sendWishToOwner(name, message) {
  const payload = new FormData();
  payload.append("access_key", WISH_ACCESS_KEY);
  payload.append("subject", "تهنئة جديدة من موقع دعوة عبدالرحمن وإيمان");
  payload.append("from_name", "موقع الدعوة");
  payload.append("name", name);
  payload.append("message", message);
  payload.append("botcheck", "");
  const response = await fetch(WISH_ENDPOINT, { method: "POST", body: payload });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || result.success === false) throw new Error("تعذر إرسال الرسالة");
}
messageForm.addEventListener("submit", async event => {
  event.preventDefault();
  const name = document.getElementById("guestName").value.trim();
  const message = document.getElementById("guestMessage").value.trim();
  if (!name || !message) return;
  sendMessageButton.disabled = true;
  formStatus.textContent = "جاري إرسال رسالتك...";
  const newMessage = { name, message, created_at: new Date().toISOString() };
  try {
    if (wishesConfigured) {
      await sendWishToOwner(name, message);
      formStatus.textContent = "وصلت تهنئتك، شكرًا لمشاركتنا فرحتنا ❤️";
    } else {
      formStatus.textContent = "اتضافت رسالتك على الجهاز ده ❤️";
    }
    renderMessages(saveLocalMessage(newMessage));
    messageForm.reset();
    const justAdded = messagesList.firstElementChild;
    if (justAdded && justAdded.scrollIntoView) {
      setTimeout(() => {
        try { justAdded.scrollIntoView({ behavior: "smooth", block: "center" }); }
        catch (error) { justAdded.scrollIntoView(); }
      }, 150);
    }
  } catch (error) {
    formStatus.textContent = "حصلت مشكلة في إرسال الرسالة، حاول تاني.";
  } finally {
    sendMessageButton.disabled = false;
  }
});

// إظهار دفتر التهنئة بعد فتح الدعوة، وتحميل الرسائل.
const originalOpenHandler = openButton;
const showGuestbookWhenOpened = () => {
  if (invitation.classList.contains("show") && !guestbook.classList.contains("show")) {
    guestbook.style.display = "block";
    requestAnimationFrame(() => guestbook.classList.add("show"));
    loadMessages();
  }
};
const guestbookObserver = new MutationObserver(showGuestbookWhenOpened);
guestbookObserver.observe(invitation, { attributes: true, attributeFilter: ["class"] });
