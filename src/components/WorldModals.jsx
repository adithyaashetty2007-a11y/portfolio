import { useEffect, useRef, useState } from 'react';
import {
  Backpack,
  BedDouble,
  Coffee,
  Coins,
  CupSoda,
  DoorOpen,
  Gamepad2,
  Heart,
  HelpCircle,
  Moon,
  Package,
  ShoppingBag,
  Sparkles,
  Sun,
  Tv,
  UtensilsCrossed,
  X,
  Zap,
} from 'lucide-react';
import { ALL_SNACKS, JUICE_ITEMS, MARKET_ITEMS, TV_CHANNELS } from '../data/worldItems.js';

export function NeighborHomeModal({
  open,
  onClose,
  energy,
  psBestScore,
  onKnock,
  onMeal,
  onPsFinish,
  onChannelChange,
}) {
  const [tab, setTab] = useState('ps');
  const [tvIdx, setTvIdx] = useState(0);
  const [mealMsg, setMealMsg] = useState('');

  // Mini PlayStation reaction-catch game!
  const [psPlaying, setPsPlaying] = useState(false);
  const [psScore, setPsScore] = useState(0);
  const [psTime, setPsTime] = useState(10);
  const [targetPos, setTargetPos] = useState({ x: 50, y: 50 });
  const scoreRef = useRef(0);

  useEffect(() => {
    if (!open) {
      setPsPlaying(false);
      setMealMsg('');
    }
  }, [open]);

  useEffect(() => {
    if (!psPlaying) return undefined;
    const tick = setInterval(() => {
      setPsTime((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(tick);
  }, [psPlaying]);

  useEffect(() => {
    if (psPlaying && psTime === 0) {
      setPsPlaying(false);
      onPsFinish(scoreRef.current);
    }
  }, [psPlaying, psTime, onPsFinish]);

  if (!open) return null;

  const startPs = () => {
    scoreRef.current = 0;
    setPsScore(0);
    setPsTime(10);
    setTargetPos({
      x: 18 + Math.random() * 64,
      y: 24 + Math.random() * 52,
    });
    setPsPlaying(true);
  };

  const hitTarget = () => {
    if (!psPlaying) return;
    scoreRef.current += 1;
    setPsScore(scoreRef.current);
    setTargetPos({
      x: 16 + Math.random() * 68,
      y: 22 + Math.random() * 56,
    });
  };

  const curTv = TV_CHANNELS[tvIdx];

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Neighbor's Home" onClick={onClose}>
      <div className="modal-panel world-modal neighbor-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-topbar">
          <span className="panel-eyebrow">NEIGHBOR&rsquo;S HOME &middot; WEST BRIDGE</span>
          <button type="button" className="top-icon-btn" onClick={onClose} aria-label="Leave house">
            <X size={16} />
          </button>
        </div>

        <div className="world-header-row">
          <div>
            <h2 className="modal-title" style={{ marginTop: '0.2rem' }}>Friend&rsquo;s Cozy Home</h2>
            <p className="panel-sub" style={{ marginTop: '0.18rem' }}>
              Knock, hang out, play PlayStation, grab lunch or dinner, and watch TV.
            </p>
          </div>
          <button type="button" className="mini-outline-btn knock-btn" onClick={onKnock}>
            <DoorOpen size={14} /> Knock Door
          </button>
        </div>

        <div className="energy-strip">
          <span><Zap size={12} style={{ display: 'inline', verticalAlign: '-1px', marginRight: 4 }} />Energy</span>
          <div className="build-track energy-track">
            <span className="build-fill energy-fill" style={{ width: `${energy}%` }} />
          </div>
          <strong>{energy}%</strong>
        </div>

        <div className="filter-pills" role="tablist" aria-label="House rooms">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'ps'}
            className={`filter-pill ${tab === 'ps' ? 'active' : ''}`}
            onClick={() => setTab('ps')}
          >
            <Gamepad2 size={12} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 4 }} />
            PlayStation
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'tv'}
            className={`filter-pill ${tab === 'tv' ? 'active' : ''}`}
            onClick={() => setTab('tv')}
          >
            <Tv size={12} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 4 }} />
            Watch TV
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'food'}
            className={`filter-pill ${tab === 'food' ? 'active' : ''}`}
            onClick={() => setTab('food')}
          >
            <UtensilsCrossed size={12} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 4 }} />
            Lunch &amp; Dinner
          </button>
        </div>

        {tab === 'ps' && (
          <div className="room-card">
            <div className="ps-hud">
              <span><strong>PS MINI</strong> &middot; TAP GLOWING ORBS</span>
              <span>TIME: <strong>{psTime}s</strong> &middot; SCORE: <strong>{psScore}</strong> &middot; BEST: <strong>{psBestScore}</strong></span>
            </div>
            <div className="ps-screen">
              {!psPlaying ? (
                <div className="ps-idle">
                  <Gamepad2 size={32} style={{ color: '#38bdf8' }} />
                  <strong>Ready to play?</strong>
                  <small>Score points in 10s — earn +15 coins after every match!</small>
                  <button type="button" className="hero-btn-primary" style={{ marginTop: '0.6rem', padding: '0.58rem 1.2rem', fontSize: '0.84rem' }} onClick={startPs}>
                    {psScore > 0 ? 'Play Again' : 'Start Match'}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="ps-orb"
                  style={{ left: `${targetPos.x}%`, top: `${targetPos.y}%` }}
                  onClick={hitTarget}
                  aria-label="Hit game orb"
                >
                  <Sparkles size={16} />
                </button>
              )}
            </div>
          </div>
        )}

        {tab === 'tv' && (
          <div className="room-card">
            <div className="tv-screen" style={{ background: curTv.bg }}>
              <span className="tv-emoji">{curTv.emoji}</span>
              <strong>{curTv.name}</strong>
              <p>{curTv.tagline}</p>
            </div>
            <div className="tv-controls">
              {TV_CHANNELS.map((ch, idx) => (
                <button
                  key={ch.id}
                  type="button"
                  className={`filter-pill ${tvIdx === idx ? 'active' : ''}`}
                  onClick={() => {
                    setTvIdx(idx);
                    onChannelChange?.(ch.name);
                  }}
                >
                  CH 0{idx + 1}
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === 'food' && (
          <div className="room-card">
            <div className="meal-grid">
              <button
                type="button"
                className="meal-card"
                onClick={() => {
                  onMeal('Lunch', 'Hot rice, dal & crispy sides served!');
                  setMealMsg('Lunch finished! Energy refilled to 100%.');
                }}
              >
                <span className="meal-emoji">🍛</span>
                <strong>Have Lunch</strong>
                <small>Warm home plate &middot; Energy → 100%</small>
              </button>
              <button
                type="button"
                className="meal-card"
                onClick={() => {
                  onMeal('Dinner', 'Cozy late-night dinner served with warm lights!');
                  setMealMsg('Dinner finished! Ready for late-night builds.');
                }}
              >
                <span className="meal-emoji">🍜</span>
                <strong>Have Dinner</strong>
                <small>Cozy night meal &middot; Energy → 100%</small>
              </button>
            </div>
            {mealMsg && <p className="meal-feedback">✓ {mealMsg}</p>}
          </div>
        )}
      </div>
    </div>
  );
}

export function SupermarketModal({ open, onClose, coins, inventory, onBuy }) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="24/7 Mini Supermarket" onClick={onClose}>
      <div className="modal-panel world-modal mart-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-topbar">
          <span className="panel-eyebrow">24/7 MART &middot; EAST BRIDGE</span>
          <div className="modal-topbar-right">
            <span className="coin-pill"><Coins size={13} /> {coins} Coins</span>
            <button type="button" className="top-icon-btn" onClick={onClose} aria-label="Close supermarket">
              <X size={16} />
            </button>
          </div>
        </div>

        <h2 className="modal-title">
          <ShoppingBag size={22} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 8, color: '#fb923c' }} />
          Mini Supermarket
        </h2>
        <p className="panel-sub">
          Spend coins to pick up Lays chips and chocolates — stored right in your Bag.
        </p>

        <div className="shop-grid">
          {MARKET_ITEMS.map((item) => {
            const owned = inventory[item.id] || 0;
            const canAfford = coins >= item.price;
            return (
              <div className="shop-card" key={item.id}>
                <div className="shop-badge-row">
                  <span className="pack-chip" style={{ background: item.accent, color: '#0b1120' }}>
                    {item.badge}
                  </span>
                  <span className="owned-tag">Bag: {owned}</span>
                </div>
                <strong>{item.name}</strong>
                <p>{item.desc}</p>
                <div className="shop-foot">
                  <span className="price-tag"><Coins size={12} /> {item.price}</span>
                  <button
                    type="button"
                    className={`buy-btn ${canAfford ? '' : 'disabled'}`}
                    disabled={!canAfford}
                    onClick={() => onBuy(item, 'mart')}
                  >
                    Buy
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function FetchBoxModal({ open, onClose, coins, inventory, onBuy }) {
  const [dispensedMsg, setDispensedMsg] = useState('');
  const [dispensing, setDispensing] = useState(false);

  useEffect(() => {
    if (!open) {
      setDispensedMsg('');
      setDispensing(false);
    }
  }, [open]);

  if (!open) return null;

  const handleFetch = (item) => {
    if (coins < item.price || dispensing) return;
    setDispensing(true);
    setDispensedMsg(`Dispensing ${item.name}...`);
    onBuy(item, 'fetchbox');
    setTimeout(() => {
      setDispensing(false);
      setDispensedMsg(`✓ Grabbed ${item.name} from pickup slot!`);
    }, 480);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Fetch Box Juice Kiosk" onClick={onClose}>
      <div className="modal-panel world-modal fetch-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-topbar">
          <span className="panel-eyebrow">FETCH BOX &middot; CHILLED JUICES</span>
          <div className="modal-topbar-right">
            <span className="coin-pill"><Coins size={13} /> {coins} Coins</span>
            <button type="button" className="top-icon-btn" onClick={onClose} aria-label="Close Fetch Box">
              <X size={16} />
            </button>
          </div>
        </div>

        <h2 className="modal-title">
          <CupSoda size={22} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 8, color: '#38bdf8' }} />
          Fetch Box Juice Station
        </h2>
        <p className="panel-sub">
          Tap a chilled juice to pay with coins and dispense it straight into your Bag.
        </p>

        <div className="shop-grid">
          {JUICE_ITEMS.map((item) => {
            const owned = inventory[item.id] || 0;
            const canAfford = coins >= item.price;
            return (
              <div className="shop-card" key={item.id}>
                <div className="shop-badge-row">
                  <span className="pack-chip" style={{ background: item.accent, color: '#0b1120' }}>
                    {item.badge}
                  </span>
                  <span className="owned-tag">Bag: {owned}</span>
                </div>
                <strong>{item.name}</strong>
                <p>{item.desc}</p>
                <div className="shop-foot">
                  <span className="price-tag"><Coins size={12} /> {item.price}</span>
                  <button
                    type="button"
                    className={`buy-btn cyan ${canAfford ? '' : 'disabled'}`}
                    disabled={!canAfford || dispensing}
                    onClick={() => handleFetch(item)}
                  >
                    Fetch
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className={`pickup-slot ${dispensing ? 'active' : ''}`}>
          <Package size={15} />
          <span>{dispensedMsg || 'Pickup slot ready — select a juice above.'}</span>
        </div>
      </div>
    </div>
  );
}

export function BagModal({ open, onClose, coins, energy, inventory, onConsume, onOpenPlace }) {
  if (!open) return null;

  const ownedItems = ALL_SNACKS.filter((item) => (inventory[item.id] || 0) > 0);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Snacks and Juice Bag" onClick={onClose}>
      <div className="modal-panel world-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-topbar">
          <span className="panel-eyebrow">INVENTORY &middot; SNACKS &amp; DRINKS</span>
          <button type="button" className="top-icon-btn" onClick={onClose} aria-label="Close bag">
            <X size={16} />
          </button>
        </div>

        <h2 className="modal-title">
          <Backpack size={22} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 8, color: '#fde68a' }} />
          My Rooftop Bag
        </h2>

        <div className="energy-strip">
          <span><Coins size={12} style={{ display: 'inline', verticalAlign: '-1px', marginRight: 3 }} /><strong>{coins} Coins</strong></span>
          <div className="build-track energy-track">
            <span className="build-fill energy-fill" style={{ width: `${energy}%` }} />
          </div>
          <strong>Energy {energy}%</strong>
        </div>

        {ownedItems.length === 0 ? (
          <div className="bag-empty">
            <p>Your bag is empty! Cross the east bridge to buy Lays, chocolates, or juices.</p>
            <div className="modal-actions" style={{ marginTop: '0.85rem' }}>
              <button type="button" className="contact-pill primary" onClick={() => { onClose(); onOpenPlace('market'); }}>
                Visit 24/7 Mart
              </button>
              <button type="button" className="contact-pill" onClick={() => { onClose(); onOpenPlace('fetchbox'); }}>
                Open Fetch Box
              </button>
            </div>
          </div>
        ) : (
          <div className="shop-grid">
            {ownedItems.map((item) => (
              <div className="shop-card" key={item.id}>
                <div className="shop-badge-row">
                  <span className="pack-chip" style={{ background: item.accent, color: '#0b1120' }}>
                    {item.badge}
                  </span>
                  <span className="owned-tag">x{inventory[item.id]}</span>
                </div>
                <strong>{item.name}</strong>
                <p>+{item.energy}% energy</p>
                <button
                  type="button"
                  className="buy-btn"
                  style={{ marginTop: '0.45rem', alignSelf: 'flex-start' }}
                  onClick={() => onConsume(item)}
                >
                  {item.verb} 1
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function HowToPlayModal({ open, onClose }) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="How to Play" onClick={onClose}>
      <div className="modal-panel world-modal help-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-topbar">
          <span className="panel-eyebrow">QUICK GUIDE &middot; CONTROLS &amp; WORLD</span>
          <button type="button" className="top-icon-btn" onClick={onClose} aria-label="Close guide">
            <X size={16} />
          </button>
        </div>

        <h2 className="modal-title">
          <HelpCircle size={22} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 8, color: '#38bdf8' }} />
          How to Play
        </h2>
        <p className="panel-sub">
          Explore the rooftop, visit your neighbor, grab snacks &amp; juices, or click{' '}
          <strong>Simple Portfolio</strong> anytime for the clean single-page view.
        </p>

        <div className="help-grid">
          <div className="help-card">
            <strong>Controls</strong>
            <ul>
              <li><span className="kbd">WASD</span> / Arrows — Walk (hold <span className="kbd">Shift</span> to run)</li>
              <li><span className="kbd">Space</span> — Jump (or touch D-pad on mobile)</li>
              <li><span className="kbd">E</span> or click — Open props, knock door &amp; shop</li>
              <li><span className="kbd">Q</span> — Open Quest Log &amp; quick-jump menu</li>
              <li>Drag mouse to rotate &middot; Scroll to zoom</li>
            </ul>
          </div>

          <div className="help-card">
            <strong>Portfolio Quests (0% → 100%)</strong>
            <ul>
              <li>Visit all <strong>5 rooftop stations</strong> (Laptop, Crate, Trophy, Bookshelf, Mailbox)</li>
              <li>Red diamond = unvisited, Green = unlocked (+20%, +10 coins)</li>
              <li>Collect <strong>6 Dev Gems</strong> (+20 coins each) &amp; click the <strong>cat</strong> 3×</li>
              <li>Hit <strong>100%</strong> for rooftop fireworks &amp; ending card</li>
            </ul>
          </div>

          <div className="help-card">
            <strong>West Bridge → Friend&rsquo;s Home</strong>
            <ul>
              <li>Cross left or jump via <strong>LOG [Q]</strong></li>
              <li>Knock door → Play <strong>PlayStation</strong> (+15 coins/round)</li>
              <li>Watch <strong>TV</strong> (3 channels) &amp; grab <strong>Lunch / Dinner</strong> (100% Energy)</li>
            </ul>
          </div>

          <div className="help-card">
            <strong>East Bridge → Mart, Fetch Box &amp; Sleep</strong>
            <ul>
              <li><strong>24/7 MART:</strong> Buy Lays &amp; chocolates with coins</li>
              <li><strong>FETCH BOX:</strong> Buy chilled juices &amp; milkshake</li>
              <li>Finish <strong>Portfolio + Mart + Friend&rsquo;s Home</strong>, then return home for <strong>automatic Night Shift</strong>!</li>
              <li>Open your <strong>home door</strong> to enter the <strong>Kitchen, Big Bed &amp; Cat Mat</strong></li>
            </ul>
          </div>
        </div>

        <div className="modal-actions">
          <button type="button" className="contact-pill primary" onClick={onClose}>
            Got it — Let&rsquo;s Play!
          </button>
        </div>
      </div>
    </div>
  );
}

export function HomeInteriorModal({
  open,
  onClose,
  sleepy,
  energy,
  inventory,
  onConsume,
  onSleep,
  onWakeSunny,
  onKitchenAction,
  onPetCatInside,
}) {
  const [sleeping, setSleeping] = useState(false);
  const [roomMsg, setRoomMsg] = useState('');
  const [catPurring, setCatPurring] = useState(false);

  useEffect(() => {
    if (!open) {
      setSleeping(false);
      setRoomMsg('');
      setCatPurring(false);
    }
  }, [open]);

  if (!open) return null;

  const snacksInFridge = ALL_SNACKS.filter((item) => (inventory[item.id] || 0) > 0);

  const handleBedSleep = () => {
    setSleeping(true);
    setCatPurring(true);
    setRoomMsg('Lights dimmed — sleeping in the big bed while your cat naps on the mat. Zzz... 🌙');
    onSleep?.();
  };

  const handleCatMat = () => {
    setCatPurring(true);
    setRoomMsg('Your coding cat curled up on the small mat and started purring. 🐾');
    onPetCatInside?.();
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Inside My Home" onClick={onClose}>
      <div className={`modal-panel world-modal home-interior-modal ${sleeping ? 'lights-out' : ''}`} onClick={(e) => e.stopPropagation()}>
        <div className="modal-topbar">
          <span className="panel-eyebrow">
            {sleeping ? 'GOODNIGHT · LIGHTS DIMMED' : sleepy ? 'TIME FOR BED · NIGHT SHIFT' : 'INSIDE MY HOME'}
          </span>
          <button type="button" className="top-icon-btn" onClick={onClose} aria-label="Step back outside">
            <X size={16} />
          </button>
        </div>

        <h2 className="modal-title">
          {sleeping ? 'Sweet Dreams 🌙' : 'Welcome Inside My Home'}
        </h2>
        <p className="panel-sub">
          {sleeping
            ? 'Resting up after exploring the portfolio, grabbing snacks, and hanging out at Friend\'s Home.'
            : sleepy
            ? 'You explored everything today — grab a warm drink in the kitchen, then rest in your big bed while your cat sleeps on the mat.'
            : 'My cozy indoor space — kitchen on the left, bedroom with a big bed and a small mat for my coding cat on the right.'}
        </p>

        <div className="energy-strip">
          <span><Zap size={12} style={{ display: 'inline', verticalAlign: '-1px', marginRight: 4 }} />Energy</span>
          <div className="build-track energy-track">
            <span className="build-fill energy-fill" style={{ width: `${energy}%` }} />
          </div>
          <strong>{energy}%</strong>
        </div>

        <div className="interior-floorplan">
          {/* ─── LEFT ROOM: COZY KITCHEN ─── */}
          <div className="interior-room kitchen-room">
            <div className="room-label">🍳 KITCHEN</div>

            <div className="kitchen-counters">
              <div className="kitchen-appliance fridge">
                <span>🧊</span>
                <strong>Fridge</strong>
                <small>{snacksInFridge.length > 0 ? `${snacksInFridge.length} snack types` : 'Empty — visit Mart'}</small>
              </div>
              <div className="kitchen-appliance stove">
                <span>{sleeping ? '🌙' : '♨️'}</span>
                <strong>Stove &amp; Kettle</strong>
                <small>Late-night chai</small>
              </div>
            </div>

            <div className="kitchen-actions">
              <button
                type="button"
                className="interior-btn"
                onClick={() => {
                  setSleeping(false);
                  setRoomMsg('Made a warm cup of late-night chai! ☕');
                  onKitchenAction?.('chai', 'Made warm chai in the kitchen! ☕');
                }}
              >
                <Coffee size={13} /> Warm Chai
              </button>
              <button
                type="button"
                className="interior-btn"
                onClick={() => {
                  setSleeping(false);
                  setRoomMsg('Drank a glass of cool water from the kitchen! 💧');
                  onKitchenAction?.('water', 'Cool glass of water — refreshed! 💧');
                }}
              >
                <CupSoda size={13} /> Drink Water
              </button>
            </div>

            {snacksInFridge.length > 0 && (
              <div className="fridge-snacks">
                <small>IN FRIDGE / BAG:</small>
                <div className="fridge-chips">
                  {snacksInFridge.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="fridge-chip"
                      onClick={() => {
                        onConsume?.(item);
                        setRoomMsg(`Enjoyed ${item.name} in the kitchen! +${item.energy}% Energy`);
                      }}
                    >
                      {item.badge} ×{inventory[item.id]} · {item.verb}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ─── RIGHT ROOM: COZY BEDROOM + BIG BED + SMALL CAT MAT ─── */}
          <div className={`interior-room bedroom-room ${sleeping ? 'dim' : ''}`}>
            <div className="room-label">🛏️ BEDROOM</div>

            <div className="night-window" aria-hidden="true">
              <span>{sleeping ? '✨ 🌙 ✨' : '🌃 🌙'}</span>
            </div>

            <div className="bedroom-furniture">
              {/* Big cozy bed for Adithya */}
              <button
                type="button"
                className={`big-bed ${sleeping ? 'tucked-in' : ''}`}
                onClick={handleBedSleep}
              >
                <div className="bed-headboard" />
                <div className="bed-pillow">
                  {sleeping && <span className="sleep-avatar">😴</span>}
                </div>
                <div className="bed-blanket">
                  <BedDouble size={18} />
                  <strong>{sleeping ? 'Sleeping...' : 'Big Bed'}</strong>
                  <small>{sleeping ? 'Z z z' : 'Tap to sleep'}</small>
                </div>
                {sleeping && <span className="zzz-float">Zzz</span>}
              </button>

              {/* Small cozy woven mat for the coding cat */}
              <button
                type="button"
                className={`cat-mat ${catPurring || sleeping ? 'purring' : ''}`}
                onClick={handleCatMat}
              >
                <span className="cat-mat-emoji">{sleeping || catPurring ? '😺' : '🐈'}</span>
                <strong>Cat Mat</strong>
                <small>{sleeping || catPurring ? 'Purr... zzz' : 'Small mat'}</small>
              </button>
            </div>
          </div>
        </div>

        {roomMsg && <p className="meal-feedback" style={{ marginTop: '0.85rem' }}>{roomMsg}</p>}

        <div className="modal-actions">
          {!sleeping ? (
            <button type="button" className="contact-pill primary" onClick={handleBedSleep}>
              <Moon size={14} /> Go to Sleep in Big Bed
            </button>
          ) : (
            <button type="button" className="contact-pill primary" onClick={onWakeSunny}>
              <Sun size={14} /> Wake Up · Sunny Day
            </button>
          )}
          <button type="button" className="contact-pill" onClick={handleCatMat}>
            <Heart size={14} /> Pet Cat on Mat
          </button>
          <button type="button" className="contact-pill" onClick={onClose}>
            <DoorOpen size={14} /> Step Outside
          </button>
        </div>
      </div>
    </div>
  );
}
