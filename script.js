const openButton = document.getElementById("openInvite");
const envelope = document.querySelector(".envelope");
const invitation = document.getElementById("invitation");
const intro = document.getElementById("intro");
let opened = false;

// الأغنية: مشغّل يوتيوب ظاهر (المتصفحات على الموبايل بتمنع التشغيل من مشغّل مخفي).
// غيّر MUSIC_START لتبدأ الأغنية من ثانية معينة (بالثواني).
const MUSIC_VIDEO_ID = "rXPt9tVMtr8";
const MUSIC_START = 30;
let musicPlayer = null;
let musicMuted = false;
const muteMusicButton = document.getElementById("muteMusicButton");
function loadYouTubeApi() {
  if (window.YT && window.YT.Player) return;
  const tag = document.createElement("script");
  tag.src = "https://www.youtube.com/iframe_api";
  document.head.appendChild(tag);
}
window.onYouTubeIframeAPIReady = function () {
  const holder = document.createElement("div");
  holder.id = "ytPlayer";
  document.getElementById("musicPlayer").appendChild(holder);
  musicPlayer = new YT.Player("ytPlayer", {
    videoId: MUSIC_VIDEO_ID,
    width: "100%",
    height: "202",
    playerVars: { autoplay: 1, playsinline: 1, rel: 0, start: MUSIC_START, origin: window.location.origin },
    events: {
      onReady: (e) => { try { e.target.seekTo(MUSIC_START, true); e.target.playVideo(); } catch (err) {} }
    }
  });
};
function startInvitationMusic() {
  muteMusicButton.hidden = false;
  document.getElementById("musicPlayer").classList.add("visible");
  loadYouTubeApi();
}
muteMusicButton.addEventListener("click", () => {
  if (!musicPlayer || !musicPlayer.mute) return;
  musicMuted = !musicMuted;
  if (musicMuted) musicPlayer.mute(); else { musicPlayer.unMute(); musicPlayer.playVideo(); }
  muteMusicButton.textContent = musicMuted ? "تشغيل الصوت ♫" : "كتم الموسيقى ♫";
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

// العد التنازلي حتى 1 يناير 2027
const eventDate = new Date("2027-01-01T19:00:00+02:00").getTime();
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
    text: "يشرفنا حضوركم ومشاركتنا فرحتنا يوم 1 يناير 2027 ♡",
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


// دفتر رسائل التهنئة. أضف بيانات Supabase أدناه لتظهر الرسائل لكل زوار الموقع.
// بدون إعداد Supabase، تُحفظ الرسائل على نفس الجهاز والمتصفح فقط كمعاينة محلية.
const SUPABASE_URL = ""; // مثال: https://xxxx.supabase.co
const SUPABASE_ANON_KEY = ""; // المفتاح العام anon/publishable من إعدادات Supabase
const messageForm = document.getElementById("messageForm");
const messagesList = document.getElementById("messagesList");
const formStatus = document.getElementById("formStatus");
const sendMessageButton = document.getElementById("sendMessageButton");
const guestbook = document.getElementById("guestbook");
const localMessagesKey = "abdelrahman-iman-guestbook-v1";
const cloudConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}
function formatMessageDate(value) {
  const date = value ? new Date(value) : new Date();
  return new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium", timeStyle: "short" }).format(date);
}
function renderMessages(messages) {
  if (!messages.length) {
    messagesList.innerHTML = "";
    return;
  }
  messagesList.innerHTML = messages.map(item => `
    <article class="guest-message">
      <strong>♡ ${escapeHTML(item.name)}</strong>
      <p>${escapeHTML(item.message)}</p>
      <time>${escapeHTML(formatMessageDate(item.created_at))}</time>
    </article>`).join("");
}
function getLocalMessages() {
  try { return JSON.parse(localStorage.getItem(localMessagesKey) || "[]"); }
  catch { return []; }
}
async function loadMessages() {
  if (!cloudConfigured) {
    renderMessages(getLocalMessages());
    return;
  }
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/guest_messages?select=name,message,created_at&order=created_at.desc&limit=100`, {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` }
    });
    if (!response.ok) throw new Error("تعذر تحميل الرسائل");
    renderMessages(await response.json());
  } catch (error) {
    formStatus.textContent = "مش قادرين نحمّل الرسائل دلوقتي، جرّبوا تاني بعد شوية.";
  }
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
    if (cloudConfigured) {
      const response = await fetch(`${SUPABASE_URL}/rest/v1/guest_messages`, {
        method: "POST",
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal"
        },
        body: JSON.stringify({ name, message })
      });
      if (!response.ok) throw new Error("تعذر حفظ الرسالة");
      formStatus.textContent = "وصلت تهنئتك، شكرًا لمشاركتنا فرحتنا ❤️";
      messageForm.reset();
      await loadMessages();
    } else {
      const current = getLocalMessages();
      current.unshift(newMessage);
      localStorage.setItem(localMessagesKey, JSON.stringify(current.slice(0, 100)));
      renderMessages(current);
      formStatus.textContent = "اتضافت رسالتك للمعاينة على الجهاز ده ❤️";
      messageForm.reset();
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
