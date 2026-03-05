import { useState, useEffect, useRef } from "react";

// ─── Config ───
const APP_NAME = "LaundrySense";
const USERS = {
  emily: { name: "Emily", avatar: "🧑‍🦰", color: "#F4845F" },
  sarah: { name: "Sarah", avatar: "👩‍🦱", color: "#5B9FED" },
  james: { name: "James", avatar: "🧑", color: "#5ED99C" },
};
const CURRENT_USER = "sarah";

// ─── Time Slot Data ───
const generateTimeSlots = () => [
  { time: "8:00 AM", user: "james", machine: "Washer" },
  { time: "9:00 AM", user: "james", machine: "Dryer" },
  { time: "10:00 AM", user: "emily", machine: "Washer" },
  { time: "12:00 PM", user: "emily", machine: "Dryer" },
  { time: "3:00 PM", user: null, machine: null },
  { time: "4:00 PM", user: null, machine: null },
  { time: "5:00 PM", user: null, machine: null },
  { time: "6:00 PM", user: null, machine: null },
  { time: "7:00 PM", user: null, machine: null },
  { time: "8:00 PM", user: null, machine: null },
];

// ─── Icons ───
const HomeIcon = ({ active }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill={active ? "#1a1a2e" : "none"} stroke={active ? "#1a1a2e" : "#8E8EA0"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" fill={active ? "white" : "none"} />
  </svg>
);
const StatusIcon = ({ active }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? "#1a1a2e" : "#8E8EA0"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" fill={active ? "rgba(26,26,46,0.08)" : "none"} />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);
const NotifyIcon = ({ active }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill={active ? "rgba(26,26,46,0.08)" : "none"} stroke={active ? "#1a1a2e" : "#8E8EA0"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);
const ScheduleIcon = ({ active }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill={active ? "rgba(26,26,46,0.08)" : "none"} stroke={active ? "#1a1a2e" : "#8E8EA0"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);
const WasherIcon = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke="#1a1a2e" strokeWidth="1.8">
    <rect x="4" y="2" width="24" height="28" rx="3" />
    <circle cx="16" cy="18" r="7" />
    <path d="M12 16c2-2 4 2 8 0" strokeLinecap="round" />
    <circle cx="9" cy="6" r="1.2" fill="#1a1a2e" />
    <circle cx="13" cy="6" r="1.2" fill="#1a1a2e" />
  </svg>
);
const DryerIcon = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke="#1a1a2e" strokeWidth="1.8">
    <rect x="4" y="2" width="24" height="28" rx="3" />
    <circle cx="16" cy="18" r="7" />
    <circle cx="16" cy="18" r="3" strokeDasharray="3 2" />
    <circle cx="9" cy="6" r="1.2" fill="#1a1a2e" />
    <rect x="20" y="5" width="4" height="2" rx="1" />
  </svg>
);
const ChevronRight = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8E8EA0" strokeWidth="2" strokeLinecap="round"><polyline points="9 18 15 12 9 6" /></svg>
);
const MenuIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1a1a2e" strokeWidth="2" strokeLinecap="round"><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></svg>
);
const SendIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>
);
const ClockIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
);
const CheckCircle = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2d8a4e" strokeWidth="2.5" strokeLinecap="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
);

// ─── Shared Components ───
const Avatar = ({ user, size = 32 }) => (
  <div style={{
    width: size, height: size, borderRadius: "50%",
    background: `linear-gradient(135deg, ${USERS[user]?.color || "#ddd"}, ${USERS[user]?.color || "#ddd"}dd)`,
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: size * 0.45, flexShrink: 0,
    border: "2px solid rgba(255,255,255,0.9)",
    boxShadow: "0 2px 6px rgba(0,0,0,0.1)"
  }}>
    {USERS[user]?.avatar || "👤"}
  </div>
);

const ToggleSwitch = ({ on, onToggle, label }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
    <span style={{ fontSize: 13, color: "#4a4a5a", fontWeight: 500 }}>{label}</span>
    <div onClick={onToggle} style={{
      width: 46, height: 26, borderRadius: 13, cursor: "pointer",
      background: on ? "#2d8a4e" : "#ccc", transition: "background 0.25s",
      position: "relative", flexShrink: 0
    }}>
      <div style={{
        width: 22, height: 22, borderRadius: "50%", background: "white",
        position: "absolute", top: 2, left: on ? 22 : 2,
        transition: "left 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
        boxShadow: "0 1px 4px rgba(0,0,0,0.2)"
      }} />
    </div>
  </div>
);

const Card = ({ children, style, onClick }) => (
  <div onClick={onClick} style={{
    background: "white", borderRadius: 16,
    padding: "14px 16px",
    boxShadow: "0 1px 4px rgba(26,26,46,0.06), 0 0 0 1px rgba(26,26,46,0.03)",
    cursor: onClick ? "pointer" : "default",
    transition: "transform 0.15s ease, box-shadow 0.15s ease",
    ...style
  }}
    onMouseEnter={e => { if (onClick) { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 6px 20px rgba(26,26,46,0.1)"; } }}
    onMouseLeave={e => { if (onClick) { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "0 1px 4px rgba(26,26,46,0.06), 0 0 0 1px rgba(26,26,46,0.03)"; } }}
  >
    {children}
  </div>
);

const SectionLabel = ({ children }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8, marginTop: 6 }}>
    <div style={{ width: 3, height: 16, background: "linear-gradient(to bottom, #1a1a2e, #3a3a5e)", borderRadius: 2 }} />
    <span style={{ fontSize: 15, fontWeight: 700, color: "#1a1a2e", letterSpacing: "-0.01em" }}>{children}</span>
  </div>
);

const Badge = ({ children, color = "#2d8a4e", bg = "#e8f8ee" }) => (
  <span style={{
    fontSize: 10, background: bg, color,
    padding: "2px 10px", borderRadius: 20, fontWeight: 700, letterSpacing: "0.02em"
  }}>{children}</span>
);

const TabBar = ({ active, setActive }) => {
  const tabs = [
    { id: "home", label: "Home", Icon: HomeIcon },
    { id: "status", label: "Status", Icon: StatusIcon },
    { id: "notify", label: "Notify", Icon: NotifyIcon },
    { id: "schedule", label: "Schedule", Icon: ScheduleIcon },
  ];
  return (
    <div style={{
      display: "flex", justifyContent: "space-around", alignItems: "center",
      padding: "6px 0 4px", background: "white",
      borderTop: "1px solid #f0f0f4", flexShrink: 0
    }}>
      {tabs.map(({ id, label, Icon }) => (
        <div key={id} onClick={() => setActive(id)} style={{
          display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
          cursor: "pointer", padding: "5px 14px", borderRadius: 12,
          transition: "all 0.2s"
        }}>
          <Icon active={active === id} />
          <span style={{
            fontSize: 10, fontWeight: active === id ? 700 : 500,
            color: active === id ? "#1a1a2e" : "#8E8EA0",
            letterSpacing: "0.02em"
          }}>{label}</span>
        </div>
      ))}
    </div>
  );
};

const StatusBar = () => {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 60000);
    return () => clearInterval(t);
  }, []);
  return (
    <div style={{
      display: "flex", justifyContent: "space-between", alignItems: "center",
      padding: "8px 20px 2px", fontSize: 14, fontWeight: 600, color: "#1a1a2e"
    }}>
      <span>{time.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</span>
      <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
        <svg width="15" height="11" viewBox="0 0 15 11"><rect x="0" y="6" width="2.5" height="5" rx="0.5" fill="#1a1a2e"/><rect x="4" y="4" width="2.5" height="7" rx="0.5" fill="#1a1a2e"/><rect x="8" y="2" width="2.5" height="9" rx="0.5" fill="#1a1a2e"/><rect x="12" y="0" width="2.5" height="11" rx="0.5" fill="#1a1a2e"/></svg>
        <svg width="22" height="11" viewBox="0 0 22 11"><rect x="0.5" y="0.5" width="19" height="10" rx="2" stroke="#1a1a2e" strokeWidth="1" fill="none"/><rect x="20" y="3.5" width="1.5" height="4" rx="0.5" fill="#1a1a2e"/><rect x="2" y="2" width="14" height="7" rx="1" fill="#1a1a2e"/></svg>
      </div>
    </div>
  );
};

const Header = ({ title, leftIcon, rightIcon, subtitle }) => (
  <div style={{
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "4px 16px 8px", flexShrink: 0
  }}>
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      {leftIcon || <MenuIcon />}
      <div>
        <span style={{ fontSize: 20, fontWeight: 800, color: "#1a1a2e", letterSpacing: "-0.03em" }}>{title}</span>
        {subtitle && <div style={{ fontSize: 10, color: "#8E8EA0", fontWeight: 500, marginTop: -2 }}>{subtitle}</div>}
      </div>
    </div>
    {rightIcon && <div style={{ cursor: "pointer" }}>{rightIcon}</div>}
  </div>
);

// ─── Toast Notification ───
const Toast = ({ message, visible }) => (
  <div style={{
    position: "absolute", top: 60, left: "50%", transform: `translateX(-50%) translateY(${visible ? 0 : -20}px)`,
    background: "#1a1a2e", color: "white", padding: "10px 20px", borderRadius: 12,
    fontSize: 12, fontWeight: 600, opacity: visible ? 1 : 0,
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    pointerEvents: "none", zIndex: 100, whiteSpace: "nowrap",
    boxShadow: "0 8px 30px rgba(26,26,46,0.3)"
  }}>
    {message}
  </div>
);

// ─── Home Screen ───
const HomeScreen = ({ setScreen }) => {
  const [pingDone, setPingDone] = useState(false);
  const [toast, setToast] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2000);
  };

  const roommates = [
    { id: "emily", status: "Online", online: true },
    { id: "sarah", status: "You", online: true },
    { id: "james", status: "Away", online: false },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: "0 16px 16px", overflowY: "auto", flex: 1, position: "relative" }}>
      <Toast message={toast} visible={!!toast} />

      <div>
        <div style={{ fontSize: 22, fontWeight: 800, color: "#1a1a2e", letterSpacing: "-0.02em" }}>
          Welcome back, Sarah! 👋
        </div>
        <div style={{ fontSize: 12, color: "#8E8EA0", marginTop: 2 }}>Here's what's happening with your laundry</div>
      </div>

      {/* Roommates */}
      <Card>
        <div style={{ fontSize: 11, fontWeight: 700, color: "#8E8EA0", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>Roommates</div>
        {roommates.map((rm, i) => (
          <div key={rm.id} style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "9px 0",
            borderBottom: i < roommates.length - 1 ? "1px solid #f5f5f8" : "none"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ position: "relative" }}>
                <Avatar user={rm.id} size={32} />
                <div style={{
                  position: "absolute", bottom: 0, right: 0, width: 10, height: 10,
                  borderRadius: "50%", border: "2px solid white",
                  background: rm.online ? "#2d8a4e" : "#ccc"
                }} />
              </div>
              <div>
                <span style={{ fontSize: 14, fontWeight: 600, color: "#1a1a2e" }}>{USERS[rm.id].name}</span>
                {rm.id === CURRENT_USER && <span style={{ fontSize: 11, color: "#8E8EA0", marginLeft: 4 }}>(You)</span>}
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: 11, color: rm.online ? "#2d8a4e" : "#8E8EA0", fontWeight: 500 }}>{rm.status}</span>
              <ChevronRight />
            </div>
          </div>
        ))}
      </Card>

      {/* Active reminder */}
      <div style={{
        background: "linear-gradient(135deg, #fff8f0 0%, #fff3e6 100%)",
        border: "1px solid #ffd9a8", borderRadius: 14, padding: "12px 14px",
        display: "flex", alignItems: "center", gap: 10
      }}>
        <span style={{ fontSize: 22 }}>⏰</span>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#b8730a" }}>Reminder</div>
          <div style={{ fontSize: 12, color: "#c48a2a" }}>Your laundry finishes in ~16 min. Move it soon!</div>
        </div>
      </div>

      {/* Quick Actions */}
      <SectionLabel>Quick Actions</SectionLabel>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <Card onClick={() => setScreen("status")} style={{
          display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "18px 10px",
          background: "linear-gradient(135deg, #f0f4ff 0%, #e8efff 100%)"
        }}>
          <div style={{ fontSize: 28 }}>📊</div>
          <span style={{ fontSize: 12, fontWeight: 700, color: "#1a1a2e" }}>Machine Status</span>
          <span style={{ fontSize: 10, color: "#8E8EA0" }}>Washer running</span>
        </Card>
        <Card onClick={() => setScreen("schedule")} style={{
          display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "18px 10px",
          background: "linear-gradient(135deg, #f0faf4 0%, #e8f8ee 100%)"
        }}>
          <div style={{ fontSize: 28 }}>📅</div>
          <span style={{ fontSize: 12, fontWeight: 700, color: "#1a1a2e" }}>Book a Slot</span>
          <span style={{ fontSize: 10, color: "#8E8EA0" }}>6 slots open today</span>
        </Card>
      </div>

      {/* Ping when done */}
      <Card onClick={() => { setPingDone(!pingDone); if (!pingDone) showToast("🔔 We'll notify you when it's done!"); }} style={{
        display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
        background: pingDone ? "linear-gradient(135deg, #1a1a2e, #2a2a4e)" : "white",
        padding: "14px", border: pingDone ? "none" : "1.5px dashed #d0d0e0"
      }}>
        <span style={{ fontSize: 18 }}>{pingDone ? "✅" : "🔔"}</span>
        <span style={{ fontSize: 14, fontWeight: 700, color: pingDone ? "white" : "#1a1a2e" }}>
          {pingDone ? "You'll be notified!" : "Ping me when laundry is done"}
        </span>
      </Card>

      {/* Upcoming schedule preview */}
      <SectionLabel>Coming Up</SectionLabel>
      <Card>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Avatar user="james" size={30} />
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#1a1a2e" }}>James</div>
              <div style={{ fontSize: 11, color: "#8E8EA0", display: "flex", alignItems: "center", gap: 4 }}>
                <WasherIcon size={12} /> Washer
              </div>
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#1a1a2e" }}>9:00 AM</div>
            <div style={{ fontSize: 10, color: "#8E8EA0" }}>Tomorrow</div>
          </div>
        </div>
      </Card>
    </div>
  );
};

// ─── Status Screen ───
const StatusScreen = () => {
  const [washerTime, setWasherTime] = useState(960);
  const [notifyDryer, setNotifyDryer] = useState(true);
  const [pingedJames, setPingedJames] = useState(false);
  const [toast, setToast] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  useEffect(() => {
    const timer = setInterval(() => setWasherTime(t => Math.max(0, t - 1)), 1000);
    return () => clearInterval(timer);
  }, []);

  const mins = Math.floor(washerTime / 60);
  const secs = washerTime % 60;
  const progress = 1 - washerTime / (30 * 60);

  const activity = [
    { user: "sarah", machine: "Washer", time: "26 min ago", icon: "🫧" },
    { user: "emily", machine: "Dryer", time: "2h ago", icon: "🌀" },
    { user: "james", machine: "Dryer", time: "Yesterday", icon: "🌀" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: "0 16px 16px", overflowY: "auto", flex: 1, position: "relative" }}>
      <Toast message={toast} visible={!!toast} />

      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <WasherIcon />
        <span style={{ fontSize: 17, fontWeight: 700, color: "#1a1a2e" }}>Washer</span>
        <Badge color="#b8730a" bg="#fff3e6">In Use</Badge>
      </div>

      <Card style={{
        background: "linear-gradient(135deg, #eef4ff 0%, #f5f0ff 100%)",
        border: "1px solid #dde4f8"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ position: "relative", width: 64, height: 64, flexShrink: 0 }}>
            <svg width="64" height="64" viewBox="0 0 64 64">
              <circle cx="32" cy="32" r="26" fill="none" stroke="#e0e8f0" strokeWidth="5" />
              <circle cx="32" cy="32" r="26" fill="none" stroke="url(#grad)" strokeWidth="5"
                strokeDasharray={`${progress * 163.4} 163.4`}
                strokeLinecap="round" transform="rotate(-90 32 32)"
                style={{ transition: "stroke-dasharray 1s" }} />
              <defs>
                <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#5B9FED" />
                  <stop offset="100%" stopColor="#8B5CF6" />
                </linearGradient>
              </defs>
            </svg>
            <div style={{
              position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 13, fontWeight: 800, color: "#5B9FED"
            }}>
              {Math.round(progress * 100)}%
            </div>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: "#1a1a2e", lineHeight: 1.1 }}>
              {mins}:{secs.toString().padStart(2, "0")}
            </div>
            <div style={{ fontSize: 12, color: "#8E8EA0", marginTop: 1 }}>minutes remaining</div>
            <div style={{ fontSize: 12, color: "#4a4a5a", marginTop: 6, display: "flex", alignItems: "center", gap: 5 }}>
              <Avatar user="sarah" size={18} />
              <span>Sarah is moving it</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Ping James - functional */}
      <button
        onClick={() => {
          if (!pingedJames) {
            setPingedJames(true);
            showToast("📩 Ping sent to James!");
          }
        }}
        style={{
          width: "100%", padding: "13px", borderRadius: 14,
          border: pingedJames ? "2px solid #2d8a4e" : "2px solid #1a1a2e",
          cursor: pingedJames ? "default" : "pointer",
          background: pingedJames ? "#e8f8ee" : "white",
          color: pingedJames ? "#2d8a4e" : "#1a1a2e",
          fontSize: 14, fontWeight: 700,
          fontFamily: "inherit",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
        }}
      >
        {pingedJames ? <CheckCircle /> : <span style={{ fontSize: 16 }}>💬</span>}
        {pingedJames ? "Pinged James ✓" : "Ping James"}
      </button>

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
        <DryerIcon />
        <span style={{ fontSize: 17, fontWeight: 700, color: "#1a1a2e" }}>Dryer</span>
        <Badge>Available</Badge>
      </div>

      <Card>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <span style={{ fontSize: 24 }}>✨</span>
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: "#2d8a4e" }}>Ready to Start</div>
            <div style={{ fontSize: 11, color: "#8E8EA0", display: "flex", alignItems: "center", gap: 4 }}>
              <ClockIcon /> Last used: Thu, 8:15 PM
            </div>
          </div>
        </div>
        <ToggleSwitch on={notifyDryer} onToggle={() => setNotifyDryer(!notifyDryer)} label="Notify me when free" />
      </Card>

      <SectionLabel>Recent Activity</SectionLabel>
      <Card style={{ padding: "4px 16px" }}>
        {activity.map((a, i) => (
          <div key={i} style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "11px 0",
            borderBottom: i < activity.length - 1 ? "1px solid #f5f5f8" : "none"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Avatar user={a.user} size={30} />
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: "#1a1a2e" }}>{USERS[a.user].name}</div>
                <div style={{ fontSize: 11, color: "#8E8EA0", display: "flex", alignItems: "center", gap: 4 }}>
                  <span>{a.icon}</span> {a.machine}
                </div>
              </div>
            </div>
            <span style={{ fontSize: 11, color: "#8E8EA0" }}>{a.time}</span>
          </div>
        ))}
      </Card>
    </div>
  );
};

// ─── Notify Screen ───
const NotifyScreen = () => {
  const [messages, setMessages] = useState([
    { from: "sarah", text: "Don't forget to switch your laundry!", time: "3:35 PM" },
    { from: "sarah", text: "Your laundry is all done!", time: "3:25 PM" },
    { from: "emily", text: "Got it! I'll head down in a minute", time: "3:25 PM" },
    { from: "sarah", text: "On my way, thanks!", time: "3:25 PM" },
  ]);
  const [input, setInput] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = () => {
    if (!input.trim()) return;
    setMessages([...messages, { from: CURRENT_USER, text: input.trim(), time: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) }]);
    setInput("");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
      <div style={{ padding: "4px 16px 12px", display: "flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
        <div style={{ display: "flex", gap: 10 }}>
          {Object.entries(USERS).map(([id, u]) => (
            <div key={id} style={{
              display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
              opacity: id === CURRENT_USER ? 0.5 : 1
            }}>
              <Avatar user={id} size={38} />
              <span style={{ fontSize: 10, fontWeight: 600, color: "#4a4a5a" }}>{u.name}</span>
            </div>
          ))}
        </div>
        <div style={{
          marginLeft: "auto", fontSize: 10, color: "#8E8EA0", background: "#f5f5f8",
          padding: "4px 10px", borderRadius: 10, fontWeight: 500
        }}>Group Chat</div>
      </div>

      <div style={{
        flex: 1, overflowY: "auto", padding: "0 16px 10px",
        display: "flex", flexDirection: "column", gap: 6
      }}>
        {messages.map((m, i) => {
          const isMine = m.from === CURRENT_USER;
          const showAvatar = !isMine && (i === 0 || messages[i - 1]?.from !== m.from);
          return (
            <div key={i} style={{
              display: "flex", flexDirection: "column",
              alignItems: isMine ? "flex-end" : "flex-start"
            }}>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 6, flexDirection: isMine ? "row-reverse" : "row" }}>
                {!isMine && (
                  <div style={{ width: 26, flexShrink: 0 }}>
                    {showAvatar && <Avatar user={m.from} size={26} />}
                  </div>
                )}
                <div style={{
                  background: isMine ? "linear-gradient(135deg, #1a1a2e, #2d2d50)" : "white",
                  color: isMine ? "white" : "#1a1a2e",
                  padding: "10px 14px", borderRadius: 18,
                  borderBottomRightRadius: isMine ? 4 : 18,
                  borderBottomLeftRadius: isMine ? 18 : 4,
                  fontSize: 13, fontWeight: 500, maxWidth: "72%",
                  boxShadow: isMine ? "0 2px 8px rgba(26,26,46,0.2)" : "0 1px 3px rgba(0,0,0,0.05)",
                  lineHeight: 1.45
                }}>
                  {m.text}
                </div>
              </div>
              <span style={{ fontSize: 9, color: "#aaa", marginTop: 2, padding: isMine ? "0 4px" : "0 38px" }}>{m.time}</span>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <div style={{
        display: "flex", alignItems: "center", gap: 8,
        padding: "10px 16px", borderTop: "1px solid #f0f0f4", flexShrink: 0, background: "white"
      }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && send()}
          placeholder="Send a message..."
          style={{
            flex: 1, padding: "11px 16px", borderRadius: 24,
            border: "1.5px solid #e8e8f0", outline: "none",
            fontSize: 13, fontFamily: "inherit", color: "#1a1a2e",
            background: "#fafafa", transition: "border-color 0.2s"
          }}
          onFocus={e => e.target.style.borderColor = "#5B9FED"}
          onBlur={e => e.target.style.borderColor = "#e8e8f0"}
        />
        <button onClick={send} style={{
          width: 40, height: 40, borderRadius: "50%",
          background: input.trim() ? "linear-gradient(135deg, #1a1a2e, #2d2d50)" : "#d0d0d8",
          border: "none", cursor: input.trim() ? "pointer" : "default",
          display: "flex", alignItems: "center", justifyContent: "center",
          transition: "all 0.2s", transform: input.trim() ? "scale(1)" : "scale(0.95)"
        }}>
          <SendIcon />
        </button>
      </div>
    </div>
  );
};

// ─── Booking Modal ───
const BookingModal = ({ onClose, onBook, myBookings }) => {
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedMachine, setSelectedMachine] = useState("washer");
  const [confirmed, setConfirmed] = useState(false);

  const timeSlots = generateTimeSlots();

  const handleBook = () => {
    if (selectedSlot !== null) {
      onBook(timeSlots[selectedSlot].time, selectedMachine);
      setConfirmed(true);
      setTimeout(() => {
        setConfirmed(false);
        onClose();
      }, 1500);
    }
  };

  const isSlotBooked = (slot) => {
    if (slot.user) return true;
    return myBookings.some(b => b.time === slot.time);
  };

  const getSlotBooker = (slot) => {
    if (slot.user) return slot.user;
    const myB = myBookings.find(b => b.time === slot.time);
    return myB ? CURRENT_USER : null;
  };

  return (
    <div style={{
      position: "absolute", inset: 0, background: "rgba(26,26,46,0.5)", zIndex: 50,
      display: "flex", flexDirection: "column", justifyContent: "flex-end",
      backdropFilter: "blur(4px)"
    }}>
      <div style={{
        background: "white", borderRadius: "24px 24px 0 0", padding: "20px 16px 24px",
        maxHeight: "82%", display: "flex", flexDirection: "column",
        boxShadow: "0 -10px 40px rgba(0,0,0,0.15)"
      }}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}>
          <div style={{ width: 40, height: 4, background: "#ddd", borderRadius: 2 }} />
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, color: "#1a1a2e" }}>Book a Time Slot</div>
            <div style={{ fontSize: 12, color: "#8E8EA0" }}>Today's available times</div>
          </div>
          <button onClick={onClose} style={{
            width: 32, height: 32, borderRadius: "50%", border: "none",
            background: "#f0f0f4", cursor: "pointer", fontSize: 16,
            display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "inherit"
          }}>✕</button>
        </div>

        {/* Machine selector */}
        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          {["washer", "dryer"].map(m => (
            <button key={m} onClick={() => { setSelectedMachine(m); setSelectedSlot(null); }} style={{
              flex: 1, padding: "10px", borderRadius: 12,
              border: selectedMachine === m ? "2px solid #1a1a2e" : "2px solid #e8e8f0",
              background: selectedMachine === m ? "rgba(26,26,46,0.04)" : "white",
              cursor: "pointer", fontFamily: "inherit",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
              transition: "all 0.2s"
            }}>
              {m === "washer" ? <WasherIcon size={18} /> : <DryerIcon size={18} />}
              <span style={{ fontSize: 13, fontWeight: selectedMachine === m ? 700 : 500, color: "#1a1a2e", textTransform: "capitalize" }}>{m}</span>
            </button>
          ))}
        </div>

        {/* Time slots */}
        <div style={{ overflowY: "auto", flex: 1, marginBottom: 16 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {timeSlots.map((slot, i) => {
              const booked = isSlotBooked(slot);
              const booker = getSlotBooker(slot);
              const isSelected = selectedSlot === i && !booked;
              const isMine = booker === CURRENT_USER;

              return (
                <div key={i} onClick={() => !booked && setSelectedSlot(i)} style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  padding: "12px 14px", borderRadius: 12,
                  border: isSelected ? "2px solid #1a1a2e" : booked ? "1px solid #f0f0f4" : "1px solid #e8e8f0",
                  background: isSelected ? "rgba(26,26,46,0.04)" : booked ? "#fafafa" : "white",
                  cursor: booked ? "default" : "pointer",
                  opacity: booked && !isMine ? 0.6 : 1,
                  transition: "all 0.15s"
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{
                      width: 8, height: 8, borderRadius: "50%",
                      background: booked ? (isMine ? "#5B9FED" : "#F4845F") : "#2d8a4e"
                    }} />
                    <span style={{ fontSize: 14, fontWeight: 600, color: booked ? "#8E8EA0" : "#1a1a2e" }}>{slot.time}</span>
                  </div>
                  {booked ? (
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <Avatar user={booker} size={20} />
                      <span style={{ fontSize: 11, color: "#8E8EA0", fontWeight: 500 }}>
                        {isMine ? "Your booking" : USERS[booker]?.name}
                      </span>
                      {slot.machine && <span style={{ fontSize: 10, color: "#bbb" }}>· {slot.machine}</span>}
                    </div>
                  ) : (
                    <span style={{ fontSize: 11, color: isSelected ? "#1a1a2e" : "#2d8a4e", fontWeight: 600 }}>
                      {isSelected ? "Selected ●" : "Open"}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div style={{ display: "flex", gap: 14, marginBottom: 14, justifyContent: "center" }}>
          {[
            { color: "#2d8a4e", label: "Open" },
            { color: "#5B9FED", label: "Yours" },
            { color: "#F4845F", label: "Booked" },
          ].map(l => (
            <div key={l.label} style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: l.color }} />
              <span style={{ fontSize: 10, color: "#8E8EA0", fontWeight: 500 }}>{l.label}</span>
            </div>
          ))}
        </div>

        {/* Confirm */}
        <button onClick={handleBook} disabled={selectedSlot === null || isSlotBooked(timeSlots[selectedSlot])} style={{
          width: "100%", padding: "15px", borderRadius: 14,
          border: "none", cursor: selectedSlot !== null ? "pointer" : "default",
          background: confirmed
            ? "linear-gradient(135deg, #2d8a4e, #3aad62)"
            : selectedSlot !== null
              ? "linear-gradient(135deg, #1a1a2e, #2d2d50)"
              : "#d0d0d8",
          color: "white", fontSize: 15, fontWeight: 700, fontFamily: "inherit",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          transition: "all 0.3s"
        }}>
          {confirmed ? (
            <>✅ Booked Successfully!</>
          ) : selectedSlot !== null ? (
            `Book ${timeSlots[selectedSlot].time} · ${selectedMachine.charAt(0).toUpperCase() + selectedMachine.slice(1)}`
          ) : (
            "Select a time slot"
          )}
        </button>
      </div>
    </div>
  );
};

// ─── Schedule Screen ───
const ScheduleScreen = () => {
  const [tab, setTab] = useState("upcoming");
  const [showBooking, setShowBooking] = useState(false);
  const [myBookings, setMyBookings] = useState([]);
  const [toast, setToast] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  const handleBook = (time, machine) => {
    setMyBookings([...myBookings, { time, machine, user: CURRENT_USER }]);
    showToast(`✅ Booked ${machine} at ${time}`);
  };

  const presetSchedule = [
    { user: "james", time: "9:00 AM", machine: "Washer", done: true },
    { user: "emily", time: "12:30 PM", machine: "Dryer", done: false },
  ];

  const allItems = [
    ...presetSchedule,
    ...myBookings.map(b => ({ user: b.user, time: b.time, machine: b.machine, done: false, isNew: true }))
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: "0 16px 16px", overflowY: "auto", flex: 1, position: "relative" }}>
      <Toast message={toast} visible={!!toast} />

      <div style={{ display: "flex", gap: 0, borderBottom: "2px solid #eee" }}>
        {["upcoming", "history"].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            flex: 1, padding: "10px 0", border: "none", background: "none",
            fontSize: 14, fontWeight: tab === t ? 700 : 500,
            color: tab === t ? "#1a1a2e" : "#8E8EA0",
            borderBottom: tab === t ? "2.5px solid #1a1a2e" : "2.5px solid transparent",
            marginBottom: -2, cursor: "pointer",
            fontFamily: "inherit", textTransform: "capitalize",
            transition: "all 0.2s"
          }}>{t}</button>
        ))}
      </div>

      <Card onClick={() => {}} style={{
        display: "flex", alignItems: "center", justifyContent: "space-between", padding: "13px 16px",
        border: "1.5px dashed #d0d0e0"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 16 }}>⏰</span>
          <span style={{ fontSize: 14, fontWeight: 600, color: "#1a1a2e" }}>Set Reminder</span>
        </div>
        <ChevronRight />
      </Card>

      {tab === "upcoming" ? (
        <>
          {allItems.map((item, i) => (
            <Card key={i} style={item.isNew ? { border: "1.5px solid #5B9FED", background: "#f8fbff" } : {}}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Avatar user={item.user} size={32} />
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ fontSize: 14, fontWeight: 600, color: "#1a1a2e" }}>
                        {item.user === CURRENT_USER ? "You" : USERS[item.user]?.name}
                      </span>
                      <span style={{ fontSize: 13, color: "#4a4a5a", fontWeight: 500 }}>{item.time}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 3 }}>
                      <span style={{ fontSize: 11, color: "#8E8EA0", textTransform: "capitalize" }}>{item.machine}</span>
                      {item.done && <Badge>Done</Badge>}
                      {item.isNew && <Badge color="#5B9FED" bg="#eef4ff">Just Booked</Badge>}
                    </div>
                  </div>
                </div>
                <ChevronRight />
              </div>
            </Card>
          ))}
        </>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "40px 0", gap: 8 }}>
          <span style={{ fontSize: 32 }}>📋</span>
          <span style={{ color: "#8E8EA0", fontSize: 13 }}>No past history to show yet.</span>
        </div>
      )}

      <div style={{ marginTop: "auto", paddingTop: 8 }}>
        <button onClick={() => setShowBooking(true)} style={{
          width: "100%", padding: "15px", borderRadius: 14,
          border: "none", cursor: "pointer",
          background: "linear-gradient(135deg, #1a1a2e, #2d2d50)",
          color: "white", fontSize: 15, fontWeight: 700,
          fontFamily: "inherit",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          boxShadow: "0 4px 15px rgba(26,26,46,0.25)",
          transition: "all 0.2s"
        }}>
          <span style={{ fontSize: 16 }}>📅</span>
          Book a Time Slot
        </button>
      </div>

      {showBooking && (
        <BookingModal
          onClose={() => setShowBooking(false)}
          onBook={handleBook}
          myBookings={myBookings}
        />
      )}
    </div>
  );
};

// ─── Main App ───
export default function LaundryMate() {
  const [screen, setScreen] = useState("home");

  const screenConfig = {
    home: {
      title: APP_NAME,
      subtitle: "Shared Laundry, Zero Drama",
      rightIcon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1a1a2e" strokeWidth="2" strokeLinecap="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
    },
    status: { title: "Status" },
    notify: {
      title: "Ping Roommates",
      rightIcon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1a1a2e" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>
    },
    schedule: {
      title: "Schedule",
      rightIcon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1a1a2e" strokeWidth="2" strokeLinecap="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
    },
  };

  return (
    <div style={{
      display: "flex", justifyContent: "center", alignItems: "center",
      minHeight: "100vh",
      background: "linear-gradient(160deg, #1a1a2e 0%, #16213e 40%, #0f3460 100%)",
      fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
      padding: 20
    }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;0,9..40,800&display=swap" rel="stylesheet" />
      <style>{`
        * { -webkit-tap-highlight-color: transparent; }
        ::-webkit-scrollbar { width: 0; }
        input::placeholder { color: #aaa; }
      `}</style>

      {/* App branding above phone */}
      <div style={{ position: "fixed", top: 20, left: "50%", transform: "translateX(-50%)", textAlign: "center" }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: "rgba(255,255,255,0.6)", letterSpacing: "0.15em", textTransform: "uppercase" }}>
          {APP_NAME}
        </div>
        <div style={{ fontSize: 10, color: "rgba(255,255,255,0.3)", marginTop: 2 }}>Interactive Prototype</div>
      </div>

      {/* Phone frame */}
      <div style={{
        width: 375, height: 750,
        background: "#fafafc",
        borderRadius: 44,
        border: "6px solid #2a2a4a",
        display: "flex", flexDirection: "column",
        overflow: "hidden",
        boxShadow: "0 30px 100px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.05), inset 0 0 0 1px rgba(255,255,255,0.1)",
        position: "relative"
      }}>
        {/* Notch */}
        <div style={{ display: "flex", justifyContent: "center", paddingTop: 8, flexShrink: 0 }}>
          <div style={{
            width: 126, height: 28, background: "#1a1a2e", borderRadius: 20,
            display: "flex", alignItems: "center", justifyContent: "center"
          }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#2a2a4a", border: "2px solid #3a3a5a" }} />
          </div>
        </div>

        <StatusBar />
        <Header
          title={screenConfig[screen].title}
          subtitle={screenConfig[screen].subtitle}
          rightIcon={screenConfig[screen].rightIcon}
        />

        <div style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0 }}>
          {screen === "home" && <HomeScreen setScreen={setScreen} />}
          {screen === "status" && <StatusScreen />}
          {screen === "notify" && <NotifyScreen />}
          {screen === "schedule" && <ScheduleScreen />}
        </div>

        <TabBar active={screen} setActive={setScreen} />

        <div style={{ display: "flex", justifyContent: "center", paddingBottom: 8, flexShrink: 0 }}>
          <div style={{ width: 134, height: 4, background: "#1a1a2e", borderRadius: 2, opacity: 0.15 }} />
        </div>
      </div>
    </div>
  );
}
