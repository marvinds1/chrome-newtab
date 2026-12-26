const ENV = window.ENV || {};

const CONFIG = {
  name: ENV.NAME || "kamu",
  profiles: {
    profesional: {
      label: "Profesional",
      account: ENV.ACCOUNT_PROFESIONAL || "",
      tagline: "Fokus kerja & karier",
      accent: "#2563eb",
      accent2: "#7c3aed",
      cards: ["ielts", "s2"],
      groups: [
        { title: "Kerja", links: [
          ["Gmail", "https://mail.google.com/mail/?authuser={account}"],
          ["Calendar", "https://calendar.google.com/calendar/r?authuser={account}"],
          ["Drive", "https://drive.google.com/drive/my-drive?authuser={account}"],
          ["Docs", "https://docs.google.com/document/?authuser={account}"],
          ["Notion", "https://www.notion.so/"],
          ["GitHub", ENV.GITHUB_URL || "https://github.com/"],
          ["LinkedIn", ENV.LINKEDIN_URL || "https://www.linkedin.com/"],
          ["Claude", "https://claude.ai/"]
        ]},
        { title: "Pengembangan diri", links: [
          ["Tracker IELTS", "data/ielts-dashboard.html"],
          ["IELTS", "https://ielts.org/"],
          ["Anki", "https://ankiweb.net/decks"]
        ]}
      ]
    },
    pribadi: {
      label: "Pribadi",
      account: ENV.ACCOUNT_PRIBADI || "",
      tagline: "Ruang pribadi & belajar",
      accent: "#0d9488",
      accent2: "#65a30d",
      cards: ["ielts", "s2"],
      groups: [
        { title: "Harian", links: [
          ["Gmail", "https://mail.google.com/mail/?authuser={account}"],
          ["Calendar", "https://calendar.google.com/calendar/r?authuser={account}"],
          ["Drive", "https://drive.google.com/drive/my-drive?authuser={account}"],
          ["Photos", "https://photos.google.com/?authuser={account}"],
          ["Notion", "https://www.notion.so/"],
          ["WhatsApp", "https://web.whatsapp.com/"],
          ["YouTube", "https://www.youtube.com/"]
        ]},
        { title: "Belajar IELTS & S2", links: [
          ["Tracker IELTS", "data/ielts-dashboard.html"],
          ["Anki", "https://ankiweb.net/decks"],
          ["BBC English", "https://www.bbc.co.uk/learningenglish"],
          ["IELTS", "https://ielts.org/"]
        ]},
        { title: "Portfolio & proyek", links: [
          ["Website saya", ENV.WEBSITE_URL],
          ["GitHub", ENV.GITHUB_URL || "https://github.com/"],
          ["LinkedIn", ENV.LINKEDIN_URL || "https://www.linkedin.com/"],
          ["Hugging Face", ENV.HF_URL],
          ["Kaggle", ENV.KAGGLE_URL],
          ["Vercel", "https://vercel.com/dashboard"],
          ["Supabase", "https://supabase.com/dashboard/projects"]
        ]},
        { title: "AI", links: [
          ["Claude", "https://claude.ai/"],
          ["ChatGPT", "https://chatgpt.com/"],
          ["Gemini", "https://gemini.google.com/?authuser={account}"]
        ]}
      ]
    }
  },
  fallback: {
    label: "Profile",
    tagline: "Profile belum dikenali — cek build",
    account: "",
    accent: "#52525b",
    accent2: "#71717a",
    cards: [],
    groups: [
      { title: "Umum", links: [
        ["Gmail", "https://mail.google.com/"],
        ["Calendar", "https://calendar.google.com/"],
        ["Drive", "https://drive.google.com/"]
      ]}
    ]
  },
  s2: {
    focus: ENV.S2_FOCUS || "",
    intake: ENV.S2_INTAKE || "",
    applyFrom: ENV.S2_APPLY_FROM || "",
    phases: (ENV.S2_PHASES || "").split(";").map((x) => x.split("|").map((v) => v.trim())).filter((x) => x.length === 3)
  }
};
