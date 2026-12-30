import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  Backpack,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  CloudRain,
  Coins,
  Copy,
  CupSoda,
  DoorOpen,
  FileText,
  Gamepad2,
  Github,
  Heart,
  HelpCircle,
  Linkedin,
  ListChecks,
  Mail,
  Moon,
  RotateCcw,
  Share2,
  ShoppingBag,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import IslandScene from './components/IslandScene.jsx';
import ProjectModal from './components/ProjectModal.jsx';
import {
  BagModal,
  FetchBoxModal,
  HowToPlayModal,
} from './components/WorldModals.jsx';
import { MARKET_ITEMS } from './data/worldItems.js';
import { sound } from './utils/sound.js';
import {
  CERTIFICATIONS,
  CORE_SKILLS,
  EDUCATION,
  JOURNEY,
  PROFILE,
  PROJECT_CATEGORIES,
  PROJECT_STACK,
  PROJECTS,
} from './data/profile.js';

const SAVE_KEY = 'rooftop_save_v1';
const TOTAL_GEMS = 6;
const CAT_GOAL = 3;

const SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'journey', label: 'Journey' },
  { id: 'certs', label: 'Certs' },
  { id: 'contact', label: 'Contact' },
];

const QUEST_MODULES = [
  { id: 'projects', label: 'Open Laptop', sub: 'Inspect selected projects', pct: 20 },
  { id: 'skills', label: 'Open Skills Crate', sub: 'Core vs. AI-assisted stack', pct: 20 },
  { id: 'journey', label: 'Check Trophy Stand', sub: 'Roles, hackathons & wins', pct: 20 },
  { id: 'certs', label: 'Read Bookshelf', sub: 'Education & 5 certificates', pct: 20 },
  { id: 'contact', label: 'Check Mailbox', sub: 'Email, LinkedIn & GitHub', pct: 20 },
];

const DEFAULT_SHARE_CAPTION = `I just explored Adithya A Shetty's interactive 3D Rooftop portfolio — walk around with WASD, visit Friend's Home, shop at 24/7 Mart & Fetch Box, pet the coding cat, and collect 6 Dev Gems!

Check it out: https://adithyaashetty2007-a11y.github.io/portfolio/`;

function getAutoThemeByClock() {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return 'morning'; // 5:00 AM – 11:59 AM: Fresh morning
  if (h >= 12 && h < 17) return 'day';    // 12:00 PM – 4:59 PM: Full bright sunshine
  if (h >= 17 && h < 20) return 'dusk';   // 5:00 PM – 7:59 PM: Slightly dull evening
  return 'night';                         // 8:00 PM – 4:59 AM: Late night
}

function loadSave() {
  const defaults = {
    completedModules: [],
    collectedGems: [],
    catPets: 0,
    endingSeen: false,
    coins: 100,
    energy: 80,
    psBestScore: 0,
    inventory: {},
    boughtAtStore: false,
    visitedFriend: false,
    nightShiftDone: false,
    sleptInBed: false,
  };
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    const validIds = new Set(QUEST_MODULES.map((m) => m.id));
    const completedModules = Array.isArray(parsed.completedModules)
      ? parsed.completedModules.filter((id) => validIds.has(id))
      : [];
    const collectedGems = Array.isArray(parsed.collectedGems)
      ? [...new Set(parsed.collectedGems.filter((n) => Number.isInteger(n) && n >= 0 && n < TOTAL_GEMS))]
      : [];
    const catPets = Number.isFinite(parsed.catPets) ? Math.max(0, Math.floor(parsed.catPets)) : 0;
    const coins = Number.isFinite(parsed.coins) ? Math.max(0, Math.floor(parsed.coins)) : 100;
    const energy = Number.isFinite(parsed.energy) ? Math.max(0, Math.min(100, Math.round(parsed.energy))) : 80;
    const psBestScore = Number.isFinite(parsed.psBestScore) ? Math.max(0, Math.floor(parsed.psBestScore)) : 0;
    const inventory = parsed.inventory && typeof parsed.inventory === 'object' ? parsed.inventory : {};
    return {
      completedModules,
      collectedGems,
      catPets,
      endingSeen: Boolean(parsed.endingSeen),
      coins,
      energy,
      psBestScore,
      inventory,
      boughtAtStore: Boolean(parsed.boughtAtStore),
      visitedFriend: Boolean(parsed.visitedFriend),
      nightShiftDone: Boolean(parsed.nightShiftDone),
      sleptInBed: Boolean(parsed.sleptInBed),
    };
  } catch {
    return defaults;
  }
}

export default function App() {
  const initialSave = useMemo(() => loadSave(), []);

  const [section, setSection] = useState('home');
  const [playMode, setPlayMode] = useState(false);
  const [theme, setTheme] = useState(() => getAutoThemeByClock());
  const [rainOn, setRainOn] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [lowPower, setLowPower] = useState(false);
  const [webglFallback, setWebglFallback] = useState(false);

  const [completedModules, setCompletedModules] = useState(initialSave.completedModules);
  const [collectedGems, setCollectedGems] = useState(initialSave.collectedGems);
  const [catPets, setCatPets] = useState(initialSave.catPets);
  const [endingSeen, setEndingSeen] = useState(initialSave.endingSeen);
  const [coins, setCoins] = useState(initialSave.coins);
  const [energy, setEnergy] = useState(initialSave.energy);
  const [psBestScore, setPsBestScore] = useState(initialSave.psBestScore);
  const [inventory, setInventory] = useState(initialSave.inventory);
  const [boughtAtStore, setBoughtAtStore] = useState(initialSave.boughtAtStore);
  const [visitedFriend, setVisitedFriend] = useState(initialSave.visitedFriend);
  const [nightShiftDone, setNightShiftDone] = useState(initialSave.nightShiftDone);
  const [sleptInBed, setSleptInBed] = useState(initialSave.sleptInBed);
  const [indoorRoom, setIndoorRoom] = useState(null); // null | 'myhome' | 'friend'
  const [isSleeping, setIsSleeping] = useState(false);
  const insideHome = Boolean(indoorRoom);
  const [currentZone, setCurrentZone] = useState('home');
  const [sleepyTrigger, setSleepyTrigger] = useState(0);
  const [wakeTrigger, setWakeTrigger] = useState(0);

  const [questOpen, setQuestOpen] = useState(false);
  const [showSimpleView, setShowSimpleView] = useState(false);
  const [endingOpen, setEndingOpen] = useState(false);
  const [activePlace, setActivePlace] = useState(null); // 'neighbor' | 'market' | 'fetchbox' | 'bag' | 'help' | 'myhome' | null
  const [knockTrigger, setKnockTrigger] = useState(0);
  const [teleportTarget, setTeleportTarget] = useState({ target: 'home', seq: 0 });
  const [shareCaption, setShareCaption] = useState(DEFAULT_SHARE_CAPTION);
  const [captionCopied, setCaptionCopied] = useState(false);

  const [category, setCategory] = useState('ALL');
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedCert, setSelectedCert] = useState(null);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState('');
  const [nearPrompt, setNearPrompt] = useState(null);
  const [interactTrigger, setInteractTrigger] = useState(0);
  const [touchJumpTrigger, setTouchJumpTrigger] = useState(0);
  const [resetGemsKey, setResetGemsKey] = useState(0);

  const touchMoveRef = useRef({ x: 0, z: 0 });
  const toastTimerRef = useRef(null);
  const pendingEndingRef = useRef(false);
  const manualThemeRef = useRef(false);

  // Automatically sync Morning (5am–12pm) / Sunshine Afternoon (12–5pm) / Evening (5–8pm) / Night (8pm–5am)
  useEffect(() => {
    const syncClock = () => {
      if (manualThemeRef.current || isSleeping) return;
      const next = getAutoThemeByClock();
      setTheme((cur) => (cur === next ? cur : next));
    };
    const timer = setInterval(syncClock, 60000);
    return () => clearInterval(timer);
  }, [isSleeping]);

  const buildPct = Math.min(100, completedModules.length * 20);
  const allModulesDone = completedModules.length >= QUEST_MODULES.length;
  const sleepyReady = allModulesDone && boughtAtStore && visitedFriend && !sleptInBed;
  const gemsCount = collectedGems.length;
  const bagCount = Object.values(inventory).reduce((sum, n) => sum + (Number(n) || 0), 0);
  const anyModalOpen = Boolean(selectedProject || selectedCert || showSimpleView || endingOpen || activePlace);

  useEffect(() => {
    try {
      localStorage.setItem(
        SAVE_KEY,
        JSON.stringify({
          completedModules,
          collectedGems,
          catPets,
          endingSeen,
          coins,
          energy,
          psBestScore,
          inventory,
          boughtAtStore,
          visitedFriend,
          nightShiftDone,
          sleptInBed,
        })
      );
    } catch {
      // ignore quota / privacy-mode errors
    }
  }, [
    completedModules,
    collectedGems,
    catPets,
    endingSeen,
    coins,
    energy,
    psBestScore,
    inventory,
    boughtAtStore,
    visitedFriend,
    nightShiftDone,
    sleptInBed,
  ]);

  const showToast = useCallback((msg, duration = 2400) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(''), duration);
  }, []);

  useEffect(() => () => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    sound.stopRain();
  }, []);

  const markModuleDone = useCallback(
    (target) => {
      if (!QUEST_MODULES.some((m) => m.id === target)) return;
      setCompletedModules((prev) => {
        if (prev.includes(target)) return prev;
        const next = [...prev, target];
        const nextPct = Math.min(100, next.length * 20);
        setCoins((c) => c + 10);
        if (next.length >= QUEST_MODULES.length) {
          sound.victory();
          pendingEndingRef.current = true;
          showToast('BUILD 100% — DEPLOY SHIPPED! +10 COINS 🎆', 3400);
        } else {
          sound.unlock();
          showToast(`MODULE ONLINE · BUILD ${nextPct}% · +10 COINS`);
        }
        return next;
      });
    },
    [showToast]
  );

  const navigateSection = useCallback(
    (target, label) => {
      setSection(target);
      if (target === 'home') {
        if (pendingEndingRef.current && !endingSeen) {
          pendingEndingRef.current = false;
          setEndingSeen(true);
          setEndingOpen(true);
        }
      } else {
        if (label) {
          showToast(`${label} → ${target.toUpperCase()}`);
        }
        markModuleDone(target);
      }
    },
    [endingSeen, markModuleDone, showToast]
  );

  const handlePropClick = useCallback(
    (target, label) => {
      navigateSection(target, label);
    },
    [navigateSection]
  );

  const handleGemCollect = useCallback(
    (count, total, idx) => {
      sound.gem(count - 1);
      setCoins((c) => c + 20);
      setCollectedGems((prev) => {
        if (typeof idx === 'number' && !prev.includes(idx)) return [...prev, idx];
        return prev;
      });
      showToast(`GEM ${count}/${total} · +20 COINS!`);
    },
    [showToast]
  );

  const handleAllGems = useCallback(() => {
    sound.victory();
    showToast('BONUS COMPLETE · 6/6 DEV GEMS! GG', 3200);
  }, [showToast]);

  const handleCatPet = useCallback(() => {
    sound.meow();
    setCatPets((prev) => {
      const next = prev + 1;
      if (next === CAT_GOAL) {
        showToast(`CAT LOVE ${next}/${CAT_GOAL} — PURR MAX! 🐾`, 2800);
      } else if (next < CAT_GOAL) {
        showToast(`PETTED BYTE · CAT LOVE ${next}/${CAT_GOAL} 🐾`);
      } else {
        showToast(`MEOW! (${next} pets) 🐾`);
      }
      return next;
    });
  }, [showToast]);

  const handleJump = useCallback(() => sound.jump(), []);
  const handleFirework = useCallback(() => sound.firework(), []);
  const handleAvatarClick = useCallback(() => sound.beep(640, 0.08, 'triangle', 0.04), []);
  const handleCustomerClick = useCallback(() => {
    sound.beep(580, 0.07, 'sine', 0.04);
    showToast('VISITOR: "LOVE THE ROOFTOP!" 👋');
  }, [showToast]);

  const handleWorldInteract = useCallback(
    (target) => {
      setQuestOpen(false);
      if (target === 'neighbor') {
        setVisitedFriend(true);
        sound.knock();
        setKnockTrigger((k) => k + 1);
        setSection('home');
        setPlayMode(true);
        setIndoorRoom('friend');
        setIsSleeping(false);
        showToast("KNOCK KNOCK! Inside Friend's Home — PS, TV & Food! 🎮", 3600);
        return;
      } else if (target === 'market') {
        sound.doorOpen();
        setSection('home');
        setPlayMode(true);
        setIndoorRoom('market');
        setIsSleeping(false);
        showToast('INSIDE 24/7 MART · Walk to Lays or Chocolate aisles! 🛍️', 3600);
        return;
      } else if (target === 'fetchbox') {
        sound.beep(660, 0.07, 'sine', 0.045);
        showToast('FETCH BOX · PICK A CHILLED JUICE 🧃');
      } else if (target === 'myhome') {
        sound.doorOpen();
        setSection('home');
        setPlayMode(true);
        setIndoorRoom('myhome');
        setIsSleeping(false);
        showToast(
          sleepyReady
            ? 'INSIDE MY HOME · Walk to the big bed to sleep 😴'
            : 'INSIDE MY HOME · Kitchen, Big Bed & Cat Mat! 🏠',
          3600
        );
        return;
      }
      setActivePlace(target);
    },
    [showToast, sleepyReady]
  );

  const handleIndoorAction = useCallback(
    (target, extra) => {
      if (target === 'bed') {
        if (!isSleeping) {
          setIsSleeping(true);
          setSleptInBed(true);
          setEnergy(100);
          manualThemeRef.current = true;
          setTheme('night');
          sound.lullaby();
          showToast('GOODNIGHT! Sleeping in the big bed · Cat on mat 🌙', 3800);
        } else {
          setIsSleeping(false);
          setIndoorRoom(null);
          manualThemeRef.current = true;
          setTheme('day');
          setRainOn(false);
          sound.setRain(false);
          setEnergy(100);
          setWakeTrigger((k) => k + 1);
          sound.unlock();
          showToast('GOOD MORNING! Fresh Sunny Day ☀️', 3000);
        }
      } else if (target === 'catmat') {
        sound.meow();
        setCatPets((p) => p + 1);
        showToast('Your cat is purring on its small mat! 🐾');
      } else if (target === 'fridge') {
        sound.doorOpen();
        setActivePlace('bag');
      } else if (target === 'stove') {
        setEnergy((e) => Math.min(100, e + 20));
        sound.nom();
        showToast('Brewed hot chai in the kitchen! +20% Energy ☕');
      } else if (target === 'exit') {
        sound.doorOpen();
        setIsSleeping(false);
        setIndoorRoom(null);
        showToast('Stepped back out to your rooftop! 👋');
      } else if (target === 'tv') {
        sound.beep(520, 0.05, 'triangle', 0.04);
        showToast(`TV → ${extra}`);
      } else if (target === 'ps') {
        setCoins((c) => c + 15);
        setPsBestScore((best) => Math.max(best, Number(extra) || 0));
        sound.victory();
        showToast(`PS MATCH! SCORE ${extra} · +15 COINS 🎮`, 3200);
      } else if (target === 'dining') {
        setEnergy(100);
        sound.nom();
        showToast(`${String(extra).toUpperCase()} served at the table! Energy → 100% 🍽️`);
      } else if (target === 'friend_exit') {
        sound.doorOpen();
        setIndoorRoom(null);
        showToast('Stepped back outside onto West Terrace! 👋');
      } else if (target === 'mart_exit') {
        sound.doorOpen();
        setIndoorRoom(null);
        showToast('Stepped back outside onto East Terrace! 👋');
      } else if (target === 'checkout') {
        sound.cash();
        setActivePlace('bag');
        showToast('Checkout counter — check your Bag! 🛍️');
      } else if (target.startsWith('buy_')) {
        const itemId = target.slice(4);
        const item = MARKET_ITEMS.find((x) => x.id === itemId);
        if (!item) return;
        if (coins < item.price) {
          showToast(`Need ${item.price} coins for ${item.name}!`);
          return;
        }
        setCoins((c) => c - item.price);
        setBoughtAtStore(true);
        setInventory((prev) => ({ ...prev, [item.id]: (prev[item.id] || 0) + 1 }));
        sound.cash();
        showToast(`BOUGHT ${item.name.toUpperCase()} · -${item.price} COINS 🛍️`);
      }
    },
    [coins, isSleeping, showToast]
  );

  // Automatic Night Shift + Sleepy yawn once Portfolio + Mart purchase + Friend's Home are all done and player is back home!
  useEffect(() => {
    if (
      sleepyReady &&
      !nightShiftDone &&
      currentZone === 'home' &&
      section === 'home' &&
      !anyModalOpen
    ) {
      setNightShiftDone(true);
      manualThemeRef.current = true;
      setTheme('night');
      setEnergy((e) => Math.min(e, 28));
      setSleepyTrigger((k) => k + 1);
      sound.yawn();
      showToast('NIGHT SHIFT 🌙 Feeling sleepy — open your door to go inside!', 4200);
    }
  }, [sleepyReady, nightShiftDone, currentZone, section, anyModalOpen, showToast]);

  const handleBuyItem = useCallback(
    (item, source) => {
      if (coins < item.price) {
        showToast('Not enough coins! Find gems or play PS.');
        return;
      }
      setBoughtAtStore(true);
      setCoins((c) => c - item.price);
      setInventory((prev) => ({ ...prev, [item.id]: (prev[item.id] || 0) + 1 }));
      if (source === 'fetchbox') {
        sound.dispense();
        showToast(`FETCHED ${item.name.toUpperCase()} 🧃`);
      } else {
        sound.cash();
        showToast(`BOUGHT ${item.name.toUpperCase()} · -${item.price} COINS`);
      }
    },
    [coins, showToast]
  );

  const handleSleepInBed = useCallback(() => {
    setSleptInBed(true);
    setEnergy(100);
    setTheme('night');
    sound.lullaby();
    showToast('GOODNIGHT! Sleeping in the big bed · Cat on mat 🌙', 3800);
  }, [showToast]);

  const handleWakeSunny = useCallback(() => {
    setActivePlace(null);
    setTheme('day');
    setRainOn(false);
    sound.setRain(false);
    setEnergy(100);
    setWakeTrigger((k) => k + 1);
    sound.unlock();
    showToast('GOOD MORNING! Fresh Sunny Day ☀️', 3000);
  }, [showToast]);

  const handleConsumeItem = useCallback(
    (item) => {
      setInventory((prev) => {
        const cur = prev[item.id] || 0;
        if (cur <= 0) return prev;
        return { ...prev, [item.id]: cur - 1 };
      });
      setEnergy((e) => Math.min(100, e + item.energy));
      sound.nom();
      showToast(`${item.verb.toUpperCase()} ${item.name} · +${item.energy}% ENERGY`);
    },
    [showToast]
  );

  const handleMeal = useCallback(
    (label, desc) => {
      setEnergy(100);
      sound.nom();
      showToast(`${label.toUpperCase()} · ${desc}`);
    },
    [showToast]
  );

  const handlePsFinish = useCallback(
    (score) => {
      setCoins((c) => c + 15);
      setPsBestScore((best) => Math.max(best, score));
      sound.victory();
      showToast(`PS MATCH OVER · SCORE ${score} · +15 COINS 🎮`, 3000);
    },
    [showToast]
  );

  const visitPlaceQuick = useCallback(
    (target) => {
      setQuestOpen(false);
      setPlayMode(true);
      setSection('home');
      if (target === 'myhome' || target === 'neighbor' || target === 'market') {
        handleWorldInteract(target);
        return;
      }
      setIndoorRoom(null);
      setIsSleeping(false);
      setTeleportTarget((prev) => ({ target, seq: prev.seq + 1 }));
      handleWorldInteract(target);
    },
    [handleWorldInteract]
  );

  const handleToggleSound = useCallback(() => {
    const muted = sound.toggle(rainOn);
    setSoundOn(!muted);
    showToast(muted ? 'AUDIO MUTED' : 'LO-FI AUDIO ON');
  }, [rainOn, showToast]);

  const handleToggleRain = useCallback(() => {
    setRainOn((prev) => {
      const next = !prev;
      sound.setRain(next);
      showToast(next ? 'LO-FI RAIN ON' : 'CLEAR NIGHT SKY');
      return next;
    });
  }, [showToast]);

  const handleResetProgress = useCallback(() => {
    setCompletedModules([]);
    setCollectedGems([]);
    setCatPets(0);
    setEndingSeen(false);
    setEndingOpen(false);
    setCoins(100);
    setEnergy(80);
    setPsBestScore(0);
    setInventory({});
    setBoughtAtStore(false);
    setVisitedFriend(false);
    setNightShiftDone(false);
    setSleptInBed(false);
    setIndoorRoom(null);
    setIsSleeping(false);
    manualThemeRef.current = false;
    setTheme(getAutoThemeByClock());
    setRainOn(false);
    sound.setRain(false);
    setActivePlace(null);
    pendingEndingRef.current = false;
    setResetGemsKey((k) => k + 1);
    setTeleportTarget((prev) => ({ target: 'home', seq: prev.seq + 1 }));
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {
      // ignore
    }
    sound.beep(360, 0.1, 'triangle', 0.045);
    showToast('PROGRESS RESET · 100 COINS RESTORED');
  }, [showToast]);

  const curIdx = SECTIONS.findIndex((s) => s.id === section);

  const goPrev = useCallback(() => {
    const i = SECTIONS.findIndex((s) => s.id === section);
    if (i > 0) navigateSection(SECTIONS[i - 1].id);
  }, [navigateSection, section]);

  const goNext = useCallback(() => {
    const i = SECTIONS.findIndex((s) => s.id === section);
    if (i < SECTIONS.length - 1) navigateSection(SECTIONS[i + 1].id);
  }, [navigateSection, section]);

  const handleFallback = useCallback(() => {
    setWebglFallback(true);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) {
        if (e.key === 'Escape') {
          setEndingOpen(false);
        }
        return;
      }
      if (e.key === 'Escape') {
        if (selectedProject || selectedCert) {
          setSelectedProject(null);
          setSelectedCert(null);
        } else if (activePlace) {
          setActivePlace(null);
        } else if (showSimpleView) {
          setShowSimpleView(false);
        } else if (endingOpen) {
          setEndingOpen(false);
        } else if (questOpen) {
          setQuestOpen(false);
        }
        return;
      }
      if (!anyModalOpen && e.key.toLowerCase() === 'q') {
        setQuestOpen((v) => !v);
      } else if (!anyModalOpen && (e.key === '?' || e.key.toLowerCase() === 'h')) {
        setActivePlace('help');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activePlace, anyModalOpen, endingOpen, questOpen, selectedCert, selectedProject, showSimpleView]);

  const filteredProjects =
    category === 'ALL'
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === category);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      showToast('EMAIL COPIED');
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(shareCaption);
      setCaptionCopied(true);
      showToast('CAPTION COPIED — READY FOR LINKEDIN');
      setTimeout(() => setCaptionCopied(false), 2200);
    } catch {
      showToast('Select the text and copy manually');
    }
  };

  const showIntroHero = section === 'home' && !playMode;

  return (
    <div className={`app-shell theme-${theme} ${theme === 'morning' ? 'morning' : ''} ${theme === 'dusk' ? 'dusk' : ''} ${theme === 'day' ? 'day' : ''} ${playMode ? 'play-mode' : ''}`}>
      {!webglFallback && (
        <IslandScene
          section={section}
          playMode={playMode}
          completedModules={completedModules}
          fireworksActive={allModulesDone}
          theme={theme}
          rainOn={rainOn}
          lowPower={lowPower}
          modalOpen={anyModalOpen}
          onFallback={handleFallback}
          onPropClick={handlePropClick}
          onWorldInteract={handleWorldInteract}
          onZoneChange={setCurrentZone}
          onNearChange={setNearPrompt}
          onGemCollect={handleGemCollect}
          onAllGems={handleAllGems}
          onCatPet={handleCatPet}
          onCustomerClick={handleCustomerClick}
          onJump={handleJump}
          onFirework={handleFirework}
          onAvatarClick={handleAvatarClick}
          onIndoorAction={handleIndoorAction}
          indoorRoom={indoorRoom}
          isSleeping={isSleeping}
          sleepyReady={sleepyReady}
          sleepyTrigger={sleepyTrigger}
          wakeTrigger={wakeTrigger}
          interactTrigger={interactTrigger}
          knockTrigger={knockTrigger}
          teleportTarget={teleportTarget}
          touchMoveRef={touchMoveRef}
          touchJumpTrigger={touchJumpTrigger}
          resetGemsKey={resetGemsKey}
          initialCollectedGems={initialSave.collectedGems}
        />
      )}
      <div className={`read-scrim ${showIntroHero ? '' : 'subtle'}`} aria-hidden="true" />

      <div className="top-left-bar">
        <button
          type="button"
          className="perf-hint"
          onClick={() => setLowPower((v) => !v)}
          title="Toggle Eco mode for older laptops"
        >
          <span className="perf-dot" style={{ background: lowPower ? '#fbbf24' : '#4ade80' }} />
          <Zap size={12} />
          {lowPower ? 'ECO 3D' : 'SMOOTH 3D'}
        </button>

        {insideHome && (
          <button
            type="button"
            className="back-intro-btn"
            onClick={() => {
              sound.doorOpen();
              setIsSleeping(false);
              setIndoorRoom(null);
              showToast('Back out on your rooftop!');
            }}
          >
            <ArrowLeft size={13} /> {indoorRoom === 'myhome' ? 'Rooftop' : 'Outside'}
          </button>
        )}

        {!insideHome && playMode && section === 'home' && (
          <button
            type="button"
            className="back-intro-btn"
            onClick={() => setPlayMode(false)}
          >
            <ArrowLeft size={13} /> Intro
          </button>
        )}

        <div className="home-hud-strip" aria-label="Game progress HUD">
          <button
            type="button"
            className={`hud-chip build ${allModulesDone ? 'done' : ''}`}
            onClick={() => setQuestOpen((v) => !v)}
            title="Open Quest Log (Q)"
          >
            <div className="hud-build-top">
              <small>BUILD</small>
              <strong>{buildPct}%</strong>
            </div>
            <div className="build-track" aria-hidden="true">
              <span className="build-fill" style={{ width: `${buildPct}%` }} />
            </div>
          </button>

          <div className="hud-chip gold">
            <small>GEMS</small>
            <strong>
              {gemsCount}/{TOTAL_GEMS}
              {gemsCount >= TOTAL_GEMS ? ' ✓' : ''}
            </strong>
          </div>

          <div className={`hud-chip pink ${catPets >= CAT_GOAL ? 'done' : ''}`}>
            <small>CAT</small>
            <strong>
              <Heart size={10} style={{ display: 'inline', marginRight: 2, verticalAlign: '-1px' }} />
              {Math.min(catPets, CAT_GOAL)}/{CAT_GOAL}
            </strong>
          </div>

          <div className="hud-chip gold">
            <small>COINS</small>
            <strong>
              <Coins size={10} style={{ display: 'inline', marginRight: 2, verticalAlign: '-1px' }} />
              {coins}
            </strong>
          </div>

          <button
            type="button"
            className={`hud-chip action ${activePlace === 'bag' ? 'active' : ''}`}
            onClick={() => setActivePlace((v) => (v === 'bag' ? null : 'bag'))}
            title="Open Bag (Lays, Chocolates & Juices)"
          >
            <small>BAG</small>
            <strong>
              <Backpack size={10} style={{ display: 'inline', marginRight: 2, verticalAlign: '-1px' }} />
              {bagCount}
            </strong>
          </button>

          <button
            type="button"
            className={`hud-chip action ${questOpen ? 'active' : ''}`}
            onClick={() => setQuestOpen((v) => !v)}
            aria-expanded={questOpen}
          >
            <small>QUESTS</small>
            <strong>
              <ListChecks size={11} style={{ display: 'inline', marginRight: 2, verticalAlign: '-1px' }} />
              LOG
            </strong>
          </button>
        </div>

        {allModulesDone && (
          <button
            type="button"
            className="shipped-banner-btn"
            onClick={() => {
              setEndingSeen(true);
              setEndingOpen(true);
            }}
          >
            <Sparkles size={12} /> SHIPPED
          </button>
        )}
      </div>

      <div className="top-controls" aria-label="Quick controls and links">
        <button
          type="button"
          className="top-icon-btn"
          aria-label="How to Play"
          title="How to Play (H or ?)"
          onClick={() => setActivePlace('help')}
        >
          <HelpCircle size={15} />
        </button>
        <button
          type="button"
          className={`top-icon-btn ${soundOn ? 'active' : ''}`}
          title={soundOn ? 'Mute Audio' : 'Enable Lo-Fi Audio (Muted by default)'}
          aria-label={soundOn ? 'Mute audio' : 'Unmute audio'}
          onClick={handleToggleSound}
        >
          {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
        </button>
        <button
          type="button"
          className={`top-icon-btn ${rainOn ? 'active' : ''}`}
          title={rainOn ? 'Stop Rain' : 'Start Rain'}
          aria-label={rainOn ? 'Stop rain' : 'Start rain'}
          onClick={handleToggleRain}
        >
          <CloudRain size={15} />
        </button>
        <button
          type="button"
          className="top-icon-btn"
          aria-label={`Switch sky theme (current: ${theme})`}
          onClick={() => {
            manualThemeRef.current = true;
            const order = ['morning', 'day', 'dusk', 'night'];
            const next = order[(order.indexOf(theme) + 1) % order.length];
            setTheme(next);
            if (next === 'day' || next === 'morning') {
              setRainOn(false);
              sound.setRain(false);
            }
            showToast(
              next === 'morning'
                ? 'MORNING THEME 🌅'
                : next === 'day'
                ? 'BRIGHT AFTERNOON SUNSHINE ☀️'
                : next === 'dusk'
                ? 'EVENING THEME (SOFT & DULL) 🌇'
                : 'NIGHT THEME 🌙'
            );
          }}
          title={
            `${manualThemeRef.current ? 'Manual' : 'Auto laptop time'}: ` +
            (theme === 'morning'
              ? 'Morning (5 AM–12 PM)'
              : theme === 'day'
              ? 'Bright Afternoon (12 PM–5 PM)'
              : theme === 'dusk'
              ? 'Evening (5 PM–8 PM)'
              : 'Night (8 PM–5 AM)')
          }
        >
          {theme === 'morning' ? (
            <Sunrise size={15} />
          ) : theme === 'day' ? (
            <Sun size={15} />
          ) : theme === 'dusk' ? (
            <Sunset size={15} />
          ) : (
            <Moon size={15} />
          )}
        </button>
        <button
          type="button"
          className="top-icon-btn"
          title="Simple Portfolio View"
          aria-label="Open simple readable portfolio"
          onClick={() => setShowSimpleView(true)}
        >
          <FileText size={15} />
        </button>
        <a
          href={PROFILE.github}
          target="_blank"
          rel="noreferrer"
          className="top-icon-btn"
          aria-label="GitHub"
        >
          <Github size={15} />
        </a>
        <a href={`mailto:${PROFILE.email}`} className="top-icon-btn" aria-label="Email">
          <Mail size={15} />
        </a>
        <a
          href={PROFILE.linkedin}
          target="_blank"
          rel="noreferrer"
          className="top-pill-cta"
        >
          <Linkedin size={14} /> LinkedIn
        </a>
      </div>

      {toast && (
        <div className="hud-toast" role="status">
          {toast}
        </div>
      )}

      {questOpen && (
        <aside className="quest-drawer" aria-label="Rooftop Quest Log">
          <div className="quest-head">
            <div>
              <span className="panel-eyebrow">ROOFTOP CHECKLIST</span>
              <h3>Ship Release &middot; {buildPct}%</h3>
            </div>
            <button
              type="button"
              className="top-icon-btn"
              onClick={() => setQuestOpen(false)}
              aria-label="Close quest log"
            >
              <X size={14} />
            </button>
          </div>

          <div className="build-track large">
            <span className="build-fill" style={{ width: `${buildPct}%` }} />
          </div>

          <ul className="quest-list">
            {QUEST_MODULES.map((m) => {
              const done = completedModules.includes(m.id);
              return (
                <li key={m.id}>
                  <button
                    type="button"
                    className={`quest-row ${done ? 'done' : ''}`}
                    onClick={() => {
                      navigateSection(m.id, m.label.toUpperCase());
                      setQuestOpen(false);
                    }}
                  >
                    {done ? (
                      <CheckCircle2 size={16} className="q-icon done" />
                    ) : (
                      <Circle size={16} className="q-icon" />
                    )}
                    <span className="q-text">
                      <strong>{m.label}</strong>
                      <small>{m.sub}</small>
                    </span>
                    <span className="q-pct">{done ? 'OK' : `+${m.pct}%`}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="quest-bonus-head">NEIGHBORHOOD &amp; END OF DAY</div>
          <div className="quest-places-list">
            <button type="button" className="quest-place-btn" onClick={() => visitPlaceQuick('myhome')}>
              <DoorOpen size={13} /> Go Inside My Home {sleepyReady ? '(Sleepy! 😴)' : '(Kitchen · Bed · Cat Mat)'}
            </button>
            <button type="button" className="quest-place-btn" onClick={() => visitPlaceQuick('neighbor')}>
              <DoorOpen size={13} /> {visitedFriend ? '✓ ' : ''}Friend&rsquo;s Home (PS &middot; TV &middot; Food)
            </button>
            <button type="button" className="quest-place-btn" onClick={() => visitPlaceQuick('market')}>
              <ShoppingBag size={13} /> {boughtAtStore ? '✓ ' : ''}24/7 Mart (Lays &amp; Chocolates)
            </button>
            <button type="button" className="quest-place-btn" onClick={() => visitPlaceQuick('fetchbox')}>
              <CupSoda size={13} /> Fetch Box (Chilled Juices)
            </button>
          </div>
          <p className="quest-story-hint">
            {sleptInBed
              ? '✓ Full day complete — rested in your big bed with your cat!'
              : sleepyReady
              ? '🌙 Night fell! Open your front door to sleep inside.'
              : `Finish Portfolio (${completedModules.length}/5) + Mart/Fetch (${boughtAtStore ? '✓' : '0/1'}) + Friend's Home (${visitedFriend ? '✓' : '0/1'}) to trigger Night Shift.`}
          </p>

          <div className="quest-bonus-head">BONUS OBJECTIVES</div>
          <div className="quest-bonus-grid">
            <div className={`quest-bonus ${gemsCount >= TOTAL_GEMS ? 'done' : ''}`}>
              <strong>Dev Gems</strong>
              <span>
                {gemsCount} / {TOTAL_GEMS}
              </span>
            </div>
            <div className={`quest-bonus ${catPets >= CAT_GOAL ? 'done' : ''}`}>
              <strong>Pet Cat</strong>
              <span>
                {Math.min(catPets, CAT_GOAL)} / {CAT_GOAL}
              </span>
            </div>
          </div>

          <div className="quest-foot">
            <button
              type="button"
              className="mini-outline-btn"
              onClick={handleResetProgress}
            >
              <RotateCcw size={12} /> Reset Progress
            </button>
            <button
              type="button"
              className="mini-outline-btn"
              onClick={() => {
                setQuestOpen(false);
                setShowSimpleView(true);
              }}
            >
              <BookOpen size={12} /> Simple View
            </button>
          </div>
        </aside>
      )}

      <main className="stage-overlay">
        {showIntroHero && (
          <section className="home-hero">
            <p className="hero-eyebrow">
              ROOFTOP &middot; CSE &rsquo;29 &middot; GDG SJEC &middot; NUCLEUS
            </p>
            <h1 className="hero-title">
              Adithya
              <em>A Shetty</em>
            </h1>
            <div className="hero-rule" />
            <p className="hero-copy">
              Welcome to my late-night coder rooftop. I&rsquo;m an intermediate student at SJEC
              Mangaluru learning to build real projects and use AI properly — with my coding cat.
            </p>

            <div className="hero-actions">
              <button
                type="button"
                className="hero-btn-primary"
                onClick={() => {
                  setPlayMode(true);
                  sound.beep(520, 0.08, 'triangle', 0.045);
                  showToast('PLAY MODE · WASD WALK · E OPEN · CLICK CAT');
                }}
              >
                <Gamepad2 size={17} /> PLAY GAME &rarr;
              </button>
              <button
                type="button"
                className="hero-btn-secondary"
                onClick={() => setActivePlace('help')}
              >
                <HelpCircle size={15} /> How to Play
              </button>
              <button
                type="button"
                className="hero-btn-secondary"
                onClick={() => setShowSimpleView(true)}
              >
                <FileText size={15} /> Simple Portfolio
              </button>
            </div>

            <div className="holiday-note" role="note">
              <span className="note-pin" aria-hidden="true" />
              <span className="note-stamp">LO-FI BUILD NOTE</span>
              <p className="note-text">
                &ldquo;A small 3D rooftop portfolio I tried for fun during the holidays &mdash;
                built to run smoothly on normal laptops.&rdquo;
              </p>
            </div>

            <p className="hero-footnote">
              C &middot; C++ &middot; Java &middot; Python &middot; HTML &middot; CSS
            </p>
          </section>
        )}

        {section === 'projects' && (
          <section className="rooftop-panel wide">
            <div className="panel-top-row">
              <span className="panel-eyebrow">Laptop &middot; Selected Work</span>
              <span className="panel-done-chip">✓ +20% BUILT</span>
            </div>
            <h2 className="panel-title">Projects &amp; Experiments</h2>
            <p className="panel-sub">
              Intermediate builds using AI responsibly — ProofAnchor is actively in progress.
            </p>

            <div className="filter-pills" role="tablist" aria-label="Filter projects">
              {PROJECT_CATEGORIES.map((item) => (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={category === item}
                  className={`filter-pill ${category === item ? 'active' : ''}`}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="mini-project-list">
              {filteredProjects.map((p) => (
                <article className="mini-project-card" key={p.id}>
                  <div className="mini-project-top">
                    <h3 className="mini-project-title">{p.title}</h3>
                    {p.status && <span className="wip-badge">{p.status}</span>}
                  </div>
                  <p className="mini-project-desc">{p.tagline}</p>
                  <div className="mini-project-foot">
                    <span className="mini-mode">{p.buildMode}</span>
                    <div className="mini-links">
                      <button
                        type="button"
                        className="mini-link"
                        onClick={() => setSelectedProject(p)}
                      >
                        Details
                      </button>
                      <a
                        href={p.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mini-link"
                      >
                        GitHub <ArrowUpRight size={12} />
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {section === 'skills' && (
          <section className="rooftop-panel">
            <div className="panel-top-row">
              <span className="panel-eyebrow">Skills Crate &middot; Honest Stack</span>
              <span className="panel-done-chip">✓ +20% BUILT</span>
            </div>
            <h2 className="panel-title">Core vs. AI-Assisted</h2>
            <p className="panel-sub">
              Clear split between what I write directly and the tools used while shipping
              hackathon and learning builds with AI.
            </p>

            <div className="skill-group">
              <div className="skill-group-head">Core Foundations (Write Directly)</div>
              <div className="chip-wrap">
                {CORE_SKILLS.map((s) => (
                  <span className="chip core" key={s.name}>
                    {s.name}
                  </span>
                ))}
              </div>
            </div>

            <div className="skill-group">
              <div className="skill-group-head">Project Stack (AI-Assisted Workflows)</div>
              <div className="chip-wrap">
                {PROJECT_STACK.map((s) => (
                  <span className="chip" key={s.name}>
                    {s.name}
                  </span>
                ))}
              </div>
            </div>
          </section>
        )}

        {section === 'journey' && (
          <section className="rooftop-panel wide">
            <div className="panel-top-row">
              <span className="panel-eyebrow">Trophy Stand &middot; Roles &amp; Wins</span>
              <span className="panel-done-chip">✓ +20% BUILT</span>
            </div>
            <h2 className="panel-title">Journey &amp; Highlights</h2>
            <div className="journey-list">
              {JOURNEY.map((j) => (
                <article
                  key={j.title}
                  className={`journey-card ${j.featured ? 'gold' : ''}`}
                >
                  <div className="journey-meta">
                    <span>{j.tag}</span>
                    <span>{j.date}</span>
                  </div>
                  <h3>{j.title}</h3>
                  <div className="journey-org">{j.org}</div>
                  <p className="journey-detail">{j.detail}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {section === 'certs' && (
          <section className="rooftop-panel wide">
            <div className="panel-top-row">
              <span className="panel-eyebrow">Bookshelf &middot; Academics</span>
              <span className="panel-done-chip">✓ +20% BUILT</span>
            </div>
            <h2 className="panel-title">Education &amp; Certs</h2>
            <p className="panel-sub">
              GDG on Campus SJEC Tech Team &middot; Nucleus SJEC Member &middot; 1,019 LinkedIn Followers
            </p>

            <div className="skill-group">
              <div className="skill-group-head">Education</div>
              <div className="edu-grid">
                {EDUCATION.map((e) => (
                  <div className="edu-card" key={e.degree}>
                    <strong>{e.degree}</strong>
                    <span>{e.school}</span>
                    <small>
                      {e.period}
                      {e.score ? ` · ${e.score}` : ''}
                    </small>
                  </div>
                ))}
              </div>
            </div>

            <div className="skill-group">
              <div className="skill-group-head">Certifications &amp; Workshops</div>
              <div className="cert-grid">
                {CERTIFICATIONS.map((c) => (
                  <div className="cert-item" key={c.title}>
                    <Award size={14} style={{ color: '#fde68a', marginBottom: 4 }} />
                    <strong>{c.title}</strong>
                    <span>{c.issuer}</span>
                    {c.image && (
                      <button
                        type="button"
                        className="mini-link"
                        style={{ marginTop: 6 }}
                        onClick={() => setSelectedCert(c)}
                      >
                        View Certificate <ArrowUpRight size={11} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="skill-group">
              <div className="skill-group-head">Award Moment</div>
              <button
                type="button"
                className="award-photo-card"
                onClick={() =>
                  setSelectedCert({
                    title: 'IDEASPARK 2026 — Team MORTAL',
                    issuer: 'St. Joseph Engineering College, Mangaluru',
                    image: './ideaspark-2026-winner.jpg',
                  })
                }
              >
                <img
                  src="./ideaspark-2026-winner.jpg"
                  alt="IDEASPARK 2026 winning moment with Team MORTAL at SJEC"
                  className="award-photo-thumb"
                />
                <div className="award-photo-meta">
                  <strong>IDEASPARK 2026 — Team MORTAL</strong>
                  <span>Click to enlarge photo ↗</span>
                </div>
              </button>
            </div>
          </section>
        )}

        {section === 'contact' && (
          <section className="rooftop-panel">
            <div className="panel-top-row">
              <span className="panel-eyebrow">Mailbox &middot; Say Hello</span>
              <span className="panel-done-chip">✓ +20% BUILT</span>
            </div>
            <h2 className="panel-title">Let&rsquo;s build &amp; learn together</h2>
            <p className="panel-sub">
              Open to internships, hackathon teams, GDG collaborations, and learning
              from experienced builders. Spoken languages: {PROFILE.languages.join(' · ')}.
            </p>

            <div className="contact-btns">
              <a href={`mailto:${PROFILE.email}`} className="contact-pill primary">
                <Mail size={15} /> Email Me
              </a>
              <button
                type="button"
                className="contact-pill"
                onClick={handleCopyEmail}
              >
                {copied ? <Check size={15} /> : <Copy size={15} />}
                {copied ? 'Copied!' : PROFILE.email}
              </button>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noreferrer"
                className="contact-pill"
              >
                <Linkedin size={15} /> LinkedIn
              </a>
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noreferrer"
                className="contact-pill"
              >
                <Github size={15} /> GitHub
              </a>
            </div>
          </section>
        )}
      </main>

      {nearPrompt && section === 'home' && (
        <button
          type="button"
          className="interact-prompt"
          onClick={() => setInteractTrigger((k) => k + 1)}
        >
          <span className="key-cap">E</span> {nearPrompt.prompt}
        </button>
      )}

      {section === 'home' && (
        <>
          <div className="mobile-pad" aria-label="Touch controls">
            <div className="pad-row">
              <button
                type="button"
                onPointerDown={() => { touchMoveRef.current.z = -1; }}
                onPointerUp={() => { touchMoveRef.current.z = 0; }}
                onPointerLeave={() => { touchMoveRef.current.z = 0; }}
              >
                ▲
              </button>
            </div>
            <div className="pad-row">
              <button
                type="button"
                onPointerDown={() => { touchMoveRef.current.x = -1; }}
                onPointerUp={() => { touchMoveRef.current.x = 0; }}
                onPointerLeave={() => { touchMoveRef.current.x = 0; }}
              >
                ◀
              </button>
              <button
                type="button"
                onPointerDown={() => { touchMoveRef.current.z = 1; }}
                onPointerUp={() => { touchMoveRef.current.z = 0; }}
                onPointerLeave={() => { touchMoveRef.current.z = 0; }}
              >
                ▼
              </button>
              <button
                type="button"
                onPointerDown={() => { touchMoveRef.current.x = 1; }}
                onPointerUp={() => { touchMoveRef.current.x = 0; }}
                onPointerLeave={() => { touchMoveRef.current.x = 0; }}
              >
                ▶
              </button>
            </div>
          </div>
          <button
            type="button"
            className="mobile-jump-btn"
            onClick={() => setTouchJumpTrigger((k) => k + 1)}
          >
            JUMP
          </button>
        </>
      )}

      <div className="drag-hint">
        {indoorRoom === 'market'
          ? 'WASD WALK · E OR CLICK LAYS / CHOCOLATES / CHECKOUT / EXIT'
          : indoorRoom === 'friend'
          ? 'WASD WALK · E OR CLICK TV / PLAYSTATION / DINING TABLE / EXIT'
          : indoorRoom === 'myhome'
          ? 'WASD WALK · E OR CLICK BIG BED / CAT MAT / FRIDGE / STOVE / EXIT'
          : 'WASD MOVE · SPACE JUMP · E OPEN · Q QUESTS · CLICK DOOR / CAT / VISITORS'}
      </div>

      <nav className="bottom-dock" aria-label="Portfolio navigation" style={insideHome ? { display: 'none' } : undefined}>
        <button
          type="button"
          className="dock-item"
          disabled={curIdx <= 0}
          onClick={goPrev}
        >
          <ChevronLeft size={14} /> Previous
        </button>

        {SECTIONS.map((s) => {
          const isDone = completedModules.includes(s.id);
          return (
            <button
              key={s.id}
              type="button"
              className={`dock-item ${section === s.id ? 'active' : ''}`}
              onClick={() => navigateSection(s.id)}
            >
              {isDone && <span className="dock-check-dot" aria-hidden="true" />}
              {s.label}
            </button>
          );
        })}

        <button
          type="button"
          className="dock-item"
          disabled={curIdx >= SECTIONS.length - 1}
          onClick={goNext}
        >
          Next <ChevronRight size={14} />
        </button>
      </nav>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      <FetchBoxModal
        open={activePlace === 'fetchbox'}
        onClose={() => setActivePlace(null)}
        coins={coins}
        inventory={inventory}
        onBuy={handleBuyItem}
      />

      <BagModal
        open={activePlace === 'bag'}
        onClose={() => setActivePlace(null)}
        coins={coins}
        energy={energy}
        inventory={inventory}
        onConsume={handleConsumeItem}
        onOpenPlace={(p) => handleWorldInteract(p)}
      />

      <HowToPlayModal
        open={activePlace === 'help'}
        onClose={() => setActivePlace(null)}
      />

      {selectedCert && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={selectedCert.title}
          onClick={() => setSelectedCert(null)}
        >
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-topbar">
              <span className="panel-eyebrow">{selectedCert.issuer}</span>
              <button
                type="button"
                className="top-icon-btn"
                onClick={() => setSelectedCert(null)}
                aria-label="Close preview"
              >
                <X size={16} />
              </button>
            </div>
            <h3 className="modal-title">{selectedCert.title}</h3>
            <img
              src={selectedCert.image}
              alt={`${selectedCert.title}`}
              className="cert-preview-img"
            />
          </div>
        </div>
      )}

      {showSimpleView && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Simple Portfolio View"
          onClick={() => setShowSimpleView(false)}
        >
          <div className="modal-panel simple-portfolio-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-topbar">
              <span className="panel-eyebrow">RECRUITER VIEW &middot; SINGLE PAGE</span>
              <button
                type="button"
                className="top-icon-btn"
                onClick={() => setShowSimpleView(false)}
                aria-label="Close simple portfolio"
              >
                <X size={16} />
              </button>
            </div>

            <div className="simple-hero">
              <img src={PROFILE.avatar} alt={PROFILE.fullName} className="simple-avatar" />
              <div>
                <h2 className="modal-title" style={{ marginTop: 0 }}>{PROFILE.fullName}</h2>
                <p className="simple-role">{PROFILE.role}</p>
                <p className="simple-loc">{PROFILE.college} &middot; {PROFILE.location}</p>
              </div>
            </div>

            <p className="modal-desc">{PROFILE.heroSummary}</p>

            <div className="contact-btns" style={{ marginTop: '0.9rem' }}>
              <a href={`mailto:${PROFILE.email}`} className="contact-pill primary">
                <Mail size={14} /> {PROFILE.email}
              </a>
              <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="contact-pill">
                <Linkedin size={14} /> LinkedIn
              </a>
              <a href={PROFILE.github} target="_blank" rel="noreferrer" className="contact-pill">
                <Github size={14} /> GitHub
              </a>
            </div>

            <div className="simple-section">
              <div className="skill-group-head">Core Foundations (Write Directly)</div>
              <div className="chip-wrap">
                {CORE_SKILLS.map((s) => (
                  <span className="chip core" key={s.name}>{s.name}</span>
                ))}
              </div>
              <div className="skill-group-head" style={{ marginTop: '0.9rem' }}>
                Project Stack (AI-Assisted Workflows)
              </div>
              <div className="chip-wrap">
                {PROJECT_STACK.map((s) => (
                  <span className="chip" key={s.name}>{s.name}</span>
                ))}
              </div>
            </div>

            <div className="simple-section">
              <div className="skill-group-head">Projects ({PROJECTS.length})</div>
              <div className="mini-project-list">
                {PROJECTS.map((p) => (
                  <article className="mini-project-card" key={p.id}>
                    <div className="mini-project-top">
                      <h3 className="mini-project-title">{p.title}</h3>
                      {p.status && <span className="wip-badge">{p.status}</span>}
                    </div>
                    <p className="mini-project-desc">{p.tagline}</p>
                    <div className="mini-project-foot">
                      <span className="mini-mode">{p.buildMode}</span>
                      <a href={p.githubUrl} target="_blank" rel="noreferrer" className="mini-link">
                        GitHub <ArrowUpRight size={12} />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div className="simple-section">
              <div className="skill-group-head">Journey &amp; Roles</div>
              <div className="journey-list">
                {JOURNEY.map((j) => (
                  <article key={j.title} className={`journey-card ${j.featured ? 'gold' : ''}`}>
                    <div className="journey-meta">
                      <span>{j.tag}</span>
                      <span>{j.date}</span>
                    </div>
                    <h3>{j.title}</h3>
                    <div className="journey-org">{j.org}</div>
                    <p className="journey-detail">{j.detail}</p>
                  </article>
                ))}
              </div>
            </div>

            <div className="simple-section">
              <div className="skill-group-head">Education</div>
              <div className="edu-grid">
                {EDUCATION.map((e) => (
                  <div className="edu-card" key={e.degree}>
                    <strong>{e.degree}</strong>
                    <span>{e.school}</span>
                    <small>{e.period}{e.score ? ` · ${e.score}` : ''}</small>
                  </div>
                ))}
              </div>
            </div>

            <div className="simple-section">
              <div className="skill-group-head">Certificates &amp; Award Photo</div>
              <div className="cert-grid">
                {CERTIFICATIONS.map((c) => (
                  <div className="cert-item" key={c.title}>
                    <Award size={14} style={{ color: '#fde68a', marginBottom: 4 }} />
                    <strong>{c.title}</strong>
                    <span>{c.issuer}</span>
                    {c.image && (
                      <button
                        type="button"
                        className="mini-link"
                        style={{ marginTop: 6 }}
                        onClick={() => setSelectedCert(c)}
                      >
                        View Certificate <ArrowUpRight size={11} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button
                type="button"
                className="award-photo-card"
                style={{ marginTop: '0.7rem' }}
                onClick={() =>
                  setSelectedCert({
                    title: 'IDEASPARK 2026 — Team MORTAL',
                    issuer: 'St. Joseph Engineering College, Mangaluru',
                    image: './ideaspark-2026-winner.jpg',
                  })
                }
              >
                <img
                  src="./ideaspark-2026-winner.jpg"
                  alt="IDEASPARK 2026 winning moment with Team MORTAL at SJEC"
                  className="award-photo-thumb"
                />
                <div className="award-photo-meta">
                  <strong>IDEASPARK 2026 — Team MORTAL</strong>
                  <span>Click to enlarge photo ↗</span>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {endingOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Deploy Shipped Celebration"
          onClick={() => setEndingOpen(false)}
        >
          <div className="modal-panel ending-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-topbar">
              <span className="panel-eyebrow">
                <Sparkles size={12} style={{ display: 'inline', marginRight: 5, verticalAlign: '-1px' }} />
                BUILD 100% &middot; ALL 5 STATIONS ONLINE
              </span>
              <button
                type="button"
                className="top-icon-btn"
                onClick={() => setEndingOpen(false)}
                aria-label="Close ending card"
              >
                <X size={16} />
              </button>
            </div>

            <h2 className="ending-title">DEPLOY SHIPPED!</h2>
            <p className="modal-desc">
              Fireworks are lighting up the rooftop — thanks for exploring every station of
              Adithya&rsquo;s late-night portfolio.
            </p>

            <div className="ending-stats">
              <div>
                <small>BUILD</small>
                <strong>100%</strong>
              </div>
              <div>
                <small>DEV GEMS</small>
                <strong>{gemsCount}/{TOTAL_GEMS}</strong>
              </div>
              <div>
                <small>CAT PETS</small>
                <strong>{catPets}</strong>
              </div>
            </div>

            <div className="share-box">
              <label htmlFor="share-caption-input" className="skill-group-head">
                <Share2 size={12} style={{ display: 'inline', marginRight: 5, verticalAlign: '-1px' }} />
                Share on LinkedIn (Editable Caption)
              </label>
              <textarea
                id="share-caption-input"
                rows={4}
                className="share-textarea"
                value={shareCaption}
                onChange={(e) => setShareCaption(e.target.value)}
              />
              <button type="button" className="contact-pill primary" onClick={handleCopyCaption}>
                {captionCopied ? <Check size={14} /> : <Copy size={14} />}
                {captionCopied ? 'Copied Caption!' : 'Copy Share Caption'}
              </button>
            </div>

            <div className="modal-actions">
              <a href={`mailto:${PROFILE.email}`} className="contact-pill">
                <Mail size={14} /> Email
              </a>
              <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="contact-pill">
                <Linkedin size={14} /> LinkedIn
              </a>
              <a href={PROFILE.github} target="_blank" rel="noreferrer" className="contact-pill">
                <Github size={14} /> GitHub
              </a>
              <button type="button" className="contact-pill" onClick={() => setEndingOpen(false)}>
                Keep Exploring
              </button>
              <button type="button" className="contact-pill danger" onClick={handleResetProgress}>
                <RotateCcw size={14} /> Play Again / Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
