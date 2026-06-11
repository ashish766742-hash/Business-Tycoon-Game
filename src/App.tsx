import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Briefcase,
  TrendingUp,
  Award,
  Users,
  Box,
  CircleDollarSign,
  Download,
  Terminal as TerminalIcon,
  RefreshCw,
  Building,
  DollarSign,
  ShieldCheck,
  Megaphone,
  Percent,
  ChevronRight,
  Sparkles,
  HelpCircle,
  Clock,
  ExternalLink,
  RotateCcw,
  BookOpen,
  X,
  Menu,
  Gamepad,
  User,
  Settings as SettingsIcon,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  UserPlus,
  Trash,
  Printer
} from "lucide-react";

// Local storage session key
const SESSION_KEY = "business_tycoon_live_session_id";

const BUSINESS_RULES = [
  "Level 1: Keep inventory rolling to grow capital.",
  "Level 2: Marketing increases product price conversion scales.",
  "Level 3: Take strategic corporate loans to capture new branches.",
  "Level 4: Expand aggressive campaigns to trigger maximum profits."
];

// ANSI parser to turn console color escape values into beautiful styled HTML
function parseAnsi(text: string) {
  if (!text) return null;
  const parts = text.split(/(\x1b\[[0-9;]*m)/g);
  let colorClass = "text-slate-300"; 
  let isBold = false;
  
  return parts.map((part, index) => {
    if (part.startsWith("\x1b[")) {
      if (part === "\x1b[0m") {
        colorClass = "text-slate-300";
        isBold = false;
      } else if (part.includes("31")) {
        colorClass = "text-rose-400 font-medium";
      } else if (part.includes("32")) {
        colorClass = "text-emerald-400 font-semibold";
      } else if (part.includes("33")) {
        colorClass = "text-amber-400 font-semibold";
      } else if (part.includes("34")) {
        colorClass = "text-sky-400 font-medium";
      } else if (part.includes("35")) {
        colorClass = "text-fuchsia-400";
      } else if (part.includes("36")) {
        colorClass = "text-cyan-400 font-medium";
      } else if (part.includes("38;5;130m")) {
        colorClass = "text-amber-700 font-medium"; // Brown alternative
      } else if (part.includes("1m")) {
        isBold = true;
      }
      return null;
    }
    if (!part) return null;
    return (
      <span key={index} className={`${colorClass} ${isBold ? "font-bold" : ""}`}>
        {part}
      </span>
    );
  });
}

export default function App() {
  const [sessionId, setSessionId] = useState("");
  const [terminalLogs, setTerminalLogs] = useState("");
  const [inputValue, setInputValue] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [reportsList, setReportsList] = useState<any[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState("Connecting...");
  const [isGameModalOpen, setIsGameModalOpen] = useState(false);
  const [guideLanguage, setGuideLanguage] = useState<"hindi" | "english">("hindi");
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // CSV Report Viewer states
  const [selectedReportName, setSelectedReportName] = useState<string | null>(null);
  const [selectedReportContent, setSelectedReportContent] = useState<string[][] | null>(null);
  const [isReportViewerOpen, setIsReportViewerOpen] = useState(false);
  const [isFetchingReport, setIsFetchingReport] = useState(false);

  // Dynamic Theme & Compulsory Settings
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    return (localStorage.getItem("tycoon_selected_theme") as "dark" | "light") || "dark";
  });
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  // New Corporate & Executive forms
  const [ceoName, setCeoName] = useState("Tycoon Mogul");
  const [ceoContact, setCeoContact] = useState("mogul@enterprise.corp");
  const [companyName, setCompanyName] = useState("Zenith Solutions");
  const [startDifficulty, setStartDifficulty] = useState("medium");

  // Advanced Game configurations
  const [simSpeed, setSimSpeed] = useState<"manual" | "auto-3s" | "auto-10s">("manual");
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [volume, setVolume] = useState(25);
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(true);
  const [devLogsVisible, setDevLogsVisible] = useState(false);

  // Interactive Employee Management States
  const [isHireModalOpen, setIsHireModalOpen] = useState(false);
  const [hireId, setHireId] = useState("");
  const [hireName, setHireName] = useState("");
  const [hireContact, setHireContact] = useState("");
  const [hireRole, setHireRole] = useState("Junior Sales clerk");
  const [hireSalary, setHireSalary] = useState("450");

  const [promotingEmpId, setPromotingEmpId] = useState<string | null>(null);
  const [firingEmpId, setFiringEmpId] = useState<string | null>(null);

  // Interactive Calculator States for Debt & Yield
  const [calcMode, setCalcMode] = useState<"debt" | "yield">("debt");
  const [calcAmount, setCalcAmount] = useState<number>(10000);
  const [calcTermDays, setCalcTermDays] = useState<number>(5);
  const [calcRiskLevel, setCalcRiskLevel] = useState<"Low" | "Medium" | "High">("Low");

  // New Interactive Staff Simulator / Payroll & Efficiency Planner states
  const [staffSimCount, setStaffSimCount] = useState<number>(3);
  const [staffSimSalary, setStaffSimSalary] = useState<number>(500);
  const [staffSimTier, setStaffSimTier] = useState<"clerk" | "sales" | "manager">("clerk");

  const terminalEndRef = useRef<HTMLDivElement>(null);
  const eventSourceRef = useRef<EventSource | null>(null);

  // Save theme selection locally
  useEffect(() => {
    localStorage.setItem("tycoon_selected_theme", theme);
  }, [theme]);

  // Boards Room Audio hum generator using Web Audio API
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    if (soundEnabled) {
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          audioCtxRef.current = ctx;

          const osc = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = "triangle"; // smooth soothing tone
          osc.frequency.setValueAtTime(120, ctx.currentTime); // low business hum

          gain.gain.setValueAtTime((volume / 100) * 0.05, ctx.currentTime);

          osc.connect(gain);
          gain.connect(ctx.destination);
          
          osc.start();
          oscRef.current = osc;
          gainRef.current = gain;
        }
      } catch (err) {
        console.warn("Audio Context init blocked or not supported:", err);
      }
    } else {
      if (oscRef.current) {
        try { oscRef.current.stop(); } catch (e) {}
        oscRef.current = null;
      }
      if (audioCtxRef.current) {
        try { audioCtxRef.current.close(); } catch (e) {}
        audioCtxRef.current = null;
      }
    }

    return () => {
      if (oscRef.current) {
        try { oscRef.current.stop(); } catch (e) {}
        oscRef.current = null;
      }
    };
  }, [soundEnabled]);

  // React to volume changes in settings
  useEffect(() => {
    if (gainRef.current && audioCtxRef.current) {
      gainRef.current.gain.setValueAtTime((volume / 100) * 0.04, audioCtxRef.current.currentTime);
    }
  }, [volume]);

  // Periodic Auto-save effect
  useEffect(() => {
    if (!autoSaveEnabled || !sessionId) return;
    const interval = setInterval(() => {
      // Send code '11' (Save Business State) in background to keep data persisted
      sendInputToTerminal("11");
    }, 60000); // Save every 60 seconds
    return () => clearInterval(interval);
  }, [autoSaveEnabled, sessionId]);

  // Automated Day progression cycle based on settings
  useEffect(() => {
    if (simSpeed === "manual" || !sessionId) return;
    const delay = simSpeed === "auto-3s" ? 3000 : 10000;
    const interval = setInterval(() => {
      // Trigger Day transition via Option 10
      sendInputToTerminal("10");
    }, delay);
    return () => clearInterval(interval);
  }, [simSpeed, sessionId]);

  // Initialize session ID
  useEffect(() => {
    let sid = localStorage.getItem(SESSION_KEY);
    if (!sid) {
      sid = "t_user_" + Math.random().toString(36).substring(2, 11);
      localStorage.setItem(SESSION_KEY, sid);
    }
    setSessionId(sid);
  }, []);

  // Set up terminal process stream once session is active
  useEffect(() => {
    if (!sessionId) return;

    const connectTerminal = async () => {
      setConnectionStatus("Initializing...");
      try {
        // Trigger start on backing system
        const res = await fetch("/api/terminal/start", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId })
        });
        const details = await res.json();
        
        if (details.error) {
          setTerminalLogs((prev) => prev + `\n\x1b[31m[SYSTEM ERROR] ${details.error}\x1b[0m\n`);
          setConnectionStatus("Error");
          return;
        }

        setConnectionStatus("Online");
        
        // Setup SSE connection
        if (eventSourceRef.current) {
          eventSourceRef.current.close();
        }

        const source = new EventSource(`/api/terminal/stream?sessionId=${sessionId}`);
        eventSourceRef.current = source;

        source.onmessage = (event) => {
          try {
            const parsed = JSON.parse(event.data);
            if (parsed.text) {
              setTerminalLogs((prev) => {
                const combined = prev + parsed.text;
                // Keep length caps
                return combined.length > 30000 ? combined.substring(combined.length - 20000) : combined;
              });
              // Keep matching changes in real-time
              fetchDashboardState();
            }
          } catch (e) {
            console.warn("Splitting SSE stream chunks transient error:", e);
          }
        };

        source.onerror = () => {
          setConnectionStatus("Offline / Retrying...");
        };

      } catch (e: any) {
        setTerminalLogs((prev) => prev + `\n\x1b[31m[CONNECTION ERROR] Server-Sent Events collapsed. Verify applet server state.\x1b[0m\n`);
        setConnectionStatus("Disconnected");
      }
    };

    connectTerminal();
    fetchDashboardState();
    fetchReportsList();

    // Regular interval state syncer
    const syncInterval = setInterval(() => {
      fetchDashboardState();
      fetchReportsList();
    }, 2500);

    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
      clearInterval(syncInterval);
    };
  }, [sessionId]);

  // Keep terminal scrolled down automatically
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [terminalLogs]);

  // Fetch real-time dashboard state from server
  const fetchDashboardState = async () => {
    if (!sessionId) return;
    try {
      const res = await fetch(`/api/dashboard?sessionId=${sessionId}`);
      if (res.ok) {
        const data = await res.json();
        setDashboardData(data);
      }
    } catch (e) {
      console.warn("Dashboard sync warning (retrying automatically):", e);
    }
  };

  // Fetch list of generated CSV files
  const fetchReportsList = async () => {
    if (!sessionId) return;
    try {
      const res = await fetch(`/api/reports/list?sessionId=${sessionId}`);
      if (res.ok) {
        const data = await res.json();
        setReportsList(data);
      }
    } catch (e) {
      console.warn("Reports index sync warning (retrying automatically):", e);
    }
  };

  // Secure download using browser Blob triggers to bypass iframe downloads block
  const downloadFileSecurely = async (filename: string) => {
    try {
      const res = await fetch(`/api/reports/download?file=${encodeURIComponent(filename)}&sessionId=${sessionId}`);
      if (!res.ok) {
        throw new Error("HTTP error " + res.status);
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.style.display = "none";
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Secure blob download failed. Trying fallback redirect:", err);
      window.open(`/api/reports/download?file=${encodeURIComponent(filename)}&sessionId=${sessionId}`, "_blank");
    }
  };

  // Open CSV report content directly inside a high-contrast parsed table viewer modal
  const openReportViewer = async (filename: string) => {
    setSelectedReportName(filename);
    setIsReportViewerOpen(true);
    setIsFetchingReport(true);
    setSelectedReportContent(null);
    try {
      const res = await fetch(`/api/reports/download?file=${encodeURIComponent(filename)}&sessionId=${sessionId}`);
      if (res.ok) {
        const text = await res.text();
        const parsedRows = text
          .split("\n")
          .map((line) => {
            return line.split(",").map((cell) => cell.replace(/^["']|["']$/g, "").trim());
          })
          .filter((row) => row.length > 0 && row.some((cell) => cell.length > 0));
        setSelectedReportContent(parsedRows);
      } else {
        setSelectedReportContent([["ERROR", "Unable to load spreadsheet data from API endpoint."]]);
      }
    } catch (err: any) {
      setSelectedReportContent([["ERROR", `Transmission Fault: ${err.message}`]]);
    } finally {
      setIsFetchingReport(false);
    }
  };

  // Post string lines into Python processes
  const sendInputToTerminal = async (customInput?: string) => {
    const textToSend = customInput !== undefined ? customInput : inputValue;
    if (!textToSend.trim()) return;

    if (customInput === undefined) {
      setInputValue("");
    }

    try {
      await fetch("/api/terminal/input", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, input: textToSend })
      });
      // Force instant updates
      setTimeout(() => {
        fetchDashboardState();
        fetchReportsList();
      }, 300);
    } catch (e) {
      console.warn("Post terminal command transaction delayed:", e);
    }
  };

  // Launch fresh career session with customized CEO profile details
  const startFreshGameWithProfile = async (customName: string, customContact: string, customCompany: string, customDifficulty: string) => {
    setTerminalLogs("");
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/terminal/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          sessionId, 
          reset: true, 
          name: customName, 
          contact: customContact, 
          companyName: customCompany, 
          difficulty: customDifficulty 
        })
      });
      await res.json();
      
      // Auto register first commands to ensure Python boots and updates the database sync files
      await sendInputToTerminal("1"); // triggers instant stats draw
      setTimeout(() => {
        fetchDashboardState();
        fetchReportsList();
        setIsRefreshing(false);
      }, 800);
    } catch (e) {
      console.warn("Custom session initialization delayed:", e);
      setIsRefreshing(false);
    }
  };

  // Reset/Restart corporate process helper
  const triggerNewGame = async () => {
    if (confirm("Would you like to reboot the corporate simulation system? This will clear active registers and let you config a brand new CEO account!")) {
      // Clear logs and show the customized Login Setup dialog!
      setTerminalLogs("");
      setIsLoginModalOpen(true);
    }
  };

  // Open Staff Hiring dialog with prefilled details
  const openHireModal = () => {
    const currentCount = dashboardData?.employees_list?.length || 0;
    const randomSuffix = Math.floor(10 + Math.random() * 90);
    setHireId(`EMP${currentCount + randomSuffix}`);
    setHireName("");
    setHireContact("");
    setHireRole("Junior Sales clerk");
    setHireSalary("450");
    setIsHireModalOpen(true);
  };

  // Submit employee hire transaction
  const handleHireEmployee = async (e: any) => {
    e.preventDefault();
    if (!hireId || !hireName || !hireContact || !hireRole || !hireSalary) {
      alert("Please enter all required specifications to secure this candidate.");
      return;
    }
    
    setIsRefreshing(true);
    try {
      // Single stdin command stream: choice 5, sub 1, ID, Name, Contact, Role, Daily salary Scale
      const inputChain = `5\n1\n${hireId}\n${hireName}\n${hireContact}\n${hireRole}\n${hireSalary}`;
      await sendInputToTerminal(inputChain);
      setTimeout(() => {
        fetchDashboardState();
        setIsHireModalOpen(false);
        setIsRefreshing(false);
      }, 1000);
    } catch (err) {
      console.warn("Hiring action transaction delayed:", err);
      setIsRefreshing(false);
    }
  };

  // Upgrade employee rating
  const handlePromoteEmployee = async (empId: string, bonusScore: number) => {
    setIsRefreshing(true);
    try {
      // Choice 5, sub 5, ID, score_delta
      const inputChain = `5\n5\n${empId}\n${bonusScore}`;
      await sendInputToTerminal(inputChain);
      setTimeout(() => {
        setPromotingEmpId(null);
        fetchDashboardState();
        setIsRefreshing(false);
      }, 1000);
    } catch (err) {
      console.warn("Promote transaction delayed:", err);
      setIsRefreshing(false);
    }
  };

  // Discharge active worker
  const handleFireEmployee = async (empId: string) => {
    setIsRefreshing(true);
    try {
      // Choice 5, sub 4, ID
      const inputChain = `5\n4\n${empId}`;
      await sendInputToTerminal(inputChain);
      setTimeout(() => {
        setFiringEmpId(null);
        fetchDashboardState();
        setIsRefreshing(false);
      }, 1000);
    } catch (err) {
      console.warn("Discharge transaction delayed:", err);
      setIsRefreshing(false);
    }
  };

  // Simulate next cycle cleanly
  const runNextDaySim = async () => {
    setIsRefreshing(true);
    await sendInputToTerminal("10"); // Next Day option matches Python main menu choice 10
    setTimeout(() => {
      setIsRefreshing(false);
    }, 1000);
  };

  const getProgressPercentage = () => {
    if (!dashboardData) return 10;
    const worth = dashboardData.financials?.net_worth || 50000;
    const currentLvl = dashboardData.player?.experience_level || 1;
    if (currentLvl === 4) return 100;
    const nextMilestone = currentLvl === 1 ? 100000 : currentLvl === 2 ? 200000 : 500000;
    const prevMilestone = currentLvl === 1 ? 0 : currentLvl === 2 ? 100000 : 200000;
    const num = worth - prevMilestone;
    const den = nextMilestone - prevMilestone;
    return Math.min(100, Math.max(10, (num / den) * 100));
  };

  const getNextMilestoneGoal = () => {
    if (!dashboardData) return "₹100,000";
    const currentLvl = dashboardData.player?.experience_level || 1;
    if (currentLvl === 4) return "Completed Tycoon";
    return currentLvl === 1 ? "₹100,000" : currentLvl === 2 ? "₹200,000" : "₹500,000";
  };

  return (
    <div id="tycoon-app-workspace" className={`h-screen w-screen bg-t-bg text-t-text antialiased flex flex-col overflow-hidden font-sans transition-all duration-300 ${theme}`}>
      {/* High Density Top Banner */}
      <header className="h-16 border-b border-t-border flex items-center justify-between px-3 sm:px-6 bg-t-card shrink-0 z-50 shadow-sm transition-colors duration-350">
        <div className="flex items-center gap-2 sm:gap-4 overflow-hidden">
          {/* Active Sidebar Toggle Menu button */}
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 rounded-xl bg-t-bg border border-t-border hover:bg-t-accent-dim text-t-accent hover:opacity-90 transition-all focus:outline-none shrink-0 cursor-pointer"
            title={isSidebarOpen ? "Hide Navigation Sidebar" : "Show Navigation Sidebar"}
          >
            <Menu size={16} />
          </button>

          <div 
            onClick={() => setIsProfileModalOpen(true)}
            className="cursor-pointer hover:bg-t-bg/60 p-1.5 rounded-lg transition-all hidden xs:block truncate shrink-0 max-w-[150px] sm:max-w-none"
            title="View Company Registry & Profiles"
          >
            <div className="header-label">Company Profile</div>
            <div className="font-bold text-sm sm:text-base leading-tight italic text-t-text flex items-center gap-1.5">
              {dashboardData?.player?.company_name?.toUpperCase() || "ZENITH LOGISTICS"}
              <span className="text-[9px] font-normal text-t-accent font-mono hidden md:inline">● LIVE</span>
            </div>
          </div>
          <div className="h-8 w-px bg-t-border hidden sm:block shrink-0"></div>
          
          <div className="flex gap-4 sm:gap-6 overflow-hidden select-none">
            <div onClick={() => setIsProfileModalOpen(true)} className="cursor-pointer hover:opacity-80 transition-all">
              <div className="header-label">Net Worth</div>
              <div className="stat-value text-xs sm:text-sm font-bold truncate">
                ₹{(dashboardData?.financials?.net_worth || 50000).toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </div>
            </div>
            <div onClick={() => setIsProfileModalOpen(true)} className="cursor-pointer hover:opacity-80 transition-all">
              <div className="header-label">Cash Liquid</div>
              <div className="stat-value text-xs sm:text-sm font-bold text-t-accent truncate">
                ₹{(dashboardData?.financials?.cash || 50000).toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          {/* Settings gear trigger button */}
          <button
            onClick={() => setIsSettingsModalOpen(true)}
            className="p-2 rounded-xl bg-t-bg border border-t-border hover:bg-t-accent-dim text-t-muted hover:text-t-accent transition-all focus:outline-none shrink-0 cursor-pointer"
            title="Open Interactive Settings Panel & Theme Controls"
          >
            <SettingsIcon size={16} />
          </button>

          {/* Dedicated Play / Simulator Console button */}
          <button
            onClick={() => setIsGameModalOpen(true)}
            className="bg-t-accent hover:opacity-95 text-white dark:text-black text-xs font-semibold px-3.5 py-2.5 rounded-xl flex items-center gap-1.5 transition-all shadow-[0_0_15px_rgba(34,197,94,0.15)] hover:shadow-[0_0_20px_rgba(34,197,94,0.3)] cursor-pointer"
            title="Open Interactive Tycoon Controller Console"
          >
            <Gamepad size={14} className="animate-bounce" />
            <span className="hidden xs:inline font-semibold">Play Console</span>
          </button>

          <div 
            onClick={() => setIsProfileModalOpen(true)}
            className="flex items-center gap-2.5 cursor-pointer hover:bg-t-bg/60 p-1.5 rounded-lg transition-all"
            title="Open Executive Profiles"
          >
            <div className="text-right hidden sm:block">
              <div className="header-label text-t-text font-medium mb-0">{dashboardData?.player?.name || "Tycoon Mogul"}</div>
              <div className="text-[9px] opacity-50 font-mono">
                LVL {dashboardData?.player?.experience_level || 1} // ID: 0x{sessionId ? sessionId.slice(-3).toUpperCase() : "101"}
              </div>
            </div>
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-t-accent-dim border border-t-accent/50 flex items-center justify-center font-bold text-xs sm:text-sm text-t-accent font-mono shrink-0">
              <User size={14} />
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Horizontal Pill Tab Navigation */}
      <div className="flex md:hidden bg-t-card border-b border-t-border p-2 overflow-x-auto whitespace-nowrap gap-1.5 shrink-0">
        <button
          onClick={() => setActiveTab("overview")}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${activeTab === "overview" ? "bg-t-accent text-white dark:text-black shadow-sm" : "text-t-muted hover:text-t-text"}`}
        >
          📂 Stats
        </button>
        <button
          onClick={() => { setActiveTab("catalog"); fetchDashboardState(); }}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${activeTab === "catalog" ? "bg-t-accent text-white dark:text-black shadow-sm" : "text-t-muted hover:text-t-text"}`}
        >
          📦 Catalog
        </button>
        <button
          onClick={() => { setActiveTab("staff"); fetchDashboardState(); }}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${activeTab === "staff" ? "bg-t-accent text-white dark:text-black shadow-sm" : "text-t-muted hover:text-t-text"}`}
        >
          👥 Hires
        </button>
        <button
          onClick={() => { setActiveTab("funding"); fetchDashboardState(); }}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${activeTab === "funding" ? "bg-t-accent text-white dark:text-black shadow-sm" : "text-t-muted hover:text-t-text"}`}
        >
          💰 Financials
        </button>
        <button
          onClick={() => { setActiveTab("downloads"); fetchReportsList(); }}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${activeTab === "downloads" ? "bg-t-accent text-white dark:text-black shadow-sm" : "text-t-muted hover:text-t-text"}`}
        >
          📝 CSV ({reportsList.length})
        </button>
      </div>

      <main className="flex-1 flex overflow-hidden relative">
        {/* Mobile menu backdrop overlay */}
        <AnimatePresence>
          {isSidebarOpen && (
            <div 
              onClick={() => setIsSidebarOpen(false)}
              className="md:hidden fixed inset-0 bg-black/75 backdrop-blur-sm z-30"
            />
          )}
        </AnimatePresence>

        {/* Navigation Sidebar */}
        <nav 
          className={`bg-t-card border-r border-t-border p-4 flex flex-col gap-1.5 shrink-0 z-40 transition-all duration-300 md:translate-x-0
            ${isSidebarOpen ? "translate-x-0 w-56" : "-translate-x-full md:w-0 md:p-0 md:border-0 overflow-hidden"} 
            absolute md:static top-0 bottom-0 left-0 h-full shadow-sm`}
        >
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-t-border md:hidden">
            <span className="text-xs font-mono font-bold text-t-accent">NAVIGATION</span>
            <button 
              onClick={() => setIsSidebarOpen(false)}
              className="p-1.5 hover:bg-t-bg rounded-lg text-t-muted cursor-pointer transition-colors"
            >
              <X size={14} />
            </button>
          </div>

          <button
            onClick={() => { setActiveTab("overview"); if (window.innerWidth < 768) setIsSidebarOpen(false); }}
            className={`sidebar-btn ${activeTab === "overview" ? "active" : ""}`}
          >
            <span>📂</span> Overview
          </button>
          <button
            onClick={() => { setActiveTab("catalog"); fetchDashboardState(); if (window.innerWidth < 768) setIsSidebarOpen(false); }}
            className={`sidebar-btn ${activeTab === "catalog" ? "active" : ""}`}
          >
            <span>📦</span> Stock & SKUs
          </button>
          <button
            onClick={() => { setActiveTab("staff"); fetchDashboardState(); if (window.innerWidth < 768) setIsSidebarOpen(false); }}
            className={`sidebar-btn ${activeTab === "staff" ? "active" : ""}`}
          >
            <span>👥</span> Hires & Payroll
          </button>
          <button
            onClick={() => { setActiveTab("funding"); fetchDashboardState(); if (window.innerWidth < 768) setIsSidebarOpen(false); }}
            className={`sidebar-btn ${activeTab === "funding" ? "active" : ""}`}
          >
            <span>💰</span> Debt & Yields
          </button>
          <button
            onClick={() => { setActiveTab("downloads"); fetchReportsList(); if (window.innerWidth < 768) setIsSidebarOpen(false); }}
            className={`sidebar-btn ${activeTab === "downloads" ? "active" : ""}`}
          >
            <span>📝</span> CSV Audits
          </button>

          {/* Quick interactive floating controller shortcuts in sidebar */}
          <div className="mt-4 p-3 bg-t-bg/50 border border-t-border rounded-xl space-y-2 select-none">
            <div className="text-[10px] font-mono font-bold text-t-accent flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              Active Engine
            </div>
            <p className="text-[10px] text-t-muted leading-relaxed">
              Click below to spawn the vintage game simulator popup:
            </p>
            <button
              onClick={() => { setIsGameModalOpen(true); if (window.innerWidth < 768) setIsSidebarOpen(false); }}
              className="w-full bg-t-accent hover:opacity-95 text-white dark:text-black py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
            >
              <Gamepad size={12} /> Play Tycoon Sim
            </button>
          </div>

          <div className="mt-auto border-t border-t-border pt-4 space-y-1">
            <button
              onClick={() => { setIsLoginModalOpen(true); if (window.innerWidth < 768) setIsSidebarOpen(false); }}
              className="sidebar-btn hover:text-cyan-400 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <span>🔑</span> Sign In / CEO Login
            </button>
            <button
              onClick={() => { sendInputToTerminal("11"); if (window.innerWidth < 768) setIsSidebarOpen(false); }}
              className="sidebar-btn hover:text-emerald-400 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <span>💾</span> Save Progress
            </button>
            <button
              onClick={() => { triggerNewGame(); if (window.innerWidth < 768) setIsSidebarOpen(false); }}
              className="sidebar-btn hover:text-rose-400 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <span>🚪</span> Reset Game
            </button>
          </div>
        </nav>

        {/* Content Section & Full-Width Data Viewport */}
        <section className="flex-1 p-3 sm:p-4 lg:p-6 overflow-hidden flex flex-col h-full bg-t-bg">
          
          <div id="dashboard-section" className="flex-1 flex flex-col glass rounded-lg overflow-hidden h-full z-10">
            {/* View selectors (TABS) */}
            <div className="bg-t-bg border-b border-t-border p-2 flex flex-wrap gap-1 items-center shrink-0">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-t-muted px-2.5 border-r border-t-border mr-1 hidden sm:inline">
                DATAFRAME VIEWPORT
              </span>
              <button
                onClick={() => setActiveTab("overview")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${activeTab === "overview" ? "bg-t-accent text-white dark:text-black shadow-sm" : "text-t-muted hover:text-t-text"}`}
              >
                📂 Overview
              </button>
              <button
                onClick={() => { setActiveTab("catalog"); fetchDashboardState(); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${activeTab === "catalog" ? "bg-t-accent text-white dark:text-black shadow-sm" : "text-t-muted hover:text-t-text"}`}
              >
                🏢 Stock & SKUs
              </button>
            <button
              onClick={() => { setActiveTab("staff"); fetchDashboardState(); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${activeTab === "staff" ? "bg-t-accent text-white dark:text-black shadow-sm" : "text-t-muted hover:text-t-text"}`}
            >
              👥 Hires & Payroll
            </button>
            <button
              onClick={() => { setActiveTab("funding"); fetchDashboardState(); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${activeTab === "funding" ? "bg-t-accent text-white dark:text-black shadow-sm" : "text-t-muted hover:text-t-text"}`}
            >
              💰 Debt & Yields
            </button>
            <button
              onClick={() => { setActiveTab("downloads"); fetchReportsList(); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${activeTab === "downloads" ? "bg-t-accent text-white dark:text-black shadow-sm" : "text-t-muted hover:text-t-text"}`}
            >
              📝 CSV Audits ({reportsList.length})
            </button>
          </div>

          {/* Dynamic View container */}
          <div className="flex-1 p-5 overflow-y-auto bg-t-card text-t-text transition-all duration-300">
            <AnimatePresence mode="wait">
              
              {/* TAB 1: OVERVIEW & KEY FINANCIALS */}
              {activeTab === "overview" && (
                <motion.div
                  key="tab-overview"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-6"
                >
                  {/* Glowing Game Modal Guide Card */}
                  <div className="bg-gradient-to-r from-emerald-950/30 via-green-950/15 to-transparent border border-[#2D2F36] p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-[0_0_15px_rgba(34,197,94,0.04)]">
                    <div className="space-y-1">
                      <div className="text-[10px] uppercase font-bold text-[#22C55E] tracking-widest font-mono flex items-center gap-1.5">
                        <Gamepad size={12} className="animate-pulse" />
                        Interactive Business Tycoon Simulator
                      </div>
                      <h4 className="text-sm font-bold text-white">
                        Launch Python OOP Engine Terminal
                      </h4>
                      <p className="text-xs text-zinc-400 leading-relaxed max-w-xl">
                        The vintage console has been decoupled into an elegant popup container to keep your core display clean. Open the controller anytime to restock products, manage payroll, deal with loans, or sleep to end day cycles!
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2 shrink-0">
                      <button
                        onClick={() => setIsGameModalOpen(true)}
                        className="bg-[#22C55E] hover:bg-green-500 text-black text-xs font-bold px-4 py-2.5 rounded-lg flex items-center gap-1.5 transition-all shadow-[0_0_12px_rgba(34,197,94,0.3)] shrink-0 cursor-pointer"
                      >
                        <Gamepad size={14} /> Open simulator
                      </button>
                      <button
                        onClick={() => setIsProfileModalOpen(true)}
                        className="bg-zinc-900 border border-[#2D2F36] hover:bg-[#1C1D24] text-white text-xs font-bold px-4 py-2.5 rounded-lg flex items-center gap-1.5 transition-all shrink-0 cursor-pointer"
                      >
                        <User size={14} /> View Profiles
                      </button>
                    </div>
                  </div>

                  {/* Executive Profile Card */}
                  <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-2xl flex flex-wrap items-center justify-between gap-6">
                    <div className="space-y-1">
                      <div className="text-[10px] font-mono uppercase font-bold text-slate-500 tracking-wider">
                        Active Corporation Entity
                      </div>
                      <div className="text-xl font-bold text-white flex items-center gap-2">
                        {dashboardData?.player?.company_name || "Zenith Solutions"}
                        <span className="text-xs font-normal text-emerald-400 bg-emerald-500/10 border border-emerald-500/15 px-2 py-0.5 rounded-full">
                          Day {dashboardData?.day || 1}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">
                        CEO / Founder: <span className="text-slate-200 font-medium">{dashboardData?.player?.name || "Tycoon Mogul"}</span> | Email: <span className="font-mono text-slate-300">{dashboardData?.player?.contact}</span>
                      </p>
                    </div>

                    <div className="flex gap-2 bg-slate-950/50 border border-slate-850 p-3 rounded-xl">
                      <div className="space-y-0.5 text-right pl-3 pr-4 border-r border-slate-850">
                        <div className="text-[9px] font-mono text-slate-500 uppercase">Cash Reserve</div>
                        <div className="text-base font-bold text-emerald-400 font-mono">
                          ₹{(dashboardData?.financials?.cash || 50000).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                      </div>
                      <div className="space-y-0.5 text-right pl-4 pr-2">
                        <div className="text-[9px] font-mono text-slate-500 uppercase">Valuation worth</div>
                        <div className="text-base font-bold text-amber-500 font-mono">
                          ₹{(dashboardData?.financials?.net_worth || 50000).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Financial Asset Distribution Bento-Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    
                    <div className="bg-slate-900/30 border border-slate-850/60 p-4.5 rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-400">Cash Assets</span>
                        <DollarSign size={14} className="text-emerald-400" />
                      </div>
                      <div className="text-lg font-bold font-mono text-white">
                        ₹{(dashboardData?.financials?.cash || 50000).toLocaleString()}
                      </div>
                      <p className="text-[10px] text-slate-500">
                        Highly liquid corporate reserves.
                      </p>
                    </div>

                    <div className="bg-slate-900/30 border border-slate-850/60 p-4.5 rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-400">Stock Assets</span>
                        <Box size={14} className="text-sky-400" />
                      </div>
                      <div className="text-lg font-bold font-mono text-white">
                        ₹{(dashboardData?.financials?.inventory_valuation || 0).toLocaleString()}
                      </div>
                      <p className="text-[10px] text-slate-500">
                        Total cost basis of inventory.
                      </p>
                    </div>

                    <div className="bg-slate-900/30 border border-slate-850/60 p-4.5 rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-400">Investments</span>
                        <TrendingUp size={14} className="text-indigo-400" />
                      </div>
                      <div className="text-lg font-bold font-mono text-white">
                        ₹{(dashboardData?.financials?.investments_valuation || 0).toLocaleString()}
                      </div>
                      <p className="text-[10px] text-slate-500">
                        Value locked in yield portfolios.
                      </p>
                    </div>

                    <div className="bg-slate-900/30 border border-slate-850/60 p-4.5 rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-400">Liabilities</span>
                        <Percent size={14} className="text-rose-400" />
                      </div>
                      <div className="text-lg font-bold font-mono text-white">
                        ₹{(dashboardData?.financials?.debts_outstanding || 0).toLocaleString()}
                      </div>
                      <p className="text-[10px] text-slate-500">
                        Total active outstanding debt.
                      </p>
                    </div>

                  </div>

                  {/* Corporate physical footprint */}
                  <div className="bg-slate-900/20 border border-slate-850 rounded-xl p-5 space-y-3">
                    <h3 className="text-xs font-mono font-bold tracking-wider text-slate-400 uppercase flex items-center gap-1.5 border-b border-slate-850/50 pb-2">
                      <Building size={14} className="text-slate-400" />
                      Corporate Footprint & Offices (Branches: {dashboardData?.branches?.length || 1})
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {(dashboardData?.branches || ["Main Headquarters"]).map((branch: string, sidx: number) => (
                        <div key={sidx} className="bg-slate-900/60 border border-slate-850 p-3.5 rounded-lg flex items-center gap-2.5">
                          <div className="text-emerald-500 bg-emerald-500/10 p-1.5 rounded-md border border-emerald-500/20 text-xs font-mono font-bold">
                            #{sidx + 1}
                          </div>
                          <div className="truncate">
                            <div className="text-xs font-bold text-white truncate">{branch}</div>
                            <div className="text-[9px] text-slate-500">Retail Flagship</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Dynamic Global Corporate Leaderboard */}
                  <div className="bg-slate-900/20 border border-slate-850 rounded-xl p-5 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-850/50 pb-2">
                      <h3 className="text-xs font-mono font-bold tracking-wider text-slate-400 uppercase flex items-center gap-1.5">
                        <Award size={14} className="text-amber-500" />
                        Global Corporate Leaderboard (Net Worth Ranking)
                      </h3>
                      <span className="text-[10px] font-mono text-amber-500 font-bold bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full">
                        Compete with Rivals
                      </span>
                    </div>
                    <div className="space-y-2">
                      {dashboardData?.companies_ranking ? (
                        dashboardData.companies_ranking.map((comp: any, idx: number) => {
                          const isPlayer = comp.type === "Player";
                          return (
                            <div 
                              key={idx} 
                              className={`p-3.5 rounded-xl border flex flex-col xs:flex-row items-start xs:items-center justify-between gap-3 transition-all ${
                                isPlayer 
                                  ? "bg-emerald-500/10 border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.05)]" 
                                  : "bg-slate-900/40 border-slate-850/80"
                              }`}
                            >
                              <div className="flex items-center gap-3 w-full xs:w-auto">
                                <span className={`text-[11px] font-mono font-bold text-center w-6 h-6 rounded-full flex items-center justify-center border shrink-0 ${
                                  idx === 0 
                                    ? "bg-amber-500/20 border-amber-500/40 text-amber-400" 
                                    : idx === 1 
                                      ? "bg-slate-400/20 border-slate-400/30 text-slate-300" 
                                      : "bg-slate-800/40 border-slate-850 text-slate-400"
                                }`}>
                                  {idx + 1}
                                </span>
                                <div className="truncate">
                                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                                    <span className="truncate">{comp.company_name}</span>
                                    {isPlayer && (
                                      <span className="bg-emerald-500 text-black text-[8px] font-bold px-1.5 py-0.5 rounded font-mono uppercase">
                                        YOU
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[9px] text-slate-500">
                                    CEO: {comp.owner_name} • Store branches: {comp.branches_count}
                                  </div>
                                </div>
                              </div>
                              <div className="text-right w-full xs:w-auto flex xs:justify-between xs:flex-col justify-between items-center xs:items-end">
                                <span className="text-[10px] text-slate-500 xs:hidden">Net Valuation</span>
                                <div className="text-xs font-bold font-mono text-emerald-400 flex items-center gap-1.5">
                                  ₹{comp.net_worth.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                                </div>
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <div className="text-xs text-slate-500 italic text-center py-4">
                          No leaderboard rankings synchronized yet. Open the Play console to activate dynamic simulation rounds.
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Corporate Rules & Stat utilities Box */}
                  <div className="bg-gradient-to-br from-slate-950 to-slate-900 border border-slate-850/60 rounded-xl p-5 flex flex-wrap gap-6 items-center justify-between">
                    <div className="space-y-1 max-w-md">
                      <div className="text-[10px] text-amber-500 font-mono font-bold uppercase tracking-wider flex items-center gap-1">
                        <BookOpen size={11} />
                        Active Corporate Directives
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed italic">
                        "{dashboardData ? BUSINESS_RULES[Math.min(dashboardData.player?.experience_level - 1, 3)] : "Keep inventory rolling to grow capital."}"
                      </p>
                    </div>

                    <div className="flex items-center gap-6 text-right">
                      <div className="space-y-0.5">
                        <div className="text-[9px] font-mono text-slate-500 uppercase">Taxes bracket</div>
                        <div className="text-sm font-bold text-rose-400 font-mono">
                          {dashboardData?.financials?.tax_bracket_percentage || 5.0}% Flat
                        </div>
                      </div>
                      <div className="space-y-0.5">
                        <div className="text-[9px] font-mono text-slate-500 uppercase">Distinct SKUs</div>
                        <div className="text-sm font-bold text-white font-mono">
                          {dashboardData?.products_count || 3} items
                        </div>
                      </div>
                    </div>
                  </div>

                </motion.div>
              )}

              {/* TAB 2: PRODUCTS CATALOG & WAREHOUSES */}
              {activeTab === "catalog" && (
                <motion.div
                  key="tab-catalog"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between border-b border-slate-900 pb-3">
                    <div>
                      <h2 className="text-sm font-bold text-white tracking-wider flex items-center gap-1.5 uppercase font-mono">
                        <Box size={16} className="text-sky-400" />
                        Commercial Catalog & Stock Levels
                      </h2>
                      <p className="text-xs text-slate-400">
                        Review product margins, purchase unit inventory and track product categories.
                      </p>
                    </div>
                    {/* Unique Categories Set Banner */}
                    <div className="bg-sky-500/10 border border-sky-500/20 text-sky-450 text-[10px] font-mono px-3 py-1 rounded-full">
                      Categories: {[...new Set((dashboardData?.products_list || []).map((p: any) => p.category))].join(", ") || "Stationery"}
                    </div>
                  </div>

                  {/* Stock table */}
                  <div className="bg-slate-950/40 border border-slate-900 rounded-xl overflow-hidden">
                    <table className="w-full border-collapse text-left text-xs font-sans">
                      <thead className="bg-slate-950 border-b border-slate-900 text-slate-400 font-mono font-bold">
                        <tr>
                          <th className="px-4 py-3">ID</th>
                          <th className="px-4 py-3">Product Name</th>
                          <th className="px-4 py-3">Category</th>
                          <th className="px-4 py-3 text-right">Cost (Cost base)</th>
                          <th className="px-4 py-3 text-right">Retail price</th>
                          <th className="px-4 py-3 text-right">Margin / profit</th>
                          <th className="px-4 py-3 text-center">Stock</th>
                          <th className="px-4 py-3 text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-900 text-slate-300">
                        {(dashboardData?.products_list || []).map((p: any) => {
                          const isLow = p.quantity <= 5;
                          const isOut = p.quantity === 0;
                          return (
                            <tr key={p.id} className="hover:bg-slate-900/30 transition-all">
                              <td className="px-4 py-3 pl-4 font-mono font-bold text-slate-500">{p.id}</td>
                              <td className="px-4 py-3 font-semibold text-white">{p.name}</td>
                              <td className="px-4 py-3">
                                <span className="bg-slate-900 text-slate-400 px-2 py-0.5 rounded-md border border-slate-850 text-[10px]">
                                  {p.category}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-right font-mono">₹{p.cost_price?.toFixed(2)}</td>
                              <td className="px-4 py-3 text-right font-mono text-emerald-400">₹{p.selling_price?.toFixed(2)}</td>
                              <td className="px-4 py-3 text-right font-mono text-cyan-400">
                                ₹{p.profit_margin?.toFixed(2)}
                              </td>
                              <td className="px-4 py-3 text-center font-mono font-bold text-white">
                                {p.quantity}
                              </td>
                              <td className="px-4 py-3 text-center">
                                <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold font-sans ${isOut ? "bg-rose-500/10 text-rose-400 border border-rose-500/20" : isLow ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"}`}>
                                  {isOut ? "OUT OF STOCK" : isLow ? "LOW STOCK" : "OK"}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Stock & Inventory Tutorial and Guidance Center */}
                  <div className="bg-t-card border border-t-border rounded-2xl p-6 space-y-6 shadow-md">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-t-border/60">
                      <div className="flex items-center gap-2">
                        <div className="p-2 rounded-lg bg-sky-500/10 text-sky-400 shrink-0">
                          <Box size={20} />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-t-text uppercase tracking-wider font-mono flex items-center gap-1.5">
                            📦 Stock & Inventory Help Desk
                          </h3>
                          <p className="text-[11px] text-t-muted">
                            Learn why stock is important and how to manage inventory levels.
                          </p>
                        </div>
                      </div>

                      {/* Language Selection Tab buttons */}
                      <div className="flex bg-t-bg rounded-xl p-1 border border-t-border gap-1 select-none shrink-0 self-start sm:self-auto">
                        <button
                          type="button"
                          onClick={() => setGuideLanguage("hindi")}
                          className={`text-xs font-medium font-sans px-3 py-1.5 rounded-lg transition-all cursor-pointer ${guideLanguage === "hindi" ? "bg-t-accent text-white dark:text-black font-semibold shadow-sm" : "text-t-muted hover:text-t-text"}`}
                        >
                          🇮🇳 हिन्दी गाइड
                        </button>
                        <button
                          type="button"
                          onClick={() => setGuideLanguage("english")}
                          className={`text-xs font-medium font-sans px-3 py-1.5 rounded-lg transition-all cursor-pointer ${guideLanguage === "english" ? "bg-t-accent text-white dark:text-black font-semibold shadow-sm" : "text-t-muted hover:text-t-text"}`}
                        >
                          🇬🇧 English Guide
                        </button>
                      </div>
                    </div>

                    {/* Dynamic Language Content Container */}
                    <div className="space-y-4">
                      {guideLanguage === "hindi" ? (
                        /* Hindi Tutorial Panel */
                        <div className="space-y-4 text-left animate-fadeIn">
                          {/* Conceptual Explanation */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-slate-950/40 p-4.5 rounded-xl border border-slate-900/60 space-y-1.5">
                              <h5 className="text-[11px] font-bold text-sky-400 font-mono uppercase tracking-wider">
                                ❓ स्टॉक क्या है और इसे क्यों बनाया गया है?
                              </h5>
                              <p className="text-xs text-t-muted leading-relaxed font-sans">
                                स्टॉक यानी **इन्वेंटरी (Inventory)** आपके व्यापार की रीढ़ की हड्डी है। आप थोक (Wholesale) दरों पर उत्पादों को खरीदते हैं और ग्राहक उन्हें ऊंचे खुदरा मूल्य पर खरीदते हैं। खरीद एवं बिक्री कीमतों के बीच का अंतर ही आपका असली **मुनाफ़ा (Profit Margin)** होता है।
                              </p>
                            </div>
                            <div className="bg-slate-950/40 p-4.5 rounded-xl border border-slate-900/60 space-y-1.5">
                              <h5 className="text-[11px] font-bold text-rose-400 font-mono uppercase tracking-wider">
                                ⚠️ रिस्टॉक (Restock) करना क्यों जरूरी है?
                              </h5>
                              <p className="text-xs text-t-muted leading-relaxed font-sans">
                                यदि किसी उत्पाद का स्टॉक **0 (Out of Stock)** हो जाता है, तो दैनिक रूप से आने वाले ग्राहक उसे नहीं खरीद पाएंगे और वे खाली हाथ लौट जाएंगे। इससे आपको होने वाली दैनिक बिक्री बंद हो जाएगी और आपकी आय शून्य हो जाएगी! कमाई जारी रखने के लिए समय पर स्टॉक भरना ज़रूरी होता है।
                              </p>
                            </div>
                          </div>

                          {/* How-To-Guide List */}
                          <div className="bg-t-bg/40 p-5 rounded-xl border border-t-border/50 space-y-3">
                            <h4 className="text-xs font-bold text-t-accent uppercase tracking-wider font-mono">
                              🛒 CLI टर्मिनल से सामान (Stock) कैसे खरीदें?
                            </h4>
                            <ul className="space-y-3 text-xs text-t-muted leading-relaxed font-sans">
                              <li className="flex gap-2.5 items-start">
                                <span className="text-t-accent font-mono font-bold bg-t-accent/10 w-5 h-5 flex items-center justify-center rounded-full shrink-0">1.</span>
                                <span>नीचे दिए गए <strong>"Open Inventory Console"</strong> बटन पर क्लिक करें। इससे रेट्रो सिम्युलेटर कंसोल ओपन हो जाएगा।</span>
                              </li>
                              <li className="flex gap-2.5 items-start">
                                <span className="text-t-accent font-mono font-bold bg-t-accent/10 w-5 h-5 flex items-center justify-center rounded-full shrink-0">2.</span>
                                <span>इनपुट बॉक्स में <code className="bg-black text-[10px] px-1.5 py-0.5 rounded font-mono text-t-accent">mogul@engine:~$</code> नंबर <code className="text-white font-mono font-bold">4</code> टाइप करें और <strong>Enter/EXECUTE</strong> दबाएं।</span>
                              </li>
                              <li className="flex gap-2.5 items-start">
                                <span className="text-t-accent font-mono font-bold bg-t-accent/10 w-5 h-5 flex items-center justify-center rounded-full shrink-0">3.</span>
                                <span>कंसोल आपसे उत्पाद का <strong>Product Index (ID)</strong> पूछेगा। जैसे: Notebooks के लिए <code className="text-white font-mono font-bold">1</code>, Laser Pens के लिए <code className="text-white font-mono font-bold">2</code> आदि टाइप करें।</span>
                              </li>
                              <li className="flex gap-2.5 items-start">
                                <span className="text-t-accent font-mono font-bold bg-t-accent/10 w-5 h-5 flex items-center justify-center rounded-full shrink-0">4.</span>
                                <span>इसके बाद, जितनी संख्या (Quantity) आप थोक में मंगवाना चाहते हैं (जैसे <code className="text-white font-mono font-bold">100</code>), वह टाइप करके <span className="text-t-accent font-mono font-bold">EXECUTE</span> करें।</span>
                              </li>
                              <li className="flex gap-2.5 items-start">
                                <span className="text-t-accent font-mono font-bold bg-t-accent/10 w-5 h-5 flex items-center justify-center rounded-full shrink-0">5.</span>
                                <span>सिस्टम आपके वर्तमान कैश बैलेंस में से थोक कीमत (Cost Price * Volume) घटाकर नया स्टॉक तुरंत जोड़ देगा।</span>
                              </li>
                            </ul>
                          </div>
                        </div>
                      ) : (
                        /* English Tutorial Panel */
                        <div className="space-y-4 text-left animate-fadeIn">
                          {/* Conceptual Explanation */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-slate-950/40 p-4.5 rounded-xl border border-slate-900/60 space-y-1.5">
                              <h5 className="text-[11px] font-bold text-sky-400 font-mono uppercase tracking-wider">
                                ❓ What is Stock and why does it exist?
                              </h5>
                              <p className="text-xs text-t-muted leading-relaxed font-sans">
                                Stock (or Inventory) represents the physical product assets your store owns. You acquire items at low wholesale **Cost Prices** and sell them at high **Retail Prices** to generate **Profit Margins**.
                              </p>
                            </div>
                            <div className="bg-slate-950/40 p-4.5 rounded-xl border border-slate-900/60 space-y-1.5">
                              <h5 className="text-[11px] font-bold text-rose-400 font-mono uppercase tracking-wider">
                                ⚠️ Why is Restocking absolutely mandatory?
                              </h5>
                              <p className="text-xs text-t-muted leading-relaxed font-sans">
                                When a product goes **Out of Stock (Quantity = 0)**, coming customers won't be able to purchase those items. This completely stops your daily revenue streams on that item and leaks potential profits! Keeping catalog levels optimized triggers constant cash returns.
                              </p>
                            </div>
                          </div>

                          {/* How-To-Guide List */}
                          <div className="bg-t-bg/40 p-5 rounded-xl border border-t-border/50 space-y-3">
                            <h4 className="text-xs font-bold text-t-accent uppercase tracking-wider font-mono">
                              🛒 Step-by-Step: How to buy items using the Console
                            </h4>
                            <ul className="space-y-3 text-xs text-t-muted leading-relaxed font-sans">
                              <li className="flex gap-2.5 items-start">
                                <span className="text-t-accent font-mono font-bold bg-t-accent/10 w-5 h-5 flex items-center justify-center rounded-full shrink-0">1.</span>
                                <span>Click the <strong>"Open Inventory Console"</strong> button below to raise the custom simulated CRT console dialog frame.</span>
                              </li>
                              <li className="flex gap-2.5 items-start">
                                <span className="text-t-accent font-mono font-bold bg-t-accent/10 w-5 h-5 flex items-center justify-center rounded-full shrink-0">2.</span>
                                <span>Input the key command index <code className="text-white font-mono font-bold">4</code> and press <strong>Enter/EXECUTE</strong> to launch the restock wizard.</span>
                              </li>
                              <li className="flex gap-2.5 items-start">
                                <span className="text-t-accent font-mono font-bold bg-t-accent/10 w-5 h-5 flex items-center justify-center rounded-full shrink-0">3.</span>
                                <span>Select target **Product Index (ID)** (e.g. key in <code className="text-white font-mono font-bold">1</code> for Notebooks, <code className="text-white font-mono font-bold">2</code> for Laser Ballpoints, etc.).</span>
                              </li>
                              <li className="flex gap-2.5 items-start">
                                <span className="text-t-accent font-mono font-bold bg-t-accent/10 w-5 h-5 flex items-center justify-center rounded-full shrink-0">4.</span>
                                <span>Provide raw order quantities (e.g. <code className="text-white font-mono font-bold">100</code>) and trigger submission parameters.</span>
                              </li>
                              <li className="flex gap-2.5 items-start">
                                <span className="text-t-accent font-mono font-bold bg-t-accent/10 w-5 h-5 flex items-center justify-center rounded-full shrink-0">5.</span>
                                <span>The server immediately deducts (Cost Price * Volume) from liquid corporate cash and adjusts live catalog stocks upward.</span>
                              </li>
                            </ul>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Launch Row */}
                    <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-t-border/50 justify-between items-center bg-t-bg/20 p-4 rounded-xl">
                      <div className="text-left space-y-0.5">
                        <div className="text-xs font-bold text-t-text">Ready to restock your store?</div>
                        <p className="text-[10px] text-t-muted max-w-lg leading-relaxed">
                          Launches interactive restock controls directly. Ensures your customer base never goes home empty-handed.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          sendInputToTerminal("4");
                          setIsGameModalOpen(true);
                        }}
                        className="bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold px-5 py-3 rounded-xl flex items-center gap-2.5 transition-all shadow-md uppercase tracking-wider font-mono cursor-pointer shrink-0"
                      >
                        <TerminalIcon size={15} /> Open Inventory Console (Option 4)
                      </button>
                    </div>
                  </div>

                </motion.div>
              )}

              {/* TAB 3: CORPORATE STAFF */}
              {activeTab === "staff" && (
                <motion.div
                  key="tab-staff"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-t-border pb-4 gap-3">
                    <div>
                      <h2 className="text-sm font-bold text-t-text tracking-wider flex items-center gap-1.5 uppercase font-mono">
                        <Users size={16} className="text-t-accent" />
                        Human Resources & Active Hires
                      </h2>
                      <p className="text-xs text-t-muted">
                        Hire clerks, manage payroll wage sheets, promote performance, or trigger bonuses.
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-t-muted font-mono whitespace-nowrap">
                        Staff size: <span className="text-t-text font-bold">{dashboardData?.employees_list?.length || 0}</span>
                      </span>
                      <button
                        onClick={openHireModal}
                        className="bg-t-accent hover:opacity-90 text-white dark:text-black text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all shadow-[0_0_12px_rgba(34,197,94,0.15)] cursor-pointer shrink-0 uppercase tracking-wide font-mono"
                      >
                        <UserPlus size={13} /> Hire New Staff
                      </button>
                    </div>
                  </div>

                  {/* Employees listing */}
                  {(!dashboardData?.employees_list || dashboardData.employees_list.length === 0) ? (
                    <div className="bg-slate-900/10 dark:bg-black/20 border border-t-border rounded-xl p-8 text-center text-t-muted italic text-xs">
                      No hires currently placed on the corporate payroll roster. Click "Hire New Staff" to register workers!
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {dashboardData.employees_list.map((emp: any) => {
                        const rankColor = emp.performance_score >= 90 ? "text-emerald-400" : emp.performance_score >= 80 ? "text-sky-400" : emp.performance_score >= 70 ? "text-slate-300" : "text-rose-400";
                        return (
                          <div key={emp.id} className="bg-t-card border border-t-border/80 p-5 rounded-xl space-y-4 shadow-sm relative overflow-hidden flex flex-col justify-between">
                            <div className="space-y-4">
                              <div className="flex items-start justify-between">
                                <div className="space-y-0.5">
                                  <div className="text-xs font-bold text-t-text">{emp.name}</div>
                                  <div className="text-[10px] text-t-muted font-mono font-medium">{emp.designation} (ID: {emp.id})</div>
                                </div>
                                <span className="bg-t-bg text-t-muted border border-t-border text-[10px] font-mono px-2.5 py-0.5 rounded">
                                  ₹{emp.salary?.toFixed(2)} / day
                                </span>
                              </div>

                              {/* Performance Meter */}
                              <div className="space-y-1.5">
                                <div className="flex justify-between items-center text-[10px]">
                                  <span className="text-t-muted">Performance Rating Index</span>
                                  <span className={`font-mono font-bold ${rankColor}`}>
                                    {emp.performance_score?.toFixed(1)}/100
                                  </span>
                                </div>
                                <div className="w-full bg-t-bg h-1.5 rounded-full overflow-hidden border border-t-border">
                                  <div
                                    className={`h-full rounded-full transition-all duration-300 ${emp.performance_score >= 85 ? "bg-emerald-400" : emp.performance_score >= 70 ? "bg-sky-400" : "bg-rose-400"}`}
                                    style={{ width: `${emp.performance_score}%` }}
                                  />
                                </div>
                              </div>

                              {/* Estimated Bonus calculations */}
                              <div className="flex items-center justify-between pt-1 text-[10px] text-t-muted">
                                <span>Annual Milestone Bonus Potential</span>
                                <span className="font-mono text-emerald-400 font-semibold text-[11px]">
                                  +₹{(emp.bonus || 0).toLocaleString()} (25% limit)
                                </span>
                              </div>
                            </div>

                            {/* Direct Interactive Action Controls */}
                            <div className="flex items-center gap-2 pt-3 border-t border-t-border/60 mt-3">
                              {promotingEmpId === emp.id ? (
                                <div className="flex items-center gap-1.5 w-full">
                                  <div className="text-[9px] text-t-muted uppercase font-mono mr-auto">Boost Rating:</div>
                                  {[5, 15, 30].map((delta) => (
                                    <button
                                      key={delta}
                                      onClick={() => handlePromoteEmployee(emp.id, delta)}
                                      className="bg-emerald-950/45 hover:bg-emerald-900/60 border border-emerald-800/30 text-emerald-400 text-[10px] font-mono px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                                    >
                                      +{delta}
                                    </button>
                                  ))}
                                  <button
                                    onClick={() => setPromotingEmpId(null)}
                                    className="text-[9px] text-rose-500 hover:underline px-1.5 ml-1 font-mono uppercase bg-transparent border-0 cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : firingEmpId === emp.id ? (
                                <div className="flex items-center justify-between w-full bg-rose-950/10 border border-rose-900/20 p-2 rounded-xl">
                                  <span className="text-[10px] text-rose-450 font-medium">Discharge role?</span>
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      onClick={() => handleFireEmployee(emp.id)}
                                      className="bg-rose-600 hover:bg-rose-500 text-white text-[9px] font-bold px-2 py-1 rounded-lg cursor-pointer transition-colors"
                                    >
                                      Confirm Discharge
                                    </button>
                                    <button
                                      onClick={() => setFiringEmpId(null)}
                                      className="bg-t-bg hover:bg-t-border border border-t-border text-t-muted text-[9px] font-medium px-2 py-1 rounded-lg cursor-pointer transition-colors"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <div className="flex items-center justify-end gap-2 w-full">
                                  <button
                                    onClick={() => setPromotingEmpId(emp.id)}
                                    className="bg-t-accent-dim hover:bg-t-accent/20 text-t-accent text-[10px] font-mono py-1.5 px-3 rounded-lg border border-t-accent/10 transition-all flex items-center gap-1 cursor-pointer font-bold text-[9px] sm:text-[10px]"
                                  >
                                    📈 Boost Rating
                                  </button>
                                  <button
                                    onClick={() => setFiringEmpId(emp.id)}
                                    className="bg-rose-950/15 hover:bg-rose-900/25 border border-rose-900/10 text-rose-450 hover:text-rose-400 text-[10px] font-mono py-1.5 px-3 rounded-lg transition-all flex items-center gap-1 cursor-pointer font-bold text-[9px] sm:text-[10px]"
                                  >
                                    <Trash size={10} /> Fire / Discharge
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* 👥 Interactive Human Resources Strategy & Payroll Forecaster */}
                  <div className="bg-t-card border border-t-border rounded-2xl p-6 space-y-6 shadow-md">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-t-border/60">
                      <div className="flex items-center gap-2">
                        <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 shrink-0">
                          <Users size={20} />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-t-text uppercase tracking-wider font-mono flex items-center gap-1.5 animate-fadeIn">
                            {guideLanguage === "hindi" ? "👥 कर्मचारी क्षमता और बजट योजनाकार" : "👥 HR Strategy & Payroll Forecaster"}
                          </h3>
                          <p className="text-[11px] text-t-muted">
                            {guideLanguage === "hindi" ? "स्टाफ संख्या, वेतन स्तर और कार्यकुशलता परिणामों का विश्लेषण करें।" : "Analyze payroll expenses, projected sales multiplier boosts, and crew loyalty indices."}
                          </p>
                        </div>
                      </div>

                      {/* Language Selection Tab inside HR Planner */}
                      <div className="flex bg-t-bg rounded-xl p-1 border border-t-border gap-1 select-none shrink-0 self-start sm:self-auto">
                        <button
                          type="button"
                          onClick={() => setGuideLanguage("hindi")}
                          className={`text-xs font-medium font-sans px-2.5 py-1 rounded-lg transition-all cursor-pointer ${guideLanguage === "hindi" ? "bg-t-accent text-white dark:text-black font-semibold shadow-sm" : "text-t-muted hover:text-t-text"}`}
                        >
                          हिन्दी
                        </button>
                        <button
                          type="button"
                          onClick={() => setGuideLanguage("english")}
                          className={`text-xs font-medium font-sans px-2.5 py-1 rounded-lg transition-all cursor-pointer ${guideLanguage === "english" ? "bg-t-accent text-white dark:text-black font-semibold shadow-sm" : "text-t-muted hover:text-t-text"}`}
                        >
                          English
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                      {/* Left: Input sliders and configuration for Staff simulation */}
                      <div className="space-y-4 lg:col-span-5 bg-t-bg/30 p-4 rounded-xl border border-t-border/40">
                        {/* 1. Target Staff Count */}
                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-t-text uppercase tracking-wider font-mono block">
                            {guideLanguage === "hindi" ? "👥 कर्मचारियों की लक्ष्य संख्या (Team Size):" : "👥 Simulated Team Size:"}
                          </label>
                          <div className="flex items-center gap-3">
                            <input
                              type="range"
                              min="1"
                              max="15"
                              step="1"
                              value={staffSimCount}
                              onChange={(e) => setStaffSimCount(Number(e.target.value))}
                              className="w-full accent-indigo-500 bg-slate-900 cursor-pointer h-1 rounded-lg"
                            />
                            <span className="text-xs font-mono font-bold text-t-text shrink-0 bg-slate-950 px-2 py-1 rounded border border-t-border">
                              {staffSimCount} {guideLanguage === "hindi" ? "स्टाफ" : "Staff"}
                            </span>
                          </div>
                        </div>

                        {/* 2. Experience Designation Tier selection */}
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-bold text-t-text uppercase tracking-wider font-mono block">
                            {guideLanguage === "hindi" ? "🎖️ पद और जिम्मेदारी स्तर (Role Tier):" : "🎖️ Role Designation Tier:"}
                          </label>
                          <div className="grid grid-cols-3 gap-2">
                            {(["clerk", "sales", "manager"] as const).map((tier) => (
                              <button
                                key={tier}
                                type="button"
                                onClick={() => {
                                  setStaffSimTier(tier);
                                  // Auto adjust salary suggestion base on tier bounds
                                  if (tier === "manager") setStaffSimSalary(1200);
                                  else if (tier === "sales") setStaffSimSalary(600);
                                  else setStaffSimSalary(350);
                                }}
                                className={`text-[10px] font-bold py-1.5 rounded-lg border transition-all cursor-pointer ${
                                  staffSimTier === tier
                                    ? "bg-indigo-500/10 border-indigo-500 text-indigo-400"
                                    : "bg-slate-950 border-t-border/50 text-slate-400 hover:text-slate-200"
                                }`}
                              >
                                {tier === "clerk"
                                  ? (guideLanguage === "hindi" ? "Clerk" : "Clerk")
                                  : tier === "sales"
                                  ? (guideLanguage === "hindi" ? "Sales Exp." : "Sales Exp.")
                                  : (guideLanguage === "hindi" ? "Manager" : "Manager")}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* 3. Expected Day Wages Salary */}
                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-t-text uppercase tracking-wider font-mono block flex justify-between">
                            <span>{guideLanguage === "hindi" ? "💰 प्रस्तावित दैनिक वेतन (Daily Wage):" : "💰 Daily Wage Salary:"}</span>
                            <span className="text-[10px] text-indigo-400 font-mono">Suggested: {staffSimTier === "manager" ? "₹1000-1500" : staffSimTier === "sales" ? "₹500-800" : "₹300-500"}</span>
                          </label>
                          <div className="flex items-center gap-3">
                            <input
                              type="range"
                              min="200"
                              max="2000"
                              step="50"
                              value={staffSimSalary}
                              onChange={(e) => setStaffSimSalary(Number(e.target.value))}
                              className="w-full accent-indigo-500 bg-slate-900 cursor-pointer h-1 rounded-lg"
                            />
                            <span className="text-xs font-mono font-bold text-t-text shrink-0 bg-slate-950 px-2.5 py-1 rounded border border-t-border">
                              ₹{staffSimSalary}/d
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right: Calculated Metrics, Morale, Conversion Power and daily cost */}
                      <div className="lg:col-span-7 bg-slate-950 p-4.5 rounded-xl border border-slate-900 space-y-4 flex flex-col justify-between">
                        <div className="flex justify-between items-center pb-2 border-b border-t-border/30">
                          <span className="text-[11px] font-mono font-bold text-indigo-400 uppercase tracking-wider">
                            ⚡ {guideLanguage === "hindi" ? "प्रभावी प्रदर्शन और बोनस रिपोर्ट" : "Simulated HR Efficiency Metrics"}
                          </span>
                          <span className="text-[10px] text-t-muted font-mono bg-t-bg/40 px-2 py-0.5 rounded uppercase">
                            Tier: {staffSimTier}
                          </span>
                        </div>

                        {/* Grid for dynamic status cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {/* Cost */}
                          <div className="bg-slate-900/40 border border-slate-900 p-3 rounded-lg text-left">
                            <span className="text-[10px] text-t-muted font-mono block uppercase">
                              {guideLanguage === "hindi" ? "दैनिक वेतन लागत" : "Daily Payroll Cost"}
                            </span>
                            <div className="text-sm font-bold text-slate-200 mt-1 font-mono">
                              ₹{(staffSimCount * staffSimSalary).toLocaleString()}/day
                            </div>
                            <span className="text-[9px] text-rose-450 block mt-0.5">
                              {guideLanguage === "hindi" ? "कैश से घटेगा" : "Deducted daily"}
                            </span>
                          </div>

                          {/* Efficiency */}
                          <div className="bg-slate-900/40 border border-slate-900 p-3 rounded-lg text-left">
                            <span className="text-[10px] text-t-muted font-mono block uppercase">
                              {guideLanguage === "hindi" ? "ग्राहक रूपांतरण दर" : "Sales Footfall Boost"}
                            </span>
                            <div className="text-sm font-bold text-emerald-400 mt-1 font-mono">
                              +{Math.min(95, Math.round((staffSimCount * (staffSimTier === "manager" ? 12 : staffSimTier === "sales" ? 6 : 3)) * (staffSimSalary >= (staffSimTier === "manager" ? 1000 : staffSimTier === "sales" ? 550 : 350) ? 1.2 : 0.7)))}%
                            </div>
                            <span className="text-[9px] text-emerald-500/80 block mt-0.5">
                              {guideLanguage === "hindi" ? "अनुमानित बिक्री उछाल" : "Target daily traffic"}
                            </span>
                          </div>

                          {/* Morale Level */}
                          {(() => {
                            const suggestedBase = staffSimTier === "manager" ? 1000 : staffSimTier === "sales" ? 550 : 350;
                            const morale = Math.min(100, Math.round((staffSimSalary / suggestedBase) * 85));
                            const moraleColor = morale >= 90 ? "text-emerald-400" : morale >= 70 ? "text-indigo-400" : morale >= 45 ? "text-amber-500" : "text-rose-400";
                            return (
                              <div className="bg-slate-900/40 border border-slate-900 p-3 rounded-lg text-left">
                                <span className="text-[10px] text-t-muted font-mono block uppercase">
                                  {guideLanguage === "hindi" ? "स्टाफ निष्ठा / हौसला" : "Predicted Crew Morale"}
                                </span>
                                <div className={`text-sm font-bold mt-1 font-mono ${moraleColor}`}>
                                  {morale}% {morale >= 90 ? "🔥 Excellent" : morale >= 70 ? "🌿 Satisfied" : morale >= 45 ? "⚠️ Neutral" : "💔 Strike Risk"}
                                </div>
                                <span className="text-[9px] text-t-muted block mt-0.5">
                                  {guideLanguage === "hindi" ? "वेतन के आधार पर" : "Influenced by wages"}
                                </span>
                              </div>
                            );
                          })()}
                        </div>

                        {/* Interactive Warning / Success Alerts depending on config */}
                        <div className="text-xs p-3.5 bg-slate-1000 rounded-lg border border-slate-900/80 leading-relaxed text-t-muted">
                          {staffSimSalary < (staffSimTier === "manager" ? 900 : staffSimTier === "sales" ? 500 : 300) ? (
                            guideLanguage === "hindi" ? (
                              <span className="text-rose-400 font-sans block">
                                ⚠️ <strong>चेतावनी:</strong> आपका प्रस्तावित वेतन इस पद के लिए औसत से काफी कम है! इसके कारण कर्मचारियों का प्रदर्शन गिर सकता है और उनके नौकरी छोड़ने का खतरा बढ़ सकता है।
                              </span>
                            ) : (
                              <span className="text-rose-400 font-sans block">
                                ⚠️ <strong>Alert:</strong> Below market rate wages detected! Underpaid employees generate critical sales attrition, lower performance levels, and initiate daily strike protocols.
                              </span>
                            )
                          ) : (
                            guideLanguage === "hindi" ? (
                              <span className="text-emerald-400 font-sans block">
                                ✅ <strong>उत्कृष्ट रणनीति:</strong> स्वस्थ वेतन और सही टीम आकार दुकान की प्रतिष्ठा को स्थायी रूप से बढ़ाते हैं, दैनिक बिक्री में घाटा होने से बचाते हैं।
                              </span>
                            ) : (
                              <span className="text-emerald-400 font-sans block">
                                ✅ <strong>Healthy payroll strategy:</strong> Appropriate tier incentives secure worker loyalty, optimize operational footfalls, and stop potential revenue leakage!
                              </span>
                            )
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 🖥️ High-Contrast Staff CLI Instructions Desk */}
                  <div className="bg-t-card border border-t-border rounded-2xl p-6 space-y-6 shadow-md">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-b-border/60">
                      <div className="flex items-center gap-2">
                        <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 shrink-0">
                          <TerminalIcon size={20} />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-t-text uppercase tracking-wider font-mono flex items-center gap-1.5">
                            🖥️ staff Console Guide (कर्मचारी कंसोल गाइड)
                          </h3>
                          <p className="text-[11px] text-t-muted">
                            Learn why and how to register crew members, raise daily wages, or discharge roles at the CLI.
                          </p>
                        </div>
                      </div>

                      {/* Language Selection Tab buttons */}
                      <div className="flex bg-t-bg rounded-xl p-1 border border-t-border gap-1 select-none shrink-0 self-start sm:self-auto">
                        <button
                          type="button"
                          onClick={() => setGuideLanguage("hindi")}
                          className={`text-xs font-medium font-sans px-3 py-1.5 rounded-lg transition-all cursor-pointer ${guideLanguage === "hindi" ? "bg-t-accent text-white dark:text-black font-semibold shadow-sm" : "text-t-muted hover:text-t-text"}`}
                        >
                          🇮🇳 हिन्दी गाइड
                        </button>
                        <button
                          type="button"
                          onClick={() => setGuideLanguage("english")}
                          className={`text-xs font-medium font-sans px-3 py-1.5 rounded-lg transition-all cursor-pointer ${guideLanguage === "english" ? "bg-t-accent text-white dark:text-black font-semibold shadow-sm" : "text-t-muted hover:text-t-text"}`}
                        >
                          🇬🇧 English Guide
                        </button>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {guideLanguage === "hindi" ? (
                        /* Hindi Tutorial Panel */
                        <div className="space-y-4 text-left animate-fadeIn">
                          {/* Conceptual Explanation */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-slate-950/40 p-4.5 rounded-xl border border-slate-900/60 space-y-1.5">
                              <h5 className="text-[11px] font-bold text-sky-400 font-mono uppercase tracking-wider">
                                ❓ कर्मचारियों को रखना और बढ़ाना क्यों आवश्यक है?
                              </h5>
                              <p className="text-xs text-t-muted leading-relaxed font-sans">
                                जैसे-जैसे आपकी कंपनी का आकार और उत्पादों की संख्या बढ़ती है, अकेले सब कुछ संभालना असंभव हो जाता है। कर्मचारी **(Staff / Clerks)** आपकी दुकान के दैनिक ग्राहक प्रवाह (Traffic) को संभालते हैं और उत्पादों की **बिक्री दर (Conversion Rates)** को दुरुस्त करते हैं। उत्कृष्ट रेटिंग वाले कर्मचारी आपकी दैनिक कमाई को 3 गुना तक बढ़ा सकते हैं!
                              </p>
                            </div>
                            <div className="bg-slate-950/40 p-4.5 rounded-xl border border-slate-900/60 space-y-1.5">
                              <h5 className="text-[11px] font-bold text-rose-400 font-mono uppercase tracking-wider">
                                ⚠️ रेटिंग बढ़ाने (Boost Rating) का असली गेम-प्ले
                              </h5>
                              <p className="text-xs text-t-muted leading-relaxed font-sans">
                                कम रेटिंग वाले कर्मचारी ग्राहकों को सही से आकर्षित नहीं कर पाते, जिससे संभावित डील्स रद्द हो जाती हैं। प्रत्येक कर्मचारी के कार्ड पर दिए गए **"Boost Rating"** बटन का उपयोग करके आप ट्रेनिंग दे सकते हैं। इससे उनका प्रदर्शन स्कोर बढ़कर 100/100 तक जा सकता है, जो दुकान का मुनाफा कई गुना बढ़ा देता है!
                              </p>
                            </div>
                          </div>

                          {/* How to Guide list */}
                          <div className="bg-t-bg/40 p-5 rounded-xl border border-t-border/50 space-y-3">
                            <h4 className="text-xs font-bold text-t-accent uppercase tracking-wider font-mono">
                              🛠️ CLI कंसोल से कर्मचारियों का प्रबंधन (Hire, Fire, Bonus) कैसे करें?
                            </h4>
                            <ul className="space-y-3 text-xs text-t-muted leading-relaxed font-sans">
                              <li className="flex gap-2.5 items-start">
                                <span className="text-t-accent font-mono font-bold bg-t-accent/10 w-5 h-5 flex items-center justify-center rounded-full shrink-0">1.</span>
                                <span>नीचे दिए गए <strong>"Open Staff CLI Console"</strong> बटन पर क्लिक करें। इससे ग्रीन रेट्रो टर्मिनल लोड हो जाएगा।</span>
                              </li>
                              <li className="flex gap-2.5 items-start">
                                <span className="text-t-accent font-mono font-bold bg-t-accent/10 w-5 h-5 flex items-center justify-center rounded-full shrink-0">2.</span>
                                <span>कंसोल के मुख्य मेनू में नंबर <code className="text-white font-mono font-bold">5</code> दबाएं और <strong>EXECUTE</strong> करें।</span>
                              </li>
                              <li className="flex gap-2.5 items-start">
                                <span className="text-t-accent font-mono font-bold bg-t-accent/10 w-5 h-5 flex items-center justify-center rounded-full shrink-0">3.</span>
                                <span><strong>क्रू प्रबंधन सब-मेनू:</strong> टर्मिनल पूछेगा: <code className="text-white">1</code> नया कर्मचारी भर्ती करने के लिए, या <code className="text-rose-400">2</code> पुराने कर्मचारी को नौकरी से हटाने के लिए। सही आईडी दर्ज करके काम पूरा करें।</span>
                              </li>
                              <li className="flex gap-2.5 items-start">
                                <span className="text-t-accent font-mono font-bold bg-t-accent/10 w-5 h-5 flex items-center justify-center rounded-full shrink-0">4.</span>
                                <span>यदि आप नया कर्मचारी जोड़ रहे हैं तो उनका पूरा नाम, योग्यता संपर्क और दैनिक वेतन सीमा टर्मिनल में टाइप कर एंटर करें।</span>
                              </li>
                              <li className="flex gap-2.5 items-start">
                                <span className="text-t-accent font-mono font-bold bg-t-accent/10 w-5 h-5 flex items-center justify-center rounded-full shrink-0">5.</span>
                                <span>सभी निर्देश पूर्ण होने के बाद आपका नया कर्मचारी स्थायी रूप से पे-रोल में जुड़ जाएगा और अपना ड्यूटी संभाल लेगा।</span>
                              </li>
                            </ul>
                          </div>
                        </div>
                      ) : (
                        /* English Tutorial Panel */
                        <div className="space-y-4 text-left animate-fadeIn">
                          {/* Conceptual Explanation */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-slate-950/40 p-4.5 rounded-xl border border-slate-900/60 space-y-1.5">
                              <h5 className="text-[11px] font-bold text-sky-400 font-mono uppercase tracking-wider">
                                ❓ Why is Human Resource integration mandatory?
                              </h5>
                              <p className="text-xs text-t-muted leading-relaxed font-sans">
                                As you scale up warehouse inventory stocks, manual order servicing yields massive backlogs. Active staff members/clerks automate daily deal pipelines, handle coming customers, and boost overall product **sales conversion rates** up to 3x!
                              </p>
                            </div>
                            <div className="bg-slate-950/40 p-4.5 rounded-xl border border-slate-900/60 space-y-1.5">
                              <h5 className="text-[11px] font-bold text-rose-400 font-mono uppercase tracking-wider">
                                ⚠️ How Rating Boost impacts corporate margins
                              </h5>
                              <p className="text-xs text-t-muted leading-relaxed font-sans">
                                Staff members carry ratings index (up to 100). Low-rating clerks leak customers, leading to transaction failure. Tap the **"Boost Rating"** key directly inside their payroll cards to trigger professional training and optimize corporate conversion scores!
                              </p>
                            </div>
                          </div>

                          {/* How-To-Guide List */}
                          <div className="bg-t-bg/40 p-5 rounded-xl border border-t-border/50 space-y-3">
                            <h4 className="text-xs font-bold text-t-accent uppercase tracking-wider font-mono">
                              🛒 Step-by-Step: Managing Staff via the CRT Console
                            </h4>
                            <ul className="space-y-3 text-xs text-t-muted leading-relaxed font-sans">
                              <li className="flex gap-2.5 items-start">
                                <span className="text-t-accent font-mono font-bold bg-t-accent/10 w-5 h-5 flex items-center justify-center rounded-full shrink-0">1.</span>
                                <span>Click the <strong>"Open Staff CLI Console"</strong> button to load interactive terminal structures instantly.</span>
                              </li>
                              <li className="flex gap-2.5 items-start">
                                <span className="text-t-accent font-mono font-bold bg-t-accent/10 w-5 h-5 flex items-center justify-center rounded-full shrink-0">2.</span>
                                <span>Send prompt command <code className="text-white font-mono font-bold">5</code> to initiate the human resource wizard.</span>
                              </li>
                              <li className="flex gap-2.5 items-start">
                                <span className="text-t-accent font-mono font-bold bg-t-accent/10 w-5 h-5 flex items-center justify-center rounded-full shrink-0">3.</span>
                                <span><strong>Sub-action Index selection:</strong> Trigger <code className="text-white font-mono font-bold">1</code> to provision new staff, or select <code className="text-rose-450 font-mono font-bold">2</code> to discharge a worker's role.</span>
                              </li>
                              <li className="flex gap-2.5 items-start">
                                <span className="text-t-accent font-mono font-bold bg-t-accent/10 w-5 h-5 flex items-center justify-center rounded-full shrink-0">4.</span>
                                <span>Fill in legal legal name, valid address details, and suggested day rate payments as requested sequentially.</span>
                              </li>
                              <li className="flex gap-2.5 items-start">
                                <span className="text-t-accent font-mono font-bold bg-t-accent/10 w-5 h-5 flex items-center justify-center rounded-full shrink-0">5.</span>
                                <span>Upon final commit parameters, the employee settles onto the team, and starts triggering transaction footfall boosts.</span>
                              </li>
                            </ul>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Launch Row */}
                    <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-t-border/50 justify-between items-center bg-t-bg/20 p-4 rounded-xl">
                      <div className="text-left space-y-0.5">
                        <div className="text-xs font-bold text-t-text">{guideLanguage === "hindi" ? "पे-रोल और नियुक्तियों को संचालित करने के लिए तैयार हैं?" : "Ready to administer corporate staff rosters?"}</div>
                        <p className="text-[10px] text-t-muted max-w-lg leading-relaxed font-sans">
                          {guideLanguage === "hindi" ? "नीचे से सीधे 'ऑप्शन 5' संचालित करें। इससे कंसोल कमांड सक्रिय हो जायेगा और डेटा री-सिंक हो जायेगा।" : "Directly deploy custom crew configurations to update dynamic spreadsheet registers."}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          sendInputToTerminal("5");
                          setIsGameModalOpen(true);
                        }}
                        className="bg-t-accent hover:opacity-90 text-white dark:text-black text-xs font-bold px-5 py-3 rounded-xl flex items-center gap-2.5 transition-all shadow-md uppercase tracking-wider font-mono cursor-pointer shrink-0"
                      >
                        <TerminalIcon size={15} /> Open Staff CLI Console (Option 5)
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* TAB 4: DEBT & ADVERTISING PORTFOLIOS */}
              {activeTab === "funding" && (
                <motion.div
                  key="tab-funding"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* Left box: Liabilities & Loans */}
                    <div className="space-y-4">
                      <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 border-b border-slate-900 pb-2">
                        <CircleDollarSign size={14} className="text-rose-400" />
                        Outstanding Bank Liabilities
                      </h3>

                      {(!dashboardData?.loans_list || dashboardData.loans_list.length === 0) ? (
                        <div className="bg-slate-900/10 border border-slate-900 rounded-xl p-6 text-center text-slate-500 text-xs italic">
                          No active outstanding debt. Good liquidity!
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {dashboardData.loans_list.map((loan: any) => (
                            <div key={loan.id} className="bg-slate-950 border border-slate-850 p-4.5 rounded-xl space-y-2">
                              <div className="flex justify-between items-center text-xs">
                                <span className="font-bold text-white">ID {loan.id}</span>
                                <span className="text-rose-400 font-bold font-mono">₹{loan.amount?.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                              </div>
                              <div className="flex justify-between items-center text-[10px] text-slate-400">
                                <span>Compound Interest Rate</span>
                                <span className="font-mono text-slate-200">{(loan.interest_rate || 12).toFixed(1)}% / day</span>
                              </div>
                              <div className="flex justify-between items-center text-[10px] text-slate-400">
                                <span>Automatic Repayment Deadline</span>
                                <span className="text-amber-400 font-bold">{loan.due_days} cycle(s) left</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <button
                        onClick={() => {
                          sendInputToTerminal("6");
                          setIsGameModalOpen(true);
                        }}
                        className="w-full bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-200 text-xs font-semibold py-2.5 rounded-lg text-center cursor-pointer transition-all"
                      >
                        Acquire/Repay Corporate Debt (Option 6)
                      </button>
                    </div>

                    {/* Right box: Investment Portfolios */}
                    <div className="space-y-4">
                      <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 border-b border-slate-900 pb-2">
                        <TrendingUp size={14} className="text-emerald-400" />
                        Capital Investment Vehicles
                      </h3>

                      {(!dashboardData?.investments_list || dashboardData.investments_list.length === 0) ? (
                        <div className="bg-slate-900/10 border border-slate-900 rounded-xl p-6 text-center text-slate-500 text-xs italic">
                          No corporate capital allocated to yield markets.
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {dashboardData.investments_list.map((inv: any) => (
                            <div key={inv.id} className="bg-slate-950 border border-slate-850 p-4.5 rounded-xl space-y-2">
                              <div className="flex justify-between items-center text-xs">
                                <div>
                                  <span className="font-bold text-white">{inv.id}</span>
                                  <span className={`ml-2 text-[9px] font-bold px-1.5 py-0.2 rounded ${inv.risk_level === "High" ? "bg-red-500/10 text-red-400" : inv.risk_level === "Medium" ? "bg-amber-500/10 text-amber-400" : "bg-sky-500/10 text-sky-400"}`}>{inv.risk_level} Risk</span>
                                </div>
                                <span className="text-emerald-400 font-bold font-mono">₹{inv.amount?.toLocaleString()}</span>
                              </div>
                              <div className="text-[10px] text-slate-400">
                                <div className="text-[9px] text-slate-500 italic mb-1">"{inv.loss_risk_desc}"</div>
                                <div className="flex justify-between items-center">
                                  <span>Dividend ROI:</span>
                                  <span className="text-slate-200 font-mono font-bold">+{(inv.return_percentage || 0).toFixed(2)}%</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <button
                        onClick={() => {
                          sendInputToTerminal("7");
                          setIsGameModalOpen(true);
                        }}
                        className="w-full bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-200 text-xs font-semibold py-2.5 rounded-lg text-center cursor-pointer transition-all"
                      >
                        Allocate Investment Reserves (Option 7)
                      </button>
                    </div>

                  </div>

                  {/* Marketing Campaign coverage */}
                  <div className="bg-slate-900/25 border border-slate-850 rounded-xl p-5 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-850/60 pb-2">
                      <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-350 flex items-center gap-1.5">
                        <Megaphone size={14} className="text-fuchsia-400" />
                        Active Marketing Campaigns
                      </h3>
                      <button
                        onClick={() => {
                          sendInputToTerminal("8");
                          setIsGameModalOpen(true);
                        }}
                        className="text-[10px] text-fuchsia-400 hover:text-fuchsia-300 font-semibold cursor-pointer"
                      >
                        Launch Campaign
                      </button>
                    </div>

                    {(!dashboardData?.campaigns_list || dashboardData.campaigns_list.length === 0) ? (
                      <div className="text-center text-slate-500 text-xs italic py-4">
                        No active advertisements currently running in media markets.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {dashboardData.campaigns_list.map((camp: any) => (
                          <div key={camp.id} className="bg-slate-950 border border-slate-850 p-4 rounded-lg flex items-center justify-between">
                            <div>
                              <div className="text-xs font-bold text-white capitalize">{camp.type}</div>
                              <div className="text-[9px] text-slate-500 font-mono">Campaign ID: {camp.id} | Budget: ₹{camp.budget?.toLocaleString()}</div>
                            </div>
                            <div className="text-right">
                              <div className="text-xs font-bold text-fuchsia-400 font-mono">+{camp.reach?.toLocaleString()}</div>
                              <div className="text-[8px] text-slate-500 uppercase font-mono">customers reached</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* 🔔 Interactive Debt & Yield Forecaster & ROI Calculator */}
                  <div className="bg-t-card border border-t-border rounded-2xl p-6 space-y-6 shadow-md">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-t-border/60">
                      <div className="flex items-center gap-2">
                        <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 shrink-0">
                          <TrendingUp size={20} />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-t-text uppercase tracking-wider font-mono flex items-center gap-1.5">
                            🔔 Interactive Debt & Yield Forecaster
                          </h3>
                          <p className="text-[11px] text-t-muted">
                            Project compounded liability debt values and dividend yield returns dynamically.
                          </p>
                        </div>
                      </div>

                      {/* Calculator Switch Tabs & Language */}
                      <div className="flex items-center gap-3 self-start sm:self-auto flex-wrap sm:flex-nowrap">
                        <div className="flex bg-slate-950 rounded-lg p-0.5 border border-t-border/50 gap-0.5">
                          <button
                            type="button"
                            onClick={() => setCalcMode("debt")}
                            className={`text-[10px] font-bold font-sans px-2.5 py-1 rounded-md transition-all cursor-pointer ${calcMode === "debt" ? "bg-amber-500/20 text-amber-400 border border-amber-500/20" : "text-t-muted hover:text-t-text"}`}
                          >
                            💳 Debt (करियर कर्ज)
                          </button>
                          <button
                            type="button"
                            onClick={() => setCalcMode("yield")}
                            className={`text-[10px] font-bold font-sans px-2.5 py-1 rounded-md transition-all cursor-pointer ${calcMode === "yield" ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/20" : "text-t-muted hover:text-t-text"}`}
                          >
                            📈 Yield (निवेश लाभ)
                          </button>
                        </div>

                        <div className="flex bg-t-bg rounded-xl p-1 border border-t-border gap-1 select-none shrink-0">
                          <button
                            type="button"
                            onClick={() => setGuideLanguage("hindi")}
                            className={`text-xs font-medium font-sans px-2.5 py-1 rounded-lg transition-all cursor-pointer ${guideLanguage === "hindi" ? "bg-t-accent text-white dark:text-black font-semibold shadow-sm" : "text-t-muted hover:text-t-text"}`}
                          >
                            हिन्दी
                          </button>
                          <button
                            type="button"
                            onClick={() => setGuideLanguage("english")}
                            className={`text-xs font-medium font-sans px-2.5 py-1 rounded-lg transition-all cursor-pointer ${guideLanguage === "english" ? "bg-t-accent text-white dark:text-black font-semibold shadow-sm" : "text-t-muted hover:text-t-text"}`}
                          >
                            EN
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                      {/* Left Block: Config Controls */}
                      <div className="space-y-4 lg:col-span-5 bg-t-bg/30 p-4 rounded-xl border border-t-border/40">
                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-t-text uppercase tracking-wider font-mono block">
                            {guideLanguage === "hindi" ? "🧮 अनुमानित रकम (Amount):" : "🧮 Principal Amount:"}
                          </label>
                          <div className="flex items-center gap-3">
                            <input
                              type="range"
                              min={calcMode === "debt" ? "1000" : "5000"}
                              max={calcMode === "debt" ? "50000" : "150000"}
                              step="1000"
                              value={calcAmount}
                              onChange={(e) => setCalcAmount(Number(e.target.value))}
                              className="w-full accent-t-accent bg-slate-900 cursor-pointer h-1 rounded-lg"
                            />
                            <span className="text-xs font-mono font-bold text-t-text shrink-0 bg-slate-950 px-2 py-1 rounded border border-t-border">
                              ₹{calcAmount.toLocaleString()}
                            </span>
                          </div>
                        </div>

                        {calcMode === "yield" && (
                          <div className="space-y-1.5 animate-fadeIn">
                            <label className="text-[11px] font-bold text-t-text uppercase tracking-wider font-mono block">
                              {guideLanguage === "hindi" ? "⚡ निवेश जोखिम स्तर (Risk Level):" : "⚡ Risk Category:"}
                            </label>
                            <div className="grid grid-cols-3 gap-2">
                              {["Low", "Medium", "High"].map((level) => (
                                <button
                                  key={level}
                                  type="button"
                                  onClick={() => setCalcRiskLevel(level as any)}
                                  className={`text-[10px] font-bold py-1.5 rounded-lg border transition-all cursor-pointer ${
                                    calcRiskLevel === level
                                      ? level === "High"
                                        ? "bg-rose-500/10 border-rose-500 text-rose-450"
                                        : level === "Medium"
                                        ? "bg-amber-500/10 border-amber-500 text-amber-450"
                                        : "bg-sky-500/10 border-sky-500 text-sky-400"
                                      : "bg-slate-950 border-t-border/50 text-slate-400 hover:text-slate-200"
                                  }`}
                                >
                                  {level === "Low" ? (guideLanguage === "hindi" ? "कम जोखिम" : "Low") : level === "Medium" ? (guideLanguage === "hindi" ? "मध्यम" : "Medium") : (guideLanguage === "hindi" ? "उच्च" : "High")}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="text-[11px] leading-relaxed text-t-muted p-3 bg-t-bg/30 rounded-lg border border-t-border/30">
                          {calcMode === "debt" ? (
                            guideLanguage === "hindi" ? (
                              <span>💡 <strong>दैनिक चक्रवृद्धि ब्याज नियम:</strong> लोन लेने पर हर दिन ₹<strong>1.5%</strong> का चक्रवृद्धि ब्याज जुड़ता है। इसे समय पर चुकाने से बड़ा नुकसान होने से बच सकते हैं।</span>
                            ) : (
                              <span>💡 <strong>Daily Compounding Debt Rule:</strong> Taking liquid loans commits you to a raw <strong>1.5% daily compounding interest rate</strong>. Clear debt cycles regularly to secure organic net worth parameters.</span>
                            )
                          ) : (
                            guideLanguage === "hindi" ? (
                              <span>💡 <strong>दावा लाभांश (ROI) नियम:</strong> अपनी अधिशेष नकदी (Reserves) को निवेश करने पर दैनिक लाभ प्राप्त होता है। <strong>Low: 1.2%</strong>, <strong>Medium: 3.5%</strong>, <strong>High: 8.5%</strong> (High जोखिम में पैसे घटने का चांस भी होता है)।</span>
                            ) : (
                              <span>💡 <strong>Dividend Investment Rule:</strong> Allocating liquid cash yields massive compound passive returns. <strong>Low: 1.2%</strong>, <strong>Medium: 3.5%</strong>, <strong>High: 8.5%</strong> daily dividends rate based on market cycles.</span>
                            )
                          )}
                        </div>
                      </div>

                      {/* Right Block: Projected Output Forecast Table */}
                      <div className="lg:col-span-7 bg-slate-950 p-4.5 rounded-xl border border-slate-900 flex flex-col justify-between space-y-3.5">
                        <div className="flex justify-between items-center pb-2 border-b border-t-border/30">
                          <span className="text-[11px] font-mono font-bold text-t-accent uppercase tracking-wider">
                            🚀 {guideLanguage === "hindi" ? "कंपाउंडिंग पूर्वानुमान तालिका" : "Compounding Growth Projection Calendar"}
                          </span>
                          <span className="text-[10px] text-t-muted font-mono bg-t-bg/40 px-2 py-0.5 rounded">
                            {calcMode === "debt" ? "Rate: 1.5% Daily" : `Risk: ${calcRiskLevel} (${calcRiskLevel === "High" ? "8.5%" : calcRiskLevel === "Medium" ? "3.5%" : "1.2%"})`}
                          </span>
                        </div>

                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs">
                            <thead>
                              <tr className="border-b border-t-border/20 text-t-muted text-[10px] uppercase font-mono">
                                <th className="pb-1.5">{guideLanguage === "hindi" ? "समय (Duration)" : "Cycle Duration"}</th>
                                <th className="pb-1.5">{guideLanguage === "hindi" ? "मूल रकम (Principal)" : "Principal"}</th>
                                <th className="pb-1.5">
                                  {calcMode === "debt" ? (guideLanguage === "hindi" ? "कुल ब्याज (Interest)" : "Total Interest") : (guideLanguage === "hindi" ? "अर्जित लाभ (Yield Dividends)" : "Dividends Earned")}
                                </th>
                                <th className="pb-1.5 text-right">{guideLanguage === "hindi" ? "अंतिम मूल्य (Ending)" : "Ending Valuation"}</th>
                              </tr>
                            </thead>
                            <tbody className="font-mono text-[11px] divide-y divide-t-border/10">
                              {[1, 3, 5, 10].map((days) => {
                                const rate = calcMode === "debt" ? 0.015 : calcRiskLevel === "High" ? 0.085 : calcRiskLevel === "Medium" ? 0.035 : 0.012;
                                const endingVal = calcAmount * Math.pow(1 + rate, days);
                                const diff = endingVal - calcAmount;

                                return (
                                  <tr key={days} className="hover:bg-t-bg/10">
                                    <td className="py-2 text-slate-350">{days} {days === 1 ? (guideLanguage === "hindi" ? "दिन Cycle" : "Day Cycle") : (guideLanguage === "hindi" ? "दिन Cycles" : "Day Cycles")}</td>
                                    <td className="py-2 text-slate-400">₹{calcAmount.toLocaleString()}</td>
                                    <td className={`py-2 font-bold ${calcMode === "debt" ? "text-rose-400" : "text-emerald-400"}`}>
                                      ₹{diff.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                                    </td>
                                    <td className="py-2 text-right text-slate-200 font-bold">₹{endingVal.toLocaleString(undefined, { maximumFractionDigits: 0 })}</td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>

                        <div className="text-[10px] text-t-muted leading-snug">
                          {calcMode === "debt" ? (
                            guideLanguage === "hindi" ? (
                              <span className="text-amber-500">📌 ध्यान दें: ऋण पर लगने वाला ब्याज स्वचालित रूप से आपके नकद शेष (Cash Balance) से काट लिया जाता है। समय पर ब्याज भुगतान के लिए ऑप्शन '10' चलाते वक्त पर्याप्त कैश बनाए रखें!</span>
                            ) : (
                              <span className="text-amber-400">📌 Attention: Compounded interest payments are automatically settled on Day Cycle increments. Maintain positive liquid reserve balances prior to triggering Option 10 actions.</span>
                            )
                          ) : (
                            guideLanguage === "hindi" ? (
                              <span className="text-emerald-500">📈 लाभ विवरण: निवेश से होने वाला ब्याज हर नए दिन की शुरुआत में सुरक्षित रूप से आपकी नेट वर्थ और कैश बैलेंस में स्वचालित रूप से जोड़ दिया जाता है।</span>
                            ) : (
                              <span className="text-emerald-400">📈 Yield Advantage: Dividends are computed server-side at the start of each fiscal day and safely credited onto liquid treasury balances.</span>
                            )
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Fully Explanatory Bilingual Retro Console / Terminal Assistance Hub */}
                  <div className="bg-t-card border border-t-border rounded-2xl p-6 space-y-6 shadow-md">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-t-border/60">
                      <div className="flex items-center gap-2">
                        <div className="p-2 rounded-lg bg-t-accent/10 text-t-accent shrink-0">
                          <TerminalIcon size={20} />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-t-text uppercase tracking-wider font-mono">
                            🖥️ Corporate Funding & Yield Console Guide
                          </h3>
                          <p className="text-[11px] text-t-muted">
                            Learn how to manage liabilities, invest company capital, and run campaigns at the CLI.
                          </p>
                        </div>
                      </div>

                      {/* Language selection */}
                      <div className="flex bg-t-bg rounded-xl p-1 border border-t-border gap-1 select-none shrink-0 self-start sm:self-auto">
                        <button
                          type="button"
                          onClick={() => setGuideLanguage("hindi")}
                          className={`text-xs font-medium font-sans px-3 py-1.5 rounded-lg transition-all cursor-pointer ${guideLanguage === "hindi" ? "bg-t-accent text-white dark:text-black font-semibold shadow-sm" : "text-t-muted hover:text-t-text"}`}
                        >
                          🇮🇳 हिन्दी गाइड
                        </button>
                        <button
                          type="button"
                          onClick={() => setGuideLanguage("english")}
                          className={`text-xs font-medium font-sans px-3 py-1.5 rounded-lg transition-all cursor-pointer ${guideLanguage === "english" ? "bg-t-accent text-white dark:text-black font-semibold shadow-sm" : "text-t-muted hover:text-t-text"}`}
                        >
                          🇬🇧 English Guide
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {/* Section 6 Guidance */}
                      <div className="space-y-3 bg-t-bg/40 p-4 rounded-xl border border-t-border/50">
                        <h4 className="text-[11px] font-bold text-t-accent uppercase tracking-wider font-mono flex items-center gap-1">
                          🏦 {guideLanguage === "hindi" ? "ऑप्शन 6: बैंक ऋण (Loans)" : "Option 6: BANK LIABILITIES"}
                        </h4>
                        {guideLanguage === "hindi" ? (
                          <ul className="space-y-2 text-xs text-t-muted leading-relaxed font-sans">
                            <li><span className="text-t-accent font-bold font-mono">1.</span> कंसोल में <code className="bg-black text-[10px] px-1 text-t-accent">6</code> इनपुट करके Enter दबाएं।</li>
                            <li><span className="text-t-accent font-bold font-mono">2.</span> चुनें: <strong className="text-white">1</strong> = नया ऋण ₹20,000 लें, या <strong className="text-white">2</strong> = पुराना कर्ज चुकाएं।</li>
                            <li><span className="text-t-accent font-bold font-mono">3.</span> कर्ज चुकाने पर लोन की ID दर्ज करें। पैसा सीधे कैश बैंक खाते से कट या जुड़ जाएगा।</li>
                          </ul>
                        ) : (
                          <ul className="space-y-2 text-xs text-t-muted leading-relaxed font-sans">
                            <li><span className="text-t-accent font-bold font-mono">1.</span> Enter <code className="bg-black text-[10px] px-1 text-t-accent">6</code> inside the terminal prompt.</li>
                            <li><span className="text-t-accent font-bold font-mono">2.</span> Chose sub-actions: <strong className="text-white">1</strong> to extract a ₹20,000 cash injection, or <strong className="text-white">2</strong> to settle liabilities.</li>
                            <li><span className="text-t-accent font-bold font-mono">3.</span> Specify target Loan ID to clear. Outstanding balance scales dynamically.</li>
                          </ul>
                        )}
                      </div>

                      {/* Section 7 Guidance */}
                      <div className="space-y-3 bg-t-bg/40 p-4 rounded-xl border border-t-border/50">
                        <h4 className="text-[11px] font-bold text-t-accent uppercase tracking-wider font-mono flex items-center gap-1">
                          📈 {guideLanguage === "hindi" ? "ऑप्शन 7: लाभांश निवेश (Yield)" : "Option 7: CAPITAL INVESTMENTS"}
                        </h4>
                        {guideLanguage === "hindi" ? (
                          <ul className="space-y-2 text-xs text-t-muted leading-relaxed font-sans">
                            <li><span className="text-t-accent font-bold font-mono">1.</span> कंसोल में <code className="bg-black text-[10px] px-1 text-t-accent">7</code> इनपुट करके Enter दबाएं।</li>
                            <li><span className="text-t-accent font-bold font-mono">2.</span> चुनें: <strong className="text-white">1</strong> = रिस्क स्तर सेट करें (Low/Medium/High), फिर निवेश के लिए आवंटित करने हेतु रकम डालें।</li>
                            <li><span className="text-t-accent font-bold font-mono">3.</span> अतिरिक्त धन पर रोज़ाना स्वचालित बोनस डिविडेंड ब्याज प्राप्त होना शुरू हो जाएगा!</li>
                          </ul>
                        ) : (
                          <ul className="space-y-2 text-xs text-t-muted leading-relaxed font-sans">
                            <li><span className="text-t-accent font-bold font-mono">1.</span> Submit index <code className="bg-black text-[10px] px-1 text-t-accent">7</code> to load allocations.</li>
                            <li><span className="text-t-accent font-bold font-mono">2.</span> Input risk profiles (Low/Medium/High) and designate surplus capital reserves volume.</li>
                            <li><span className="text-t-accent font-bold font-mono">3.</span> Daily dividends instantly begin boosting ledger indices at day cycles increments.</li>
                          </ul>
                        )}
                      </div>

                      {/* Section 8 Guidance */}
                      <div className="space-y-3 bg-t-bg/40 p-4 rounded-xl border border-t-border/50">
                        <h4 className="text-[11px] font-bold text-t-accent uppercase tracking-wider font-mono flex items-center gap-1">
                          📣 {guideLanguage === "hindi" ? "ऑप्शन 8: विज्ञापन अभियान" : "Option 8: MEDIA CAMPAIGNS"}
                        </h4>
                        {guideLanguage === "hindi" ? (
                          <ul className="space-y-2 text-xs text-t-muted leading-relaxed font-sans">
                            <li><span className="text-t-accent font-bold font-mono">1.</span> कंसोल में <code className="bg-black text-[10px] px-1 text-t-accent">8</code> इनपुट करके Enter दबाएं।</li>
                            <li><span className="text-t-accent font-bold font-mono">2.</span> विज्ञापनों का स्तर चुनें (जैसे सोशल मीडिया, इन्फ्लुएंसर या बड़े लेवल विज्ञापन)।</li>
                            <li><span className="text-t-accent font-bold font-mono">3.</span> यह आपके आउटलेट के फुटफॉल और ग्राहकों की संख्या को स्थायी बढ़ावा देता है।</li>
                          </ul>
                        ) : (
                          <ul className="space-y-2 text-xs text-t-muted leading-relaxed font-sans">
                            <li><span className="text-t-accent font-bold font-mono">1.</span> Launch prompt index <code className="bg-black text-[10px] px-1 text-t-accent">8</code> parameters.</li>
                            <li><span className="text-t-accent font-bold font-mono">2.</span> Select target tier coverage: social media spikes, localized prints or digital networks.</li>
                            <li><span className="text-t-accent font-bold font-mono">3.</span> Boosts store footfalls permanently which yields high conversion indexes for sales.</li>
                          </ul>
                        )}
                      </div>
                    </div>

                    {/* Launch Control Panel actions */}
                    <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-t-border/50 justify-between items-center bg-t-bg/20 p-4 rounded-xl">
                      <div className="text-left space-y-0.5">
                        <div className="text-xs font-bold text-t-text">{guideLanguage === "hindi" ? "सिम्युलेटर चलाने के लिए तैयार हैं?" : "Ready to adjust corporate financing parameters?"}</div>
                        <p className="text-[10px] text-t-muted max-w-lg leading-relaxed">
                          {guideLanguage === "hindi" ? "नीचे से सीधे ऑप्शन चुनें, जिससे टर्मिनल खुल जाएगा और आप ऋण लेने, रिपेमेंट करने या विज्ञापनों का प्रबंधन तुरंत कर सकेंगे।" : "Choose an operational quick-launcher below to activate retro engine commands."}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            sendInputToTerminal("6");
                            setIsGameModalOpen(true);
                          }}
                          className="bg-rose-500/10 hover:bg-rose-500/20 text-rose-450 text-[11px] font-bold px-3.5 py-2.5 rounded-lg flex items-center gap-1.5 transition-all font-mono border border-rose-550/30 cursor-pointer"
                        >
                          🏦 Option 6 (Debt)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            sendInputToTerminal("7");
                            setIsGameModalOpen(true);
                          }}
                          className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-[11px] font-bold px-3.5 py-2.5 rounded-lg flex items-center gap-1.5 transition-all font-mono border border-emerald-550/30 cursor-pointer"
                        >
                          📈 Option 7 (Yield)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            sendInputToTerminal("8");
                            setIsGameModalOpen(true);
                          }}
                          className="bg-fuchsia-500/10 hover:bg-fuchsia-500/20 text-fuchsia-400 text-[11px] font-bold px-3.5 py-2.5 rounded-lg flex items-center gap-1.5 transition-all font-mono border border-fuchsia-550/30 cursor-pointer"
                        >
                          📣 Option 8 (Ads)
                        </button>
                      </div>
                    </div>
                  </div>

                </motion.div>
              )}

              {/* TAB 5: REPORTS AND DOWNLOADS */}
              {activeTab === "downloads" && (
                <motion.div
                  key="tab-downloads"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between border-b border-slate-900 pb-3">
                    <div>
                      <h2 className="text-sm font-bold text-white tracking-wider flex items-center gap-1.5 uppercase font-mono">
                        <Download size={16} className="text-amber-500" />
                        Downloadable CSV Audits & Journals
                      </h2>
                      <p className="text-xs text-slate-400">
                        Export historical sheets dynamically generated by Python file handlers.
                      </p>
                    </div>
                    {/* Compile reports option */}
                    <button
                      onClick={() => {
                        sendInputToTerminal("9");
                        setIsGameModalOpen(true);
                      }}
                      className="bg-amber-500/15 border border-amber-500/25 text-amber-500 hover:bg-amber-500/25 text-[11px] font-mono font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer transition-all"
                    >
                      <RefreshCw size={11} />
                      Generate CSV Sheets (Option 9)
                    </button>
                  </div>

                  {reportsList.length === 0 ? (
                    <div className="bg-slate-900/10 border border-slate-900 rounded-xl p-10 text-center space-y-3">
                      <p className="text-xs text-slate-500 italic">
                        No financial audits built in localized files yet. Run Option 9 to compile reports!
                      </p>
                      <button
                        onClick={() => {
                          sendInputToTerminal("9");
                          setIsGameModalOpen(true);
                        }}
                        className="bg-slate-900 border border-slate-800 hover:bg-slate-850 text-slate-300 text-xs px-4 py-2 rounded-lg cursor-pointer"
                      >
                        Trigger Report Compiler Now
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {reportsList.map((rep: any, idx: number) => (
                        <div key={idx} className="bg-slate-900/30 border border-slate-850 p-4 rounded-xl flex items-center justify-between hover:border-slate-800 transition-all">
                          <div className="space-y-1">
                            <div className="text-xs font-bold text-white flex items-center gap-1.5 font-mono">
                              <BookOpen size={13} className="text-amber-500" />
                              {rep.filename}
                            </div>
                            <p className="text-[10px] text-slate-500">
                              Compiled size: {(rep.sizeBytes / 1024).toFixed(2)} KB | Last written: {new Date(rep.mtime).toLocaleString()}
                            </p>
                          </div>
                          
                          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                            <button
                              type="button"
                              onClick={() => openReportViewer(rep.filename)}
                              className="bg-sky-500/10 hover:bg-sky-500/20 text-sky-450 text-[11px] font-bold px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all border border-sky-550/20 cursor-pointer font-sans"
                            >
                              <BookOpen size={13} />
                              {guideLanguage === "hindi" ? "👁️ विवरण देखें" : "👁️ View Sheet"}
                            </button>

                            <button
                              type="button"
                              onClick={() => downloadFileSecurely(rep.filename)}
                              className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 text-[11px] font-bold px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all border border-amber-550/20 cursor-pointer font-sans"
                            >
                              <Download size={13} />
                              📥 Download CSV
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="bg-slate-900/20 border border-slate-850 rounded-xl p-5 text-xs text-slate-400 leading-relaxed space-y-1.5">
                    <div className="font-mono font-bold text-slate-300 uppercase tracking-wide">
                      ⚡ Technical Architecture Note:
                    </div>
                    <p>
                      When you generate or download audits: our Node.js backplane coordinates directly with Python's local CSV standard library handlers. This guarantees actual, verifiable outputs with no mocked properties.
                    </p>
                  </div>

                </motion.div>
              )}

            </AnimatePresence>
          </div>

          {/* Panel footer summary */}
          <div className="h-8 bg-black border-t border-[#2D2F36] px-6 flex items-center justify-between text-[10px] text-[#94A3B8] font-mono shrink-0">
            <span>MOGUL DATABASE VIEWER V1.4.1</span>
            <span>STATE: PARSED OK // REG: DEVT</span>
          </div>
        </div>

        </section>
      </main>

      {/* Interactive Game Play Terminal popup modal */}
      <AnimatePresence>
        {isGameModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-2 sm:p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-5xl bg-t-card border border-t-border rounded-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row h-[92vh] md:h-[680px]"
            >
              {/* Left Side: Vintage CRT Terminal Core (Takes up full space on mobile, 60% on desktop) */}
              <div className="flex-1 flex flex-col h-full overflow-hidden">
                {/* Terminal Title Bar */}
                <div className="bg-t-bg border-b border-t-border px-4 py-3 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-2">
                    <div className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-t-accent"></span>
                    </div>
                    <span className="text-xs font-mono font-bold tracking-wider text-t-accent flex items-center gap-1">
                      LIVE SIMULATION CONSOLE <span className="text-zinc-600 hidden xs:inline">//</span> <span className="text-t-text text-[10px] hidden xs:inline font-normal bg-t-bg/85 px-2 py-0.5 rounded border border-t-border">SID: 0x{sessionId ? sessionId.slice(-4).toUpperCase() : "SYNC"}</span>
                    </span>
                  </div>
                  
                  {/* Close on mobile trigger */}
                  <button
                    onClick={() => setIsGameModalOpen(false)}
                    className="p-1 hover:bg-t-bg rounded-lg text-t-muted hover:text-rose-500 cursor-pointer transition-colors md:hidden"
                    title="Close Console"
                  >
                    <X size={16} />
                  </button>
                </div>
                
                {/* CRT Vintage Terminal Screen Output */}
                <div className="flex-1 terminal-crt p-4 font-mono text-[11px] sm:text-xs leading-relaxed overflow-y-auto bg-black border-0 relative">
                  <div className="text-zinc-500 text-[10px] border-b border-zinc-800 pb-2 mb-3">
                    STDOUT virtual terminal process synchronized.<br />
                    Python Session Hash ID: <span className="text-t-accent font-mono">{sessionId ? "0x" + sessionId.slice(-6).toUpperCase() : "0x00A1"}</span>
                  </div>

                  {/* Render Output Lines */}
                  <div className="whitespace-pre-wrap break-all select-text pb-4 text-slate-100">
                    {terminalLogs ? (
                      parseAnsi(terminalLogs)
                    ) : (
                      <div className="text-amber-500 italic animate-pulse">
                        Awaiting engine responses... Tap any menu choice parameter below to initialize game state.
                      </div>
                    )}
                    <div ref={terminalEndRef} />
                  </div>
                </div>

                {/* Console Inputs Prompt Form */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendInputToTerminal();
                  }}
                  className="p-3 bg-t-bg border-t border-t-border flex gap-2 items-center shrink-0"
                >
                  <span className="font-mono text-t-accent text-xs font-bold pl-1 select-none">
                    mogul@engine:~$
                  </span>
                  <input
                    id="modal-terminal-input"
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Type parameter or option (e.g., 5 then Enter) and submit..."
                    className="flex-1 bg-transparent font-mono text-xs text-t-text border-0 outline-none ring-0 p-1 focus:outline-none placeholder-t-muted/40"
                    autoComplete="off"
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="bg-t-accent hover:opacity-90 text-white dark:text-black text-[10px] font-bold px-4 py-2 rounded-lg uppercase font-sans shrink-0 transition-colors cursor-pointer"
                  >
                    EXECUTE
                  </button>
                </form>

                {/* Console Quick Navigation actions board */}
                <div className="bg-t-bg p-3 border-t border-t-border shrink-0">
                  <div className="text-[9px] font-mono uppercase tracking-wider text-t-muted mb-2 font-bold flex items-center gap-1">
                    <span>⚙️</span> Virtual CLI Hot-Keys (Tap to Auto-type option)
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    <button
                      type="button"
                      onClick={() => sendInputToTerminal("1")}
                      className="bg-t-card hover:bg-t-accent-dim hover:text-t-accent border border-t-border text-t-muted text-[10px] font-mono py-1.5 rounded-lg transition-all cursor-pointer"
                    >
                      1. Stats
                    </button>
                    <button
                      type="button"
                      onClick={() => sendInputToTerminal("2")}
                      className="bg-t-card hover:bg-t-accent-dim hover:text-t-accent border border-t-border text-t-muted text-[10px] font-mono py-1.5 rounded-lg transition-all cursor-pointer"
                    >
                      2. Company
                    </button>
                    <button
                      type="button"
                      onClick={() => sendInputToTerminal("3")}
                      className="bg-t-card hover:bg-t-accent-dim hover:text-t-accent border border-t-border text-t-muted text-[10px] font-mono py-1.5 rounded-lg transition-all cursor-pointer"
                    >
                      3. Products
                    </button>
                    <button
                      type="button"
                      onClick={() => sendInputToTerminal("4")}
                      className="bg-t-card hover:bg-t-accent-dim hover:text-t-accent border border-t-border text-t-muted text-[10px] font-mono py-1.5 rounded-lg transition-all cursor-pointer"
                    >
                      4. Restock
                    </button>
                    <button
                      type="button"
                      onClick={() => sendInputToTerminal("5")}
                      className="bg-t-card hover:bg-t-accent-dim hover:text-t-accent border border-t-border text-t-muted text-[10px] font-mono py-1.5 rounded-lg transition-all cursor-pointer"
                    >
                      5. Manage Staff
                    </button>
                    <button
                      type="button"
                      onClick={() => sendInputToTerminal("6")}
                      className="bg-t-card hover:bg-t-accent-dim hover:text-t-accent border border-t-border text-t-muted text-[10px] font-mono py-1.5 rounded-lg transition-all cursor-pointer"
                    >
                      6. Loans Debt
                    </button>
                    <button
                      type="button"
                      onClick={() => sendInputToTerminal("7")}
                      className="bg-t-card hover:bg-t-accent-dim hover:text-t-accent border border-t-border text-t-muted text-[10px] font-mono py-1.5 rounded-lg transition-all cursor-pointer"
                    >
                      7. Portfolio
                    </button>
                    <button
                      type="button"
                      onClick={() => sendInputToTerminal("8")}
                      className="bg-t-card hover:bg-t-accent-dim hover:text-t-accent border border-t-border text-t-muted text-[10px] font-mono py-1.5 rounded-lg transition-all cursor-pointer"
                    >
                      8. Campaigns
                    </button>
                    <button
                      type="button"
                      onClick={() => sendInputToTerminal("9")}
                      className="bg-t-card hover:bg-amber-500/15 border border-t-border text-amber-500 text-[10px] font-mono py-1.5 rounded-lg col-span-2 font-semibold cursor-pointer transition-all"
                    >
                      9. Build CSV Audits
                    </button>
                    <button
                      type="button"
                      onClick={runNextDaySim}
                      disabled={isRefreshing}
                      className="bg-t-accent hover:opacity-95 text-white dark:text-black font-bold text-[10px] font-mono py-1.5 rounded-lg col-span-2 border border-t-accent/20 cursor-pointer disabled:opacity-50 transition-all shadow-sm"
                    >
                      {isRefreshing ? "SIMULATING..." : "10. End Day & Sleep 😴"}
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Side: High Contrast Bilingual Guide & instructions Drawer (Takes up 40% on desktop) */}
              <div className="w-full md:w-[350px] bg-t-bg border-t md:border-t-0 md:border-l border-t-border shrink-0 flex flex-col h-[40vh] md:h-full overflow-hidden relative">
                {/* Operator Guide Header */}
                <div className="bg-t-card border-b border-t-border px-4 py-3 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-1.5 text-t-text">
                    <BookOpen size={14} className="text-t-accent" />
                    <span className="text-xs font-bold uppercase tracking-wider font-sans">
                      Console Operator Manual
                    </span>
                  </div>

                  {/* High Density Language selectors */}
                  <div className="flex bg-t-bg rounded-lg p-0.5 border border-t-border gap-0.5 select-none shrink-0">
                    <button
                      onClick={() => setGuideLanguage("hindi")}
                      className={`text-[9px] font-medium font-sans px-2 py-1 rounded-md transition-all cursor-pointer ${guideLanguage === "hindi" ? "bg-t-accent text-white dark:text-black font-semibold" : "text-t-muted hover:text-t-text"}`}
                    >
                      हिन्दी
                    </button>
                    <button
                      onClick={() => setGuideLanguage("english")}
                      className={`text-[9px] font-medium font-sans px-2 py-1 rounded-md transition-all cursor-pointer ${guideLanguage === "english" ? "bg-t-accent text-white dark:text-black font-semibold" : "text-t-muted hover:text-t-text"}`}
                    >
                      EN
                    </button>
                  </div>

                  {/* Desktop close trigger */}
                  <button
                    onClick={() => setIsGameModalOpen(false)}
                    className="p-1 hover:bg-t-bg rounded-lg text-t-muted hover:text-rose-500 cursor-pointer transition-colors hidden md:block"
                    title="Close Console Panel"
                  >
                    <X size={15} />
                  </button>
                </div>

                {/* Instructions list scroll room */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {guideLanguage === "hindi" ? (
                    <div className="space-y-4 text-xs leading-relaxed text-t-muted">
                      <div className="bg-t-accent/5 rounded-xl p-3 border border-t-accent/15 text-[11px] text-t-muted text-left">
                        <strong className="text-t-text block mb-1">💡 सबसे ज़रूरी नियम:</strong>
                        टर्मिनल एक <strong>Interactive Sequence (क्रम)</strong> में चलता है। जब भी आप कोई ऑप्शन नंबर चुनते हैं, तो वह आपसे अगला सवाल पूछता है। आपको केवल नीचे उत्तर टाइप करके <strong className="text-t-accent">EXECUTE</strong> दबाना है!
                      </div>

                      <div className="space-y-2.5 text-left">
                        <div className="text-[11px] font-mono font-bold uppercase text-t-accent tracking-wider border-b border-t-border pb-1">
                          💼 STAFF MANAGE कैसे करें? (Option 5)
                        </div>
                        <ol className="list-decimal list-inside space-y-1.5 pl-0.5 text-t-muted">
                          <li>पहला इनपुट: <span className="bg-black text-[10px] px-1 py-0.5 font-mono text-t-accent rounded">5</span> डाल कर Enter दबाएं।</li>
                          <li>अगला सवाल <strong>Sub-choice</strong> पूछेगा। इनमें से एक चुनें:
                            <p className="pl-4 text-[11px] text-t-text space-y-1 mt-1 font-mono">
                              • <b className="text-t-accent">1</b> = Hire employee (भर्ती)<br/>
                              • <b className="text-t-accent">4</b> = Fire employee (निकालना)<br/>
                              • <b className="text-t-accent">5</b> = Promote / Boost score (प्रमोट)
                            </p>
                          </li>
                          <li>इसके बाद terminal जो भी पूछे (जैसे Staff ID या Name), उसे लिखें और <span className="text-t-text font-semibold">Enter</span> दबाते जाएं।</li>
                          <li>आखिरी सवाल का जवाब देने के बाद सिस्टम मुख्य स्क्रीन पर लौट आएगा!</li>
                        </ol>
                      </div>

                      <div className="space-y-2 text-left">
                        <div className="text-[11px] font-mono font-bold uppercase text-t-accent tracking-wider border-b border-t-border pb-1">
                          📦 INVENTORY RESTOCK (Option 4)
                        </div>
                        <p className="text-t-muted">
                          अगर आपके मुख्य प्रोडक्ट्स आउट ऑफ़ स्टॉक हैं, तो 4 दबाएं, फिर वह जो प्रोडक्ट नंबर पूछे वह चुनें और खरीदे जाने वाले यूनिट्स डालें।
                        </p>
                      </div>

                      <div className="space-y-2 text-left">
                        <div className="text-[11px] font-mono font-bold uppercase text-t-accent tracking-wider border-b border-t-border pb-1">
                          💰 LOANS DEBT (Option 6)
                        </div>
                        <p className="text-t-muted">
                          नकद की कमी होने पर '6' दबाएं। यह आपको बैंक से कर्ज लेने (1) या पुराने कर्ज चुकाने (2) का ऑफर देगा।
                        </p>
                      </div>

                      <div className="space-y-2 text-left">
                        <div className="text-[11px] font-mono font-bold uppercase text-t-accent tracking-wider border-b border-t-border pb-1">
                          📈 TIME TICK: NEXT DAY (Option 10)
                        </div>
                        <p className="text-t-muted">
                          दैनिक चक्र बदलने, ब्याज चुकाने और कर्मचारियों की वेतन गणना लागू करने के लिए '10' दबाएं।
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4 text-xs leading-relaxed text-t-muted">
                      <div className="bg-t-accent/5 rounded-xl p-3 border border-t-accent/15 text-[11px] text-t-muted text-left">
                        <strong className="text-t-text block mb-1">💡 Core Operative Rule:</strong>
                        The terminal works sequentially. Once an option is chosen, the engine prompts for detail arguments. Type each answer into prompt value field and press <strong className="text-t-accent">EXECUTE</strong>.
                      </div>

                      <div className="space-y-2.5 text-left">
                        <div className="text-[11px] font-mono font-bold uppercase text-t-accent tracking-wider border-b border-t-border pb-1">
                          💼 STAFF WIZARD (Option 5)
                        </div>
                        <ol className="list-decimal list-inside space-y-1.5 pl-0.5 text-t-muted">
                          <li>Send <span className="bg-black text-[10px] px-1 py-0.5 font-mono text-t-accent rounded">5</span> as default root value input.</li>
                          <li>Choose <strong>Sub-choice action indices</strong>:
                            <p className="pl-4 text-[11px] text-t-text space-y-1 mt-1 font-mono">
                              • <b className="text-t-accent">1</b> = Hire employee<br/>
                              • <b className="text-t-accent">4</b> = Dismiss active staff<br/>
                              • <b className="text-t-accent">5</b> = Boost performance rating
                            </p>
                          </li>
                          <li>Input detail values (ID, applicant legal name, negotiated salary scale) sequentially.</li>
                          <li>Wait for <code className="text-t-accent">COMMAND SYNCHRONIZED</code> message logs signaling successful commitment.</li>
                        </ol>
                      </div>

                      <div className="space-y-2 text-left">
                        <div className="text-[11px] font-mono font-bold uppercase text-t-accent tracking-wider border-b border-t-border pb-1">
                          📦 PURCHASE STOCK (Option 4)
                        </div>
                        <p className="text-t-muted">
                          Send option '4', choose product identifier catalog indexes, and supply volume specifications to meet physical storage restocks without lost margins.
                        </p>
                      </div>

                      <div className="space-y-2 text-left">
                        <div className="text-[11px] font-mono font-bold uppercase text-t-accent tracking-wider border-b border-t-border pb-1">
                          🏦 RE-SCHEDULING TERM LOANS (Option 6)
                        </div>
                        <p className="text-t-muted">
                          Tap option '6' to unlock bank agreements. Allows acquisition of urgent credits of ₹20,000 or repayment of existing loans.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Guide Footer */}
                <div className="p-3.5 bg-t-card border-t border-t-border text-[9px] font-mono text-t-muted text-center shrink-0">
                  SYSTEM READY // PRESS ENTER OR TAB ACTIONS
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Dual User Profile and Company Profile popup modal */}
      <AnimatePresence>
        {isProfileModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              className="w-full max-w-4xl bg-t-card border border-t-border rounded-2xl overflow-hidden shadow-2xl flex flex-col"
            >
              {/* Modal Header */}
              <div className="bg-t-bg border-b border-t-border px-5 py-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <User size={18} className="text-t-accent" />
                  <span className="text-xs sm:text-sm font-mono font-bold uppercase tracking-wider text-t-text">
                    Executive Profile & Company Registry // SYSTEM_ID_0x{sessionId ? sessionId.slice(-3).toUpperCase() : "SEC"}
                  </span>
                </div>
                <button
                  onClick={() => setIsProfileModalOpen(false)}
                  className="p-1.5 hover:bg-t-bg rounded-lg transition-all text-t-muted hover:text-t-text cursor-pointer"
                  title="Close Registry"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Modal Content - Dual Column Grid */}
              <div className="p-4 sm:p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-6 bg-t-bg">
                
                {/* LEFT COLUMN: User Profile Panel (CEO Identity Cards) */}
                <div className="bg-t-card border border-t-border/80 p-5 rounded-xl space-y-4 flex flex-col relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-8 text-t-text/5 font-mono text-7xl select-none pointer-events-none font-bold">
                    CEO
                  </div>

                  <div className="flex items-center gap-4 border-b border-t-border pb-4">
                    <div className="w-12 h-12 rounded-full bg-t-accent-dim border border-t-accent/30 flex items-center justify-center text-t-accent font-mono font-bold text-lg shadow-[0_0_10px_rgba(34,197,94,0.15)]">
                      CEO
                    </div>
                    <div>
                      <span className="text-[10px] text-t-accent tracking-widest font-mono block">EXECUTIVE MOGUL</span>
                      <div className="text-lg font-bold text-t-text leading-tight">
                        {dashboardData?.player?.name || "Tycoon Mogul"}
                      </div>
                    </div>
                  </div>

                  {/* Experience & Level */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-t-muted font-mono">Current Career Level:</span>
                      <span className="text-t-accent font-bold uppercase text-[11px]">
                        LEVEL {dashboardData?.player?.experience_level || 1} • {dashboardData?.player?.level_title || "STARTUP"}
                      </span>
                    </div>
                    
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-t-muted font-mono">
                        <span>XP Progress</span>
                        <span>{getProgressPercentage().toFixed(0)}%</span>
                      </div>
                      <div className="w-full bg-t-bg h-2.5 rounded-full overflow-hidden border border-t-border p-0.5">
                        <div 
                          className="progress-fill h-full bg-t-accent rounded-full"
                          style={{ width: `${getProgressPercentage()}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Personal Stats Table */}
                  <div className="bg-t-bg/50 border border-t-border rounded-xl p-4.5 space-y-2.5 font-mono text-xs">
                    <div className="flex justify-between items-center text-t-text/80">
                      <span className="text-t-muted">Founder Code:</span>
                      <span className="text-t-text font-semibold">0x{sessionId ? sessionId.slice(-6).toUpperCase() : "SYNC"}</span>
                    </div>
                    <div className="flex justify-between items-center text-t-text/80">
                      <span className="text-t-muted">Primary Email Account:</span>
                      <span className="text-t-text select-all font-semibold">{dashboardData?.player?.contact || "ceo@zenith.corp"}</span>
                    </div>
                    <div className="flex justify-between items-center text-t-text/80">
                      <span className="text-t-muted">Current Status:</span>
                      <span className="text-t-accent font-bold flex items-center gap-1 text-[11px]">
                        <span className="h-1.5 w-1.5 rounded-full bg-t-accent animate-pulse"></span> SYSTEM ACTIVE
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-t-text/80">
                      <span className="text-t-muted">Next Milestone Cap:</span>
                      <span className="text-amber-500 font-extrabold">{getNextMilestoneGoal()}</span>
                    </div>
                  </div>
                  
                  <p className="text-[10px] text-t-muted italic mt-auto leading-relaxed">
                     Your experience level expands as the company net worth exceeds financial levels benchmarks. Keep buying assets to level up!
                  </p>
                </div>

                {/* RIGHT COLUMN: Company Profile Panel (Corporate Headquarters) */}
                <div className="bg-t-card border border-t-border/80 p-5 rounded-xl space-y-4 flex flex-col relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-8 text-t-text/5 font-mono text-7xl select-none pointer-events-none font-bold">
                    HQ
                  </div>

                  <div className="flex items-center gap-4 border-b border-t-border pb-4">
                    <div className="w-12 h-12 rounded-full bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-500 font-mono font-bold text-lg">
                      HQ
                    </div>
                    <div>
                      <span className="text-[10px] text-sky-500 tracking-widest font-mono block">CORPORATE REGISTRY</span>
                      <div className="text-lg font-bold text-t-text leading-tight italic">
                        {dashboardData?.player?.company_name?.toUpperCase() || "ZENITH LOGISTICS GROUP"}
                      </div>
                    </div>
                  </div>

                  {/* Financials & Assets Summary */}
                  <div className="space-y-3">
                    <div className="text-xs font-semibold text-t-muted font-mono border-b border-t-border pb-1.5">
                      CONSOLIDATED ACCOUNTING LEDGER:
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="bg-t-bg/50 p-2.5 rounded-lg border border-t-border/60">
                        <span className="text-[10px] text-t-muted font-mono block">LIQUID CAPITAL</span>
                        <span className="text-xs sm:text-sm font-bold text-t-accent font-mono">
                          ₹{(dashboardData?.financials?.cash || 50000).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                        </span>
                      </div>
                      <div className="bg-t-bg/50 p-2.5 rounded-lg border border-t-border/60">
                        <span className="text-[10px] text-t-muted font-mono block">ESTIMATED WORTH</span>
                        <span className="text-xs sm:text-sm font-bold text-amber-500 font-mono">
                          ₹{(dashboardData?.financials?.net_worth || 50000).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                        </span>
                      </div>
                      <div className="bg-t-bg/50 p-2.5 rounded-lg border border-t-border/60">
                        <span className="text-[10px] text-t-muted font-mono block">STOCK HOLDINGS</span>
                        <span className="text-xs sm:text-sm font-semibold text-sky-500 font-mono">
                          ₹{(dashboardData?.financials?.inventory_valuation || 0).toLocaleString()}
                        </span>
                      </div>
                      <div className="bg-t-bg/50 p-2.5 rounded-lg border border-t-border/60">
                        <span className="text-[10px] text-t-muted font-mono block">YIELD DEPOSITS</span>
                        <span className="text-xs sm:text-sm font-semibold text-indigo-500 font-mono">
                          ₹{(dashboardData?.financials?.investments_valuation || 0).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Footprints & Tax Status */}
                  <div className="border-t border-t-border/60 pt-3 space-y-2 text-xs font-mono">
                    <div className="flex justify-between text-t-text/80">
                      <span className="text-t-muted">Retail Footprint:</span>
                      <span className="text-t-text font-semibold">{dashboardData?.branches?.length || 1} Branches</span>
                    </div>
                    <div className="flex justify-between text-t-text/80">
                      <span className="text-t-muted">Staff Workforce:</span>
                      <span className="text-t-text font-semibold">{dashboardData?.employees_list?.length || 0} active employees</span>
                    </div>
                    <div className="flex justify-between text-t-text/80">
                      <span className="text-t-muted">FLAT Corporate Tax:</span>
                      <span className="text-rose-500 font-bold">{dashboardData?.financials?.tax_bracket_percentage || 5.0}% Flat Rate</span>
                    </div>
                  </div>
                </div>

              </div>

              {/* Modal Footer */}
              <div className="bg-t-bg border-t border-t-border px-5 py-4 flex items-center justify-between text-[10px] text-t-muted font-mono">
                <span>PORT STATUS: BACKEND CONNECTED</span>
                <button
                  onClick={() => setIsProfileModalOpen(false)}
                  className="bg-t-accent hover:opacity-90 text-white dark:text-black font-semibold text-xs py-2 px-5 rounded-xl transition-all font-sans cursor-pointer shadow-md"
                >
                  Return to Headquarters
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Login / Corporate Configuration Setup Modal */}
      <AnimatePresence>
        {isLoginModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-t-card border border-t-border w-full max-w-md rounded-2xl overflow-hidden shadow-2xl flex flex-col"
            >
              {/* Header */}
              <div className="bg-t-bg border-b border-t-border p-4.5 flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-t-accent tracking-wider uppercase flex items-center gap-1.5">
                  <Building size={14} /> Establish Corporate Identity
                </span>
                <button
                  onClick={() => setIsLoginModalOpen(false)}
                  className="p-1.5 hover:bg-t-bg rounded-lg text-t-muted hover:text-t-text cursor-pointer transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Form Content */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  startFreshGameWithProfile(ceoName, ceoContact, companyName, startDifficulty);
                  setIsLoginModalOpen(false);
                }}
                className="p-6 space-y-4 text-left"
              >
                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-t-muted block">
                    Chief Executive Officer (CEO) Name
                  </label>
                  <input
                    type="text"
                    required
                    value={ceoName}
                    onChange={(e) => setCeoName(e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full bg-t-bg border border-t-border px-3.5 py-2.5 rounded-xl text-sm text-t-text focus:outline-none focus:border-t-accent transition-all font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-t-muted block">
                    Executive Communication Email
                  </label>
                  <input
                    type="email"
                    required
                    value={ceoContact}
                    onChange={(e) => setCeoContact(e.target.value)}
                    placeholder="e.g. aarav@zenith.corp"
                    className="w-full bg-t-bg border border-t-border px-3.5 py-2.5 rounded-xl text-sm text-t-text focus:outline-none focus:border-t-accent transition-all font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-t-muted block">
                    Registered Company Trade Name
                  </label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Zenith Solutions Group"
                    className="w-full bg-t-bg border border-t-border px-3.5 py-2.5 rounded-xl text-sm text-t-text focus:outline-none focus:border-t-accent transition-all font-mono"
                  />
                </div>

                <div className="space-y-1.5 text-left">
                  <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-t-muted block">
                    Initial Startup Financing Tier
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setStartDifficulty("easy")}
                      className={`py-2 rounded-xl border text-xs font-bold font-mono transition-all cursor-pointer flex flex-col items-center justify-center ${startDifficulty === "easy" ? "bg-t-accent-dim border-t-accent text-t-accent shadow-sm" : "bg-t-bg border-t-border text-t-muted hover:text-t-text"}`}
                    >
                      EASY
                      <span className="block text-[8px] font-normal opacity-70 font-sans mt-0.5 font-mono">₹100,000</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStartDifficulty("medium")}
                      className={`py-2 rounded-xl border text-xs font-bold font-mono transition-all cursor-pointer flex flex-col items-center justify-center ${startDifficulty === "medium" ? "bg-t-accent-dim border-t-accent text-t-accent shadow-sm" : "bg-t-bg border-t-border text-t-muted hover:text-t-text"}`}
                    >
                      STANDARD
                      <span className="block text-[8px] font-normal opacity-70 font-sans mt-0.5 font-mono">₹50,000</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStartDifficulty("hard")}
                      className={`py-2 rounded-xl border text-xs font-bold font-mono transition-all cursor-pointer flex flex-col items-center justify-center ${startDifficulty === "hard" ? "bg-t-accent-dim border-t-accent text-t-accent shadow-sm" : "bg-t-bg border-t-border text-t-muted hover:text-t-text"}`}
                    >
                      HARD
                      <span className="block text-[8px] font-normal opacity-70 font-sans mt-0.5 font-mono">₹20,000</span>
                    </button>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full bg-t-accent hover:opacity-95 text-white dark:text-black text-xs font-bold py-3.5 rounded-xl shadow-[0_4px_12px_rgba(34,197,94,0.15)] hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer uppercase font-mono flex items-center justify-center gap-1.5"
                  >
                    <Sparkles size={14} className="text-white dark:text-black" /> Launch Business Empire
                  </button>
                </div>
              </form>

              {/* Footer info */}
              <div className="bg-t-bg border-t border-t-border/60 px-6 py-4 text-[10px] text-t-muted leading-relaxed font-mono">
                Establishing an identity fires up a standalone sandboxed thread of our Python Game State compiler. Old saves can be wiped if requested.
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Settings Modal (Theme, sound wave simulation, speed rates, backup codes) */}
      <AnimatePresence>
        {isSettingsModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-t-card border border-t-border w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl flex flex-col"
            >
              {/* Header */}
              <div className="bg-t-bg border-b border-t-border p-4.5 flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-t-text tracking-wider uppercase flex items-center gap-1.5">
                  <SettingsIcon size={14} className="text-t-accent" /> Corporate Settings & Control Panel
                </span>
                <button
                  onClick={() => setIsSettingsModalOpen(false)}
                  className="p-1.5 hover:bg-t-bg rounded-lg text-t-muted hover:text-t-text cursor-pointer transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Form Content */}
              <div className="p-6 space-y-6 overflow-y-auto max-h-[75vh] text-left">
                
                {/* 1. Theme Configuration */}
                <div className="space-y-3.5 border-b border-t-border pb-5">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <span className="text-xs font-bold text-t-text block">Visual Environment Style</span>
                      <span className="text-[11px] text-t-muted">Toggle between Light/Bright and Dark themes dynamically.</span>
                    </div>
                    {/* Theme Buttons */}
                    <div className="flex bg-t-bg border border-t-border rounded-xl p-1 gap-1 self-start sm:self-center">
                      <button
                        onClick={() => { setTheme("dark"); localStorage.setItem("tycoon_selected_theme", "dark"); }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono flex items-center gap-1 transition-all cursor-pointer ${theme === "dark" ? "bg-t-card text-t-accent shadow-sm" : "text-t-muted hover:text-t-text"}`}
                      >
                        <Moon size={12} /> Dark Mode
                      </button>
                      <button
                        onClick={() => { setTheme("light"); localStorage.setItem("tycoon_selected_theme", "light"); }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono flex items-center gap-1 transition-all cursor-pointer ${theme === "light" ? "bg-white text-t-accent shadow-md border border-slate-200" : "text-t-muted hover:text-t-text"}`}
                      >
                        <Sun size={12} /> Bright Mode
                      </button>
                    </div>
                  </div>
                </div>

                {/* 2. Simulation Frequency (Automated Game Speed) */}
                <div className="space-y-3.5 border-b border-t-border pb-5">
                  <div>
                    <span className="text-xs font-bold text-t-text block">Core Simulation Speed Rate</span>
                    <span className="text-[11px] text-t-muted">Automate sequence cycles without manual Day-simulation prompts.</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => setSimSpeed("manual")}
                      className={`py-2 rounded-lg border text-xs font-bold font-mono transition-all cursor-pointer ${simSpeed === "manual" ? "bg-t-accent-dim border-t-accent text-t-accent" : "bg-t-bg border-t-border text-t-muted hover:border-zinc-500"}`}
                    >
                      🎛️ Manual Run
                      <span className="block text-[8px] font-normal opacity-70 font-sans mt-0.5">Trigger Days manual</span>
                    </button>
                    <button
                      onClick={() => setSimSpeed("auto-3s")}
                      className={`py-2 rounded-lg border text-xs font-bold font-mono transition-all cursor-pointer ${simSpeed === "auto-3s" ? "bg-t-accent-dim border-t-accent text-t-accent" : "bg-t-bg border-t-border text-t-muted hover:border-zinc-500"}`}
                    >
                      ⚡ Hyper Auto (3s)
                      <span className="block text-[8px] font-normal opacity-70 font-sans mt-0.5">Cycle Day every 3s</span>
                    </button>
                    <button
                      onClick={() => setSimSpeed("auto-10s")}
                      className={`py-2 rounded-lg border text-xs font-bold font-mono transition-all cursor-pointer ${simSpeed === "auto-10s" ? "bg-t-accent-dim border-t-accent text-t-accent" : "bg-t-bg border-t-border text-t-muted hover:border-zinc-500"}`}
                    >
                      ⏳ Relaxed Auto (10s)
                      <span className="block text-[8px] font-normal opacity-70 font-sans mt-0.5">Cycle Day every 10s</span>
                    </button>
                  </div>
                </div>

                {/* 3. Audio Boardroom Lounge Hum Simulator */}
                <div className="space-y-3.5 border-b border-t-border pb-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-t-text block">Lounge Sound Simulation (Web Audio)</span>
                      <span className="text-[11px] text-t-muted">Generates smooth corporate background boardroom waves dynamically.</span>
                    </div>
                    <button
                      onClick={() => setSoundEnabled(!soundEnabled)}
                      className={`p-2.5 rounded-lg bg-t-bg border border-t-border transition-all flex items-center justify-center cursor-pointer ${soundEnabled ? "text-t-accent border-t-accent/40 bg-t-accent-dim/30" : "text-t-muted"}`}
                    >
                      {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
                    </button>
                  </div>

                  {soundEnabled && (
                    <div className="bg-t-bg p-3.5 rounded-xl border border-t-border space-y-2">
                      <div className="flex justify-between items-center text-[10px] text-t-muted font-mono">
                        <span>Lounge Volume Level</span>
                        <span>{volume}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={volume}
                        onChange={(e) => setVolume(Number(e.target.value))}
                        className="w-full h-1 bg-t-border rounded-lg appearance-none cursor-pointer accent-t-accent"
                      />
                    </div>
                  )}
                </div>

                {/* 4. Automated Backup persistence (Auto-Save) */}
                <div className="flex items-center justify-between border-b border-t-border pb-5">
                  <div>
                    <span className="text-xs font-bold text-t-text block">Dynamic Auto-Backup (Auto-Save)</span>
                    <span className="text-[11px] text-t-muted">Regularly persist active registers in Local SQLite JSON indices.</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={autoSaveEnabled}
                    onChange={(e) => setAutoSaveEnabled(e.target.checked)}
                    className="w-4 h-4 text-t-accent bg-t-bg border-t-border rounded focus:ring-t-accent focus:ring-2 accent-t-accent cursor-pointer"
                  />
                </div>

                {/* 5. JSON Raw Ledger Imports / Exports */}
                <div className="space-y-2.5 border-b border-t-border pb-5">
                  <span className="text-xs font-bold text-t-text block">Raw Console Ledger Backup (Exporters)</span>
                  <span className="text-[11px] text-t-muted block mb-2 font-sans">Backup or share your current corporate finances dictionary objects!</span>
                  <div className="bg-t-bg border border-t-border rounded-xl p-3 flex flex-col gap-2 relative">
                    <pre className="text-[9px] text-[#22C55E] dark:text-[#4ADE80] font-mono overflow-x-auto max-h-24 leading-normal select-all">
                      {JSON.stringify(dashboardData || {}, null, 2)}
                    </pre>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(JSON.stringify(dashboardData || {}));
                        alert("Consolidated financial ledger successfully copied to clipboard!");
                      }}
                      className="bg-[#166534] hover:bg-[#22C55E] text-white hover:text-black self-end text-[10px] font-mono font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer"
                    >
                      💾 Copy State JSON
                    </button>
                  </div>
                </div>

                {/* 6. Advanced Diagnostics Terminal */}
                <div className="space-y-2">
                  <button
                    onClick={() => setDevLogsVisible(!devLogsVisible)}
                    className="text-xs text-t-accent hover:underline flex items-center gap-1 font-mono font-bold cursor-pointer"
                  >
                    {devLogsVisible ? "▼ Disable Diagnostics Tools" : "▶ Enable Diagnostics Tools"}
                  </button>

                  {devLogsVisible && (
                    <div className="bg-t-bg border border-t-border rounded-xl p-4 space-y-3 font-mono text-[10px] text-t-muted leading-normal">
                      <div className="flex justify-between border-b border-t-border pb-1">
                        <span>SANDBOX PORT:</span>
                        <span className="text-t-text">3000 (Proxy routed via NGINX)</span>
                      </div>
                      <div className="flex justify-between border-b border-t-border pb-1">
                        <span>ACTIVE REGISTRAR ID:</span>
                        <span className="text-t-accent">{sessionId}</span>
                      </div>
                      <div className="flex justify-between border-b border-t-border pb-1">
                        <span>ENGINE PROCESS TYPE:</span>
                        <span className="text-t-text">Python OOP Daemon Streamer</span>
                      </div>
                      <div className="flex justify-between border-b border-t-border pb-1">
                        <span>DATABASE PERSISTENCE:</span>
                        <span className="text-t-text">Isolating Multi-Session JSON Registers</span>
                      </div>
                      <div className="flex justify-between">
                        <span>RE-ESTABLISH DAEMON CONNECTION:</span>
                        <button
                          onClick={async () => {
                            if (confirm("Restart current background python session safely?")) {
                              setTerminalLogs((prev) => prev + "\n[DIAGNOSTIC WORKSPACE ALERT] Safely restarting python daemon threads...\n");
                              await fetch("/api/terminal/start", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ sessionId })
                              });
                            }
                          }}
                          className="text-rose-500 hover:text-rose-400 font-bold cursor-pointer transition-colors"
                        >
                          [REBOOT DAEMON]
                        </button>
                      </div>
                    </div>
                  )}
                </div>

              </div>

              {/* Modal Footer */}
              <div className="bg-t-bg border-t border-t-border px-5 py-4 flex items-center justify-between text-[10px] text-t-muted font-mono">
                <span>SYSTEM VERSION 2.6.4 // COMPILING OK</span>
                <button
                  onClick={() => setIsSettingsModalOpen(false)}
                  className="bg-t-accent hover:opacity-90 text-white font-semibold text-xs py-2 px-5 rounded-xl transition-all font-sans cursor-pointer shadow-md"
                >
                  Apply Settings
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Interactive Candidate Hiring Application Modal */}
      <AnimatePresence>
        {isHireModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-t-card border border-t-border w-full max-w-md rounded-2xl overflow-hidden shadow-2xl flex flex-col"
            >
              {/* Header */}
              <div className="bg-t-bg border-b border-t-border p-4.5 flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-t-text tracking-wider uppercase flex items-center gap-1.5">
                  <UserPlus size={14} className="text-t-accent" /> Register Corporate Candidate ID
                </span>
                <button
                  type="button"
                  onClick={() => setIsHireModalOpen(false)}
                  className="p-1.5 hover:bg-t-bg rounded-lg text-t-muted hover:text-t-text cursor-pointer transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Form Content */}
              <form onSubmit={handleHireEmployee} className="p-6 space-y-4 text-left">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-t-muted block">
                    Auto Assigned Registrar ID
                  </label>
                  <input
                    type="text"
                    value={hireId}
                    readOnly
                    className="w-full bg-t-bg text-t-muted border border-t-border rounded-xl px-3.5 py-2.5 text-xs font-mono font-bold outline-none cursor-not-allowed select-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-t-muted block">
                    Full Candidate Legal Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter full name of applicant..."
                    value={hireName}
                    onChange={(e) => setHireName(e.target.value)}
                    className="w-full bg-t-bg text-t-text border border-t-border rounded-xl px-3.5 py-2.5 text-xs font-sans outline-none focus:border-t-accent focus:ring-1 focus:ring-t-accent/25 transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-t-muted block">
                    Direct Contact details / Phone
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. +91 98765 43210"
                    value={hireContact}
                    onChange={(e) => setHireContact(e.target.value)}
                    className="w-full bg-t-bg text-t-text border border-t-border rounded-xl px-3.5 py-2.5 text-xs font-mono outline-none focus:border-t-accent focus:ring-1 focus:ring-t-accent/25 transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-t-muted block">
                    Role & Operations Assignment
                  </label>
                  <select
                    value={hireRole}
                    onChange={(e) => setHireRole(e.target.value)}
                    className="w-full bg-t-bg text-t-text border border-t-border rounded-xl px-3.5 py-2.5 text-xs font-sans outline-none focus:border-t-accent focus:ring-1 focus:ring-t-accent/25 transition-all cursor-pointer bg-t-card"
                  >
                    <option value="Junior Sales clerk">Junior Sales clerk (₹450/day Base)</option>
                    <option value="Intermediate Accountant">Intermediate Accountant (₹950/day Base)</option>
                    <option value="Director of Research Development">Director of Research Development (₹1,500/day Base)</option>
                    <option value="Corporate Operations Lead">Corporate Operations Lead (₹2,200/day Base)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-t-muted block">
                    Negotiated Daily Salary Expense (₹ Scale)
                  </label>
                  <input
                    type="number"
                    required
                    min="100"
                    max="10000"
                    value={hireSalary}
                    onChange={(e) => setHireSalary(e.target.value)}
                    className="w-full bg-t-bg text-t-text border border-t-border rounded-xl px-3.5 py-2.5 text-xs font-mono outline-none focus:border-t-accent focus:ring-1 focus:ring-t-accent/25 transition-all"
                  />
                  <span className="text-[9px] text-t-muted leading-tight block pt-0.5">
                    Setting an appropriate salary scale boosts relative loyalty and stabilizes daily output.
                  </span>
                </div>

                <div className="pt-3 flex items-center justify-end gap-3 border-t border-t-border/50">
                  <button
                    type="button"
                    onClick={() => setIsHireModalOpen(false)}
                    className="bg-t-bg hover:bg-t-border text-t-text text-xs font-semibold py-2.5 px-4 rounded-xl cursor-pointer transition-colors font-sans"
                  >
                    Cancel Selection
                  </button>
                  <button
                    type="submit"
                    className="bg-t-accent hover:opacity-95 text-white dark:text-black text-xs font-bold py-2.5 px-5 rounded-xl uppercase font-mono tracking-wide cursor-pointer flex items-center gap-1 shadow-md transition-all active:scale-[0.98]"
                  >
                    <Sparkles size={11} className="text-white dark:text-black" /> Seal Active Contract
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 📊 Interactive CSV Spreadsheet & PDF Print Auditor Viewer Modal */}
      <AnimatePresence>
        {isReportViewerOpen && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto" id="printable-report-wrapper">
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.15 }}
              className="bg-t-card border border-t-border w-full max-w-5xl rounded-2xl overflow-hidden shadow-2xl flex flex-col h-[85vh]"
            >
              {/* Modal Header */}
              <div className="bg-t-bg border-b border-t-border p-4.5 flex items-center justify-between no-print shrink-0">
                <div className="flex items-center gap-2">
                  <BookOpen size={16} className="text-t-accent" />
                  <span className="text-xs sm:text-sm font-mono font-bold uppercase tracking-wider text-t-text">
                    {guideLanguage === "hindi" ? "📊 कॉर्पोरेट ऑडिट रिपोर्ट व्यूअर" : "📊 Corporate Audit & Financial Ledger Viewer"}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="font-mono text-[10px] text-t-muted bg-slate-1000 dark:bg-slate-950 px-2 py-1 rounded border border-t-border">
                    {selectedReportName}
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsReportViewerOpen(false)}
                    className="p-1.5 hover:bg-t-bg rounded-lg text-t-muted hover:text-rose-400 cursor-pointer transition-colors"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              {/* Printable Header - Only visible during system print flow */}
              <div className="hidden print:block p-8 border-b-2 border-slate-900 text-slate-1000">
                <div className="flex justify-between items-start">
                  <div>
                    <h1 className="text-2xl font-black uppercase tracking-tight">{dashboardData?.player?.company_name || "ZENITH LOGISTICS"}</h1>
                    <p className="text-xs font-mono">CEO: {dashboardData?.player?.name || "Tycoon Mogul"}</p>
                    <p className="text-xs font-mono">Date Compiled: {new Date().toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <h2 className="text-lg font-bold uppercase font-mono">FINANCIAL AUDIT STATEMENT</h2>
                    <p className="text-xs font-mono bg-slate-100 px-2 py-1 inline-block border border-slate-300 rounded font-semibold mt-1">file: {selectedReportName}</p>
                  </div>
                </div>
              </div>

              {/* Modal Content - Table list with customized columns */}
              <div className="p-5 overflow-auto flex-1 bg-t-bg/45 dark:bg-black/20 font-mono">
                {isFetchingReport ? (
                  <div className="h-full flex flex-col items-center justify-center space-y-3 no-print">
                    <RefreshCw className="text-t-accent animate-spin" size={32} />
                    <p className="text-xs text-t-muted font-mono tracking-wider uppercase animate-pulse">
                      {guideLanguage === "hindi" ? "सर्वर से डेटा प्राप्त किया जा रहा है..." : "Fusing dynamic spreadsheet datasets..."}
                    </p>
                  </div>
                ) : !selectedReportContent || selectedReportContent.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-2 no-print">
                    <p className="text-xs text-t-muted italic">
                      {guideLanguage === "hindi" ? "इस रिपोर्ट में कोई उपयुक्त पंक्तियां नहीं मिलीं।" : "Null dataset parameters parsed inside targeted audit sheet."}
                    </p>
                  </div>
                ) : (
                  <div className="border border-t-border/50 rounded-xl overflow-hidden shadow-sm bg-t-card/50 print:border-none print:shadow-none">
                    <table className="w-full text-left whitespace-nowrap min-w-max border-collapse">
                      <thead>
                        <tr className="bg-slate-950/80 border-b border-t-border/60 text-[11px] font-bold text-t-accent uppercase tracking-wider print:bg-slate-100 print:text-black">
                          {selectedReportContent[0].map((header, colIdx) => (
                            <th key={colIdx} className="px-5 py-3 font-semibold font-mono">
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-t-border/20 text-xs text-t-text print:text-black print:divide-slate-200">
                        {selectedReportContent.slice(1).map((row, rowIdx) => (
                          <tr key={rowIdx} className="hover:bg-slate-900/40 transition-colors print:hover:bg-transparent">
                            {row.map((cell, colIdx) => (
                              <td key={colIdx} className="px-5 py-2.5 font-mono">
                                {cell.startsWith("₹") || cell.startsWith("Day") || !isNaN(Number(cell.replace(/[%₹,]/g, ""))) ? (
                                  <span className="font-bold text-slate-250 dark:text-slate-200 print:text-black">{cell}</span>
                                ) : (
                                  <span className="text-slate-400 print:text-slate-700">{cell}</span>
                                )}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Modal Footer / Download & Print Controller */}
              <div className="bg-t-bg border-t border-t-border px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 no-print shrink-0">
                <div className="text-[10px] text-t-muted font-mono leading-relaxed max-w-md text-center sm:text-left">
                  {guideLanguage === "hindi" ? (
                    <span>💡 आप <strong>'प्रिंट / PDF सहेजें'</strong> दबाकर इसे सीधे PDF या प्रिंटर आउटपुट के रूप में निर्यात कर सकते हैं। हमारा बिल्ट-इन क्लीन प्रिंट लेआउट केवल आवश्यक विवरणों को ही सहेजता है।</span>
                  ) : (
                    <span>💡 Tap <strong>'Print Report / Save PDF'</strong> to isolate and export this datasheet document cleanly as an un-pixelated high quality vector paper index.</span>
                  )}
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                  <button
                    type="button"
                    onClick={() => setIsReportViewerOpen(false)}
                    className="w-full sm:w-auto bg-slate-900 border border-t-border hover:bg-slate-850 text-t-text text-xs font-semibold py-2.5 px-4.5 rounded-xl cursor-pointer transition-colors"
                  >
                    {guideLanguage === "hindi" ? "बंद करें" : "Close Window"}
                  </button>

                  <button
                    type="button"
                    onClick={() => selectedReportName && downloadFileSecurely(selectedReportName)}
                    disabled={isFetchingReport}
                    className="w-full sm:w-auto bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 text-xs font-bold py-2.5 px-4.5 rounded-xl flex items-center justify-center gap-2 border border-amber-550/20 cursor-pointer disabled:opacity-50"
                  >
                    <Download size={14} />
                    Download CSV
                  </button>

                  <button
                    type="button"
                    onClick={() => window.print()}
                    disabled={isFetchingReport}
                    className="w-full sm:w-auto bg-emerald-500 text-white dark:text-black font-extrabold text-xs py-2.5 px-5 rounded-xl flex items-center justify-center gap-2 hover:opacity-90 shadow-md transition-all active:scale-[0.98] cursor-pointer disabled:opacity-50"
                  >
                    <Printer size={14} />
                    {guideLanguage === "hindi" ? "प्रिंट / PDF सहेजें" : "Print / Save as PDF"}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Global Bottom Status Bar */}
      <footer className="h-8 bg-black border-t border-[#2D2F36] px-6 flex items-center justify-between text-[10px] text-[#94A3B8] font-mono shrink-0 select-none">
        <div>STATUS: ACTIVE // WORKSPACE INDICES OK</div>
        <div>LAST REFRESH: {new Date().toLocaleTimeString()} // DB_MODE: LOCAL_JSON</div>
      </footer>
    </div>
  );
}
