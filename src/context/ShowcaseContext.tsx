import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  DEFENSE_FORCES,
  RANKS_DATA,
  POSTS_ROLES_DATA,
  BADGES_DATA,
  EQUIPMENT_DATA,
  CAPABILITIES_DATA,
  CAREER_DATA,
  ARCHIVAL_EXHIBITS
} from '../data/defenseData';
import { UNIFORMS_DATA } from '../data/uniformsData';
import { CAREER_DEPTH } from '../data/careerDepth';
import {
  DefenseForce,
  RankItem,
  PostRole,
  UniformItem,
  BadgeItem,
  EquipmentItem,
  CapabilityItem,
  CareerPathway,
  ComparisonItem,
  ArchivalExhibitItem
} from '../types/tactical';
import { validateComparisonAddition } from '../utils/tacticalLogic';

export type ViewSection = 
  | 'dashboard'
  | 'forces'
  | 'force-detail'
  | 'ranks'
  | 'posts'
  | 'uniforms'
  | 'badges'
  | 'equipment'
  | 'capabilities'
  | 'history'
  | 'archive'
  | 'careers'
  | 'simulator'
  | 'compare'
  | 'favorites'
  | 'admin'
  | 'explore'
  | 'personnel'
  | 'about';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning';
}

interface FavoriteEntry {
  id: string;
  type: 'rank' | 'post' | 'uniform' | 'badge' | 'equipment' | 'career' | 'exhibit';
  data: any;
  savedAt: string;
}

// Hash deep-links: every view is shareable and survives a refresh, with no
// router dependency. '#/forces/army' opens the Army service guide, etc.
const VIEW_HASHES: Record<ViewSection, string> = {
  dashboard: '#/',
  forces: '#/forces',
  'force-detail': '#/forces',
  ranks: '#/ranks',
  posts: '#/posts',
  uniforms: '#/uniforms',
  badges: '#/badges',
  equipment: '#/equipment',
  capabilities: '#/capabilities',
  history: '#/history',
  archive: '#/archive',
  careers: '#/careers',
  simulator: '#/simulator',
  compare: '#/compare',
  favorites: '#/favorites',
  admin: '#/admin',
  explore: '#/explore',
  personnel: '#/personnel',
  about: '#/about',
};

function parseHash(): { view: ViewSection; forceId?: string; itemId?: string } {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const [seg, param] = raw.split('/');
  if (!seg) return { view: 'dashboard' };
  if (seg === 'forces' && param && ['army', 'navy', 'air-force'].includes(param)) {
    return { view: 'force-detail', forceId: param };
  }
  if ((Object.keys(VIEW_HASHES) as ViewSection[]).includes(seg as ViewSection)) {
    return { view: seg as ViewSection, itemId: param ? decodeURIComponent(param) : undefined };
  }
  return { view: 'dashboard' };
}

function hashFor(view: ViewSection, forceId: string): string {
  if (view === 'force-detail') return `#/forces/${forceId}`;
  return VIEW_HASHES[view];
}

interface ShowcaseContextType {
  // Navigation
  activeView: ViewSection;
  setActiveView: (view: ViewSection) => void;
  routeItemId: string | null;
  openItemRoute: (view: ViewSection, id: string) => void;
  closeItemRoute: () => void;
  selectedForceId: string;
  setSelectedForceId: (id: string) => void;
  navigateToForce: (forceId: string) => void;

  // Modals & Detail sheets
  selectedRank: RankItem | null;
  setSelectedRank: (rank: RankItem | null) => void;
  selectedPost: PostRole | null;
  setSelectedPost: (post: PostRole | null) => void;
  selectedUniform: UniformItem | null;
  setSelectedUniform: (uniform: UniformItem | null) => void;
  selectedBadge: BadgeItem | null;
  setSelectedBadge: (badge: BadgeItem | null) => void;
  selectedEquipment: EquipmentItem | null;
  setSelectedEquipment: (equip: EquipmentItem | null) => void;
  selectedCareer: CareerPathway | null;
  setSelectedCareer: (career: CareerPathway | null) => void;
  selectedExhibit: ArchivalExhibitItem | null;
  setSelectedExhibit: (exhibit: ArchivalExhibitItem | null) => void;

  // Global Search
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;

  // Favorites
  favorites: FavoriteEntry[];
  toggleFavorite: (id: string, type: FavoriteEntry['type'], data: any) => void;
  isFavorite: (id: string) => boolean;
  clearFavorites: () => void;

  // Comparison
  compareItems: ComparisonItem[];
  addToCompare: (item: any, type: ComparisonItem['type']) => boolean;
  removeFromCompare: (id: string) => void;
  clearCompare: () => void;
  isComparing: (id: string) => boolean;

  // Toast notifications
  toasts: ToastMessage[];
  removeToast: (id: string) => void;
  showToast: (message: string, type?: ToastMessage['type']) => void;

  // Data collections (support local modifications via admin)
  forces: DefenseForce[];
  ranks: RankItem[];
  posts: PostRole[];
  uniforms: UniformItem[];
  badges: BadgeItem[];
  equipment: EquipmentItem[];
  capabilities: CapabilityItem[];
  careers: CareerPathway[];
  archivalExhibits: ArchivalExhibitItem[];

  // Admin mutation helpers
  addItem: (collection: 'equipment' | 'uniforms' | 'posts' | 'ranks', item: any) => void;
  updateItem: (collection: 'equipment' | 'uniforms' | 'posts' | 'ranks', id: string, updated: any) => void;
  deleteItem: (collection: 'equipment' | 'uniforms' | 'posts' | 'ranks', id: string) => void;
  resetAllData: () => void;
  hasLocalChanges: boolean;
}


// Returning visitors: a saved Admin overlay must not hide newly published
// catalog items. Merge saved entries with the current defaults by id —
// defaults win for known ids (so corrections/expansions show), and any
// genuinely custom saved items are kept at the front.
function readTombstones(key: string): Set<string> {
  try {
    const raw = localStorage.getItem(`${key}_deleted`);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed.filter((x: any) => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}

function writeTombstones(key: string, ids: Set<string>) {
  try {
    localStorage.setItem(`${key}_deleted`, JSON.stringify([...ids]));
  } catch { /* private mode */ }
}

function mergeWithDefaults<T extends { id: string }>(savedRaw: string | null, defaults: T[], storageKey?: string): T[] {
  const tombstones = storageKey ? readTombstones(storageKey) : new Set<string>();
  const liveDefaults = defaults.filter((d) => !tombstones.has(d.id));
  if (!savedRaw) return liveDefaults;
  try {
    const saved = JSON.parse(savedRaw);
    if (!Array.isArray(saved)) return liveDefaults;
    const defaultIds = new Set(defaults.map((d) => d.id));
    const seen = new Set<string>();
    const custom = saved.filter((i: any) => {
      // Validate overlay entries so malformed localStorage can never
      // crash a view or hide the published catalogue.
      if (!i || typeof i !== 'object' || typeof i.id !== 'string' || !i.id) return false;
      if (defaultIds.has(i.id) || tombstones.has(i.id) || seen.has(i.id)) return false;
      const label = i.name ?? i.title;
      if (typeof label !== 'string' || !label.trim()) return false;
      seen.add(i.id);
      return true;
    }).slice(0, 200);
    return [...custom, ...liveDefaults];
  } catch {
    return liveDefaults;
  }
}

function scrollMainToTop() {
  document.getElementById('app-main')?.scrollTo({ top: 0 });
  window.scrollTo(0, 0);
}

const ShowcaseContext = createContext<ShowcaseContextType | undefined>(undefined);

export const ShowcaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Start on the view named by the URL hash, so a shared link or a refresh
  // lands on the same view instead of always resetting to the Dashboard.
  const [initialHash] = useState(parseHash);
  const [activeView, setActiveViewState] = useState<ViewSection>(initialHash.view);
  const [selectedForceId, setSelectedForceId] = useState<string>(initialHash.forceId ?? 'army');
  const [routeItemId, setRouteItemId] = useState<string | null>(initialHash.itemId ?? null);

  // Keep the URL hash in step with the view (pushState: no hashchange loop),
  // and honour the browser back/forward buttons via the hashchange event.
  const setActiveView = (view: ViewSection) => {
    if (view === activeView) scrollMainToTop();
    setRouteItemId(null);
    setActiveViewState(view);
    const hash = hashFor(view, selectedForceId);
    if (window.location.hash !== hash) window.history.pushState(null, '', hash);
  };

  const openItemRoute = (view: ViewSection, id: string) => {
    setActiveViewState(view);
    setRouteItemId(id);
    const hash = `${VIEW_HASHES[view]}/${encodeURIComponent(id)}`;
    if (window.location.hash !== hash) window.history.pushState(null, '', hash);
  };
  const closeItemRoute = () => {
    if (routeItemId && window.history.length > 1) window.history.back();
    else {
      setRouteItemId(null);
      window.history.replaceState(null, '', VIEW_HASHES[activeView]);
    }
  };

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHash();
      setActiveViewState(parsed.view);
      setRouteItemId(parsed.itemId ?? null);
      if (parsed.forceId) setSelectedForceId(parsed.forceId);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Return to the top of the page whenever the section changes
  useEffect(() => {
    scrollMainToTop();
  }, [activeView, selectedForceId]);

  // Modals
  const [selectedRank, setSelectedRank] = useState<RankItem | null>(null);
  const [selectedPost, setSelectedPost] = useState<PostRole | null>(null);
  const [selectedUniform, setSelectedUniform] = useState<UniformItem | null>(null);
  const [selectedBadge, setSelectedBadge] = useState<BadgeItem | null>(null);
  const [selectedEquipment, setSelectedEquipment] = useState<EquipmentItem | null>(null);
  const [selectedCareer, setSelectedCareer] = useState<CareerPathway | null>(null);
  const [selectedExhibit, setSelectedExhibit] = useState<ArchivalExhibitItem | null>(null);

  // Search
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = (message: string, type: ToastMessage['type'] = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Favorites
  const [favorites, setFavorites] = useState<FavoriteEntry[]>(() => {
    try {
      const saved = localStorage.getItem('tactical_bd_favorites_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('tactical_bd_favorites_v1', JSON.stringify(favorites));
    } catch (e) {
      console.warn('Could not persist favorites to localStorage', e);
    }
  }, [favorites]);

  const toggleFavorite = (id: string, type: FavoriteEntry['type'], data: any) => {
    setFavorites((prev) => {
      const exists = prev.some((f) => f.id === id);
      if (exists) {
        showToast(`Removed from Favorites: ${data.name || data.title || id}`, 'info');
        return prev.filter((f) => f.id !== id);
      } else {
        showToast(`Saved to Favorites: ${data.name || data.title || id}`, 'success');
        return [...prev, { id, type, data, savedAt: new Date().toISOString() }];
      }
    });
  };

  const isFavorite = (id: string) => favorites.some((f) => f.id === id);

  const clearFavorites = () => {
    setFavorites([]);
    showToast('All saved favorites cleared', 'info');
  };

  // Compare System — persisted in localStorage so a reload keeps the table.
  const [compareItems, setCompareItems] = useState<ComparisonItem[]>(() => {
    try {
      const saved = localStorage.getItem('gobdarmy_compare_v1');
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter(
          (c: any) =>
            c && typeof c.id === 'string' && ['rank', 'uniform', 'equipment', 'career'].includes(c.type) && c.data
        )
        .slice(0, 2);
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('gobdarmy_compare_v1', JSON.stringify(compareItems));
    } catch {
      // Ignore storage failures.
    }
  }, [compareItems]);

  const addToCompare = (item: any, type: ComparisonItem['type']): boolean => {
    const check = validateComparisonAddition(compareItems, item.id, type);
    if (!check.allowed) {
      if (check.reason === 'duplicate') {
        showToast('Item is already in comparison table', 'warning');
      } else if (check.reason === 'full') {
        showToast('Comparison slot full (max 2 items). Please clear or remove an item first.', 'warning');
      } else if (check.reason === 'mismatch') {
        showToast(`Cannot compare a ${type} with a ${compareItems[0].type}. Please compare items of the same category.`, 'warning');
      }
      return false;
    }

    setCompareItems((prev) => [...prev, { id: item.id, type, data: item }]);
    showToast(`Added to Compare: ${item.name || item.title}`, 'success');
    return true;
  };

  const removeFromCompare = (id: string) => {
    setCompareItems((prev) => prev.filter((c) => c.id !== id));
    showToast('Removed from comparison', 'info');
  };

  const clearCompare = () => {
    setCompareItems([]);
    showToast('Comparison cleared', 'info');
  };

  const isComparing = (id: string) => compareItems.some((c) => c.id === id);

  // Dynamic Content Collections with local storage overlay for Admin module
  const [equipmentList, setEquipmentList] = useState<EquipmentItem[]>(() => {
    try {
      return mergeWithDefaults(localStorage.getItem('tactical_bd_custom_equipment'), EQUIPMENT_DATA, 'tactical_bd_custom_equipment');
    } catch {
      return EQUIPMENT_DATA;
    }
  });

  const [uniformsList, setUniformsList] = useState<UniformItem[]>(() => {
    try {
      return mergeWithDefaults(localStorage.getItem('tactical_bd_custom_uniforms'), UNIFORMS_DATA, 'tactical_bd_custom_uniforms');
    } catch {
      return UNIFORMS_DATA;
    }
  });

  const [postsList, setPostsList] = useState<PostRole[]>(() => {
    try {
      return mergeWithDefaults(localStorage.getItem('tactical_bd_custom_posts'), POSTS_ROLES_DATA, 'tactical_bd_custom_posts');
    } catch {
      return POSTS_ROLES_DATA;
    }
  });

  const [ranksList, setRanksList] = useState<RankItem[]>(() => {
    try {
      return mergeWithDefaults(localStorage.getItem('tactical_bd_custom_ranks'), RANKS_DATA, 'tactical_bd_custom_ranks');
    } catch {
      return RANKS_DATA;
    }
  });

  const [hasLocalChanges, setHasLocalChanges] = useState<boolean>(() => {
    try {
      return ['tactical_bd_custom_equipment','tactical_bd_custom_uniforms','tactical_bd_custom_posts','tactical_bd_custom_ranks']
        .some((k) => localStorage.getItem(k) || localStorage.getItem(`${k}_deleted`));
    } catch { return false; }
  });

  // Admin Mutations
  const addItem = (collection: 'equipment' | 'uniforms' | 'posts' | 'ranks', item: any) => {
    if (collection === 'equipment') {
      const updated = [item, ...equipmentList];
      setEquipmentList(updated);
      localStorage.setItem('tactical_bd_custom_equipment', JSON.stringify(updated));
    } else if (collection === 'uniforms') {
      const updated = [item, ...uniformsList];
      setUniformsList(updated);
      localStorage.setItem('tactical_bd_custom_uniforms', JSON.stringify(updated));
    } else if (collection === 'posts') {
      const updated = [item, ...postsList];
      setPostsList(updated);
      localStorage.setItem('tactical_bd_custom_posts', JSON.stringify(updated));
    } else if (collection === 'ranks') {
      const updated = [item, ...ranksList];
      setRanksList(updated);
      localStorage.setItem('tactical_bd_custom_ranks', JSON.stringify(updated));
    }
    setHasLocalChanges(true);
    showToast(`New ${collection.slice(0, -1)} added successfully`, 'success');
  };

  const updateItem = (collection: 'equipment' | 'uniforms' | 'posts' | 'ranks', id: string, updated: any) => {
    if (collection === 'equipment') {
      const list = equipmentList.map((i) => (i.id === id ? { ...i, ...updated } : i));
      setEquipmentList(list);
      localStorage.setItem('tactical_bd_custom_equipment', JSON.stringify(list));
    } else if (collection === 'uniforms') {
      const list = uniformsList.map((i) => (i.id === id ? { ...i, ...updated } : i));
      setUniformsList(list);
      localStorage.setItem('tactical_bd_custom_uniforms', JSON.stringify(list));
    } else if (collection === 'posts') {
      const list = postsList.map((i) => (i.id === id ? { ...i, ...updated } : i));
      setPostsList(list);
      localStorage.setItem('tactical_bd_custom_posts', JSON.stringify(list));
    } else if (collection === 'ranks') {
      const list = ranksList.map((i) => (i.id === id ? { ...i, ...updated } : i));
      setRanksList(list);
      localStorage.setItem('tactical_bd_custom_ranks', JSON.stringify(list));
    }
    setHasLocalChanges(true);
    showToast(`Item updated successfully`, 'success');
  };

  const deleteItem = (collection: 'equipment' | 'uniforms' | 'posts' | 'ranks', id: string) => {
    if (collection === 'equipment') {
      const list = equipmentList.filter((i) => i.id !== id);
      setEquipmentList(list);
      localStorage.setItem('tactical_bd_custom_equipment', JSON.stringify(list));
    } else if (collection === 'uniforms') {
      const list = uniformsList.filter((i) => i.id !== id);
      setUniformsList(list);
      localStorage.setItem('tactical_bd_custom_uniforms', JSON.stringify(list));
    } else if (collection === 'posts') {
      const list = postsList.filter((i) => i.id !== id);
      setPostsList(list);
      localStorage.setItem('tactical_bd_custom_posts', JSON.stringify(list));
    } else if (collection === 'ranks') {
      const list = ranksList.filter((i) => i.id !== id);
      setRanksList(list);
      localStorage.setItem('tactical_bd_custom_ranks', JSON.stringify(list));
    }
    const key = `tactical_bd_custom_${collection}`;
    const tomb = readTombstones(key); tomb.add(id); writeTombstones(key, tomb);
    setHasLocalChanges(true);
    showToast(`Item deleted from registry`, 'info');
  };

  const resetAllData = () => {
    localStorage.removeItem('tactical_bd_custom_equipment');
    localStorage.removeItem('tactical_bd_custom_uniforms');
    localStorage.removeItem('tactical_bd_custom_posts');
    localStorage.removeItem('tactical_bd_custom_ranks');
    ['tactical_bd_custom_equipment','tactical_bd_custom_uniforms','tactical_bd_custom_posts','tactical_bd_custom_ranks']
      .forEach((k) => localStorage.removeItem(`${k}_deleted`));
    setHasLocalChanges(false);
    setEquipmentList(EQUIPMENT_DATA);
    setUniformsList(UNIFORMS_DATA);
    setPostsList(POSTS_ROLES_DATA);
    setRanksList(RANKS_DATA);
    showToast('Default defense catalog restored', 'info');
  };

  const navigateToForce = (forceId: string) => {
    if (forceId === selectedForceId && activeView === 'force-detail') scrollMainToTop();
    setSelectedForceId(forceId);
    setActiveViewState('force-detail');
    window.history.pushState(null, '', `#/forces/${forceId}`);
  };

  return (
    <ShowcaseContext.Provider
      value={{
        activeView,
        setActiveView,
        routeItemId,
        openItemRoute,
        closeItemRoute,
        selectedForceId,
        setSelectedForceId,
        navigateToForce,

        selectedRank,
        setSelectedRank,
        selectedPost,
        setSelectedPost,
        selectedUniform,
        setSelectedUniform,
        selectedBadge,
        setSelectedBadge,
        selectedEquipment,
        setSelectedEquipment,
        selectedCareer,
        setSelectedCareer,
        selectedExhibit,
        setSelectedExhibit,

        isSearchOpen,
        setIsSearchOpen,

        favorites,
        toggleFavorite,
        isFavorite,
        clearFavorites,

        compareItems,
        addToCompare,
        removeFromCompare,
        clearCompare,
        isComparing,

        toasts,
        removeToast,
        showToast,

        forces: DEFENSE_FORCES,
        ranks: ranksList,
        posts: postsList,
        uniforms: uniformsList,
        badges: BADGES_DATA,
        equipment: equipmentList,
        capabilities: CAPABILITIES_DATA,
        careers: CAREER_DATA.map((c) => ({ ...c, ...CAREER_DEPTH[c.id], lastVerified: '2026-12-15' })),
        archivalExhibits: ARCHIVAL_EXHIBITS,

        addItem,
        updateItem,
        deleteItem,
        resetAllData,
        hasLocalChanges,
      }}
    >
      {children}
    </ShowcaseContext.Provider>
  );
};

export const useShowcase = () => {
  const context = useContext(ShowcaseContext);
  if (!context) {
    throw new Error('useShowcase must be used within a ShowcaseProvider');
  }
  return context;
};
