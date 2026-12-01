"use client";

import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Bookmark,
  BookOpen,
  Check,
  Clock,
  Compass,
  Edit3,
  Film,
  Flame,
  Heart,
  ImagePlus,
  Layers,
  Minus,
  Pause,
  Plus,
  Search,
  Settings2,
  Sparkles,
  Star,
  Trash2,
  Tv,
  X,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PosterArtwork } from "@/components/PosterArtwork";
import { useAuth } from "@/components/AuthContext";
import { wishApi } from "@/lib/api";
import type { CategoryTab, MediaCard, MediaStatus } from "@/lib/types";

type RailFilter = "all" | "top-rated" | "on-hold" | "plan-to-watch";
type StatusFilter = "All" | MediaStatus;
type RangePreset = "any" | "1-16" | "17-50" | "51-100" | "100+" | "custom";

const SLIDER_MIN_EP = 1;

const STATUS_FILTER_OPTIONS: StatusFilter[] = [
  "All",
  "Ongoing",
  "Completed",
  "Plan to Watch",
  "On Hold",
];

const RANGE_PRESETS: Array<{
  id: Exclude<RangePreset, "custom">;
  label: string;
  min: number | null;
  max: number | null;
}> = [
  { id: "any", label: "Any Length", min: null, max: null },
  { id: "1-16", label: "1–16 Ep/Ch", min: 1, max: 16 },
  { id: "17-50", label: "17–50 Ep/Ch", min: 17, max: 50 },
  { id: "51-100", label: "51–100 Ep/Ch", min: 51, max: 100 },
  { id: "100+", label: "100+ Ep/Ch", min: 100, max: null },
];

const CATEGORY_ICON_META: Record<
  string,
  { bg: string; fg: string; icon: React.ComponentType<{ className?: string }> }
> = {
  All: { bg: "#EAE3D5", fg: "#2B422E", icon: Layers },
  "K-Drama": { bg: "#F6E6A5", fg: "#2B422E", icon: Heart },
  "C-Drama": { bg: "#D98A8C", fg: "#FAF8F5", icon: Sparkles },
  "J-Drama": { bg: "#CFE0EC", fg: "#2B422E", icon: Compass },
  "Thai Drama": { bg: "#94B963", fg: "#FAF8F5", icon: Flame },
  American: { bg: "#2B422E", fg: "#F6F3EB", icon: Tv },
  Anime: { bg: "#D99B38", fg: "#FAF8F5", icon: Star },
  Manhwa: { bg: "#75965C", fg: "#FAF8F5", icon: BookOpen },
};

export default function WishlistPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#EAE3D5] font-serif-editorial text-lg text-[#2B422E]">
          Opening wishInk Shelf...
        </div>
      }
    >
      <WishlistWorkspace />
    </Suspense>
  );
}

function WishlistWorkspace() {
  const searchParams = useSearchParams();
  const { user, openAuthModal, authVersion } = useAuth();
  const storageKey = `wishink_workspace_v2:${user?.id || "guest"}`;

  const [tabs, setTabs] = useState<CategoryTab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string>("tab-all");
  const [cards, setCards] = useState<MediaCard[]>([]);
  const [selectedCardId, setSelectedCardId] = useState<string>("");

  const [railFilter, setRailFilter] = useState<RailFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [rangePreset, setRangePreset] = useState<RangePreset>("any");
  const [activeMinEp, setActiveMinEp] = useState<number | null>(null);
  const [activeMaxEp, setActiveMaxEp] = useState<number | null>(null);
  const [minEpDraft, setMinEpDraft] = useState("");
  const [maxEpDraft, setMaxEpDraft] = useState("");
  const [searchDraft, setSearchDraft] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [backendError, setBackendError] = useState<string | null>(null);

  // Notes auto-save state
  const [notesDraft, setNotesDraft] = useState("");
  const [notesSavedLabel, setNotesSavedLabel] = useState<"idle" | "saving" | "saved">("idle");
  const notesTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Modals
  const [addTabOpen, setAddTabOpen] = useState(false);
  const [newTabName, setNewTabName] = useState("");
  const [newTabDesc, setNewTabDesc] = useState("");

  const [managePagesOpen, setManagePagesOpen] = useState(false);

  const [addCardOpen, setAddCardOpen] = useState(false);
  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  const [cTitle, setCTitle] = useState("");
  const [cAlts, setCAlts] = useState("");
  const [cCat, setCCat] = useState("K-Drama");
  const [cStatus, setCStatus] = useState<MediaStatus>("Plan to Watch");
  const [cCurr, setCCurr] = useState(0);
  const [cTotal, setCTotal] = useState(16);
  const [cRating, setCRating] = useState(4.6);
  const [cYear, setCYear] = useState(2025);
  const [cPoster, setCPoster] = useState("");
  const [cPosterName, setCPosterName] = useState("");
  const [cPosterLoading, setCPosterLoading] = useState(false);
  const [cSynopsis, setCSynopsis] = useState("");
  const posterInputRef = useRef<HTMLInputElement | null>(null);

  const compressPosterImage = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        try {
          const maxWidth = 420;
          const scale = img.width > maxWidth ? maxWidth / img.width : 1;
          const targetWidth = Math.max(1, Math.round(img.width * scale));
          const targetHeight = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement("canvas");
          canvas.width = targetWidth;
          canvas.height = targetHeight;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            URL.revokeObjectURL(objectUrl);
            reject(new Error("Canvas context unavailable"));
            return;
          }
          ctx.fillStyle = "#FAF8F5";
          ctx.fillRect(0, 0, targetWidth, targetHeight);
          ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
          const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
          URL.revokeObjectURL(objectUrl);
          resolve(dataUrl);
        } catch (err) {
          URL.revokeObjectURL(objectUrl);
          reject(err);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("Could not read selected image"));
      };
      img.src = objectUrl;
    });

  const handlePosterFile = async (file: File | undefined) => {
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      alert("Please upload a PNG, JPG, or WebP image.");
      return;
    }
    setCPosterLoading(true);
    try {
      const compressed = await compressPosterImage(file);
      setCPoster(compressed);
      setCPosterName(file.name);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to process poster image");
    } finally {
      setCPosterLoading(false);
    }
  };

  const clearPosterFile = () => {
    setCPoster("");
    setCPosterName("");
    if (posterInputRef.current) posterInputRef.current.value = "";
  };

  const persistWorkspace = useCallback(
    async (
      nextActiveTabId: string,
      nextTabs: CategoryTab[],
      nextCards?: MediaCard[]
    ) => {
      try {
        window.localStorage.setItem(
          storageKey,
          JSON.stringify({
            activeTabId: nextActiveTabId,
            tabGroups: [],
            tabs: nextTabs,
            cards: nextCards,
          })
        );
      } catch {
        // ignore quota limits
      }
      try {
        await wishApi.saveWorkspace({
          activeTabId: nextActiveTabId,
          tabGroups: [],
          tabs: nextTabs,
          ...(nextCards ? { cards: nextCards } : {}),
        });
      } catch {
        // best-effort sync
      }
    },
    [storageKey]
  );

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    setBackendError(null);
    let localCache: {
      activeTabId?: string;
      tabs?: CategoryTab[];
      cards?: MediaCard[];
    } | null = null;

    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) localCache = JSON.parse(raw);
    } catch {
      localCache = null;
    }

    try {
      const remote = await wishApi.getWorkspace();
      const resolvedTabs =
        localCache?.tabs && localCache.tabs.length >= remote.tabs.length
          ? localCache.tabs
          : remote.tabs;

      const queryTab = searchParams.get("tab");
      const queryMatch = queryTab
        ? resolvedTabs.find((t) => t.name.toLowerCase() === queryTab.toLowerCase())
        : null;

      const resolvedActive =
        queryMatch?.id ||
        localCache?.activeTabId ||
        remote.activeTabId ||
        resolvedTabs[0]?.id ||
        "tab-all";

      setTabs(resolvedTabs);
      setActiveTabId(
        resolvedTabs.some((t) => t.id === resolvedActive)
          ? resolvedActive
          : resolvedTabs[0]?.id || "tab-all"
      );
      setCards(remote.cards);
      const queryCardId = searchParams.get("cardId");
      if (remote.cards.length > 0) {
        setSelectedCardId((prev) => {
          if (queryCardId && remote.cards.some((c) => c.id === queryCardId)) {
            return queryCardId;
          }
          return remote.cards.some((c) => c.id === prev) ? prev : remote.cards[0].id;
        });
      }

      if (localCache?.tabs && localCache.tabs.length > remote.tabs.length) {
        wishApi
          .saveWorkspace({
            activeTabId: resolvedActive,
            tabGroups: [],
            tabs: resolvedTabs,
          })
          .catch(() => {});
      }
    } catch (err) {
      setBackendError(
        err instanceof Error
          ? err.message
          : "Cannot reach Java backend at http://localhost:8080"
      );
      if (localCache?.tabs) setTabs(localCache.tabs);
      if (localCache?.activeTabId) setActiveTabId(localCache.activeTabId);
      if (localCache?.cards) {
        setCards(localCache.cards);
        const queryCardId = searchParams.get("cardId");
        if (queryCardId && localCache.cards.some((c) => c.id === queryCardId)) {
          setSelectedCardId(queryCardId);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [searchParams, storageKey]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace, authVersion]);

  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0];
  const selectedCard = cards.find((c) => c.id === selectedCardId) || cards[0] || null;

  useEffect(() => {
    if (selectedCard) {
      setNotesDraft(selectedCard.notes || "");
      setNotesSavedLabel("idle");
    }
  }, [selectedCard?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Tab & Filter operations
  const selectTab = (tabId: string) => {
    setActiveTabId(tabId);
    persistWorkspace(tabId, tabs);
  };

  const selectCategoryByName = (catName: string) => {
    const found = tabs.find((t) => t.name.toLowerCase() === catName.toLowerCase());
    if (found) selectTab(found.id);
  };

  const handleCreateTab = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTabName.trim()) return;
    const id = `tab-${newTabName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`;
    const created: CategoryTab = {
      id,
      name: newTabName.trim(),
      description: newTabDesc.trim() || "Custom category shelf",
      groupId: "",
      custom: true,
    };
    const nextTabs = [...tabs, created];
    setTabs(nextTabs);
    setActiveTabId(id);
    persistWorkspace(id, nextTabs);
    setNewTabName("");
    setNewTabDesc("");
    setAddTabOpen(false);
  };

  const handleCloseCustomTab = (tabId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const nextTabs = tabs.filter((t) => t.id !== tabId);
    const nextActive = activeTabId === tabId ? nextTabs[0]?.id || "tab-all" : activeTabId;
    setTabs(nextTabs);
    setActiveTabId(nextActive);
    persistWorkspace(nextActive, nextTabs);
  };

  const handleSelectRangePreset = (preset: (typeof RANGE_PRESETS)[number]) => {
    setRangePreset(preset.id);
    setActiveMinEp(preset.min);
    setActiveMaxEp(preset.max);
    setMinEpDraft(preset.min !== null ? String(preset.min) : "");
    setMaxEpDraft(preset.max !== null ? String(preset.max) : "");
  };

  const handleApplyCustomRange = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedMin = minEpDraft.trim() !== "" ? Math.max(0, Number(minEpDraft)) : null;
    const parsedMax = maxEpDraft.trim() !== "" ? Math.max(0, Number(maxEpDraft)) : null;
    const validMin = parsedMin !== null && Number.isFinite(parsedMin) ? parsedMin : null;
    const validMax = parsedMax !== null && Number.isFinite(parsedMax) ? parsedMax : null;
    if (validMin === null && validMax === null) {
      setRangePreset("any");
      setActiveMinEp(null);
      setActiveMaxEp(null);
      return;
    }
    const finalMin =
      validMin !== null && validMax !== null ? Math.min(validMin, validMax) : validMin;
    const finalMax =
      validMin !== null && validMax !== null ? Math.max(validMin, validMax) : validMax;
    setActiveMinEp(finalMin);
    setActiveMaxEp(finalMax);
    setMinEpDraft(finalMin !== null ? String(finalMin) : "");
    setMaxEpDraft(finalMax !== null ? String(finalMax) : "");
    setRangePreset("custom");
  };

  const clearRangeFilter = () => {
    setRangePreset("any");
    setActiveMinEp(null);
    setActiveMaxEp(null);
    setMinEpDraft("");
    setMaxEpDraft("");
  };

  const sliderMax = Math.max(
    200,
    ...cards.map((c) => c.progressTotal),
    activeMaxEp ?? 0,
    activeMinEp ?? 0
  );
  const sliderLow = Math.max(SLIDER_MIN_EP, Math.min(sliderMax, activeMinEp ?? SLIDER_MIN_EP));
  const sliderHigh =
    activeMaxEp !== null
      ? Math.max(sliderLow, Math.min(sliderMax, activeMaxEp))
      : sliderMax;
  const lowPct = ((sliderLow - SLIDER_MIN_EP) / (sliderMax - SLIDER_MIN_EP)) * 100;
  const highPct = ((sliderHigh - SLIDER_MIN_EP) / (sliderMax - SLIDER_MIN_EP)) * 100;
  const sliderRangeLabel =
    activeMinEp === null && activeMaxEp === null
      ? `${SLIDER_MIN_EP}–${sliderMax}+ Ep/Ch (Any Length)`
      : activeMinEp !== null && activeMaxEp === null
        ? `${activeMinEp}+ Ep/Ch`
        : activeMinEp === null && activeMaxEp !== null
          ? `${SLIDER_MIN_EP}–${activeMaxEp} Ep/Ch`
          : `${activeMinEp}–${activeMaxEp} Ep/Ch`;

  const handleMinThumbChange = (rawVal: number) => {
    const nextMin = Math.max(SLIDER_MIN_EP, Math.min(rawVal, sliderHigh));
    if (nextMin <= SLIDER_MIN_EP && activeMaxEp === null) {
      setRangePreset("any");
      setActiveMinEp(null);
      setMinEpDraft("");
      return;
    }
    setActiveMinEp(nextMin);
    setMinEpDraft(String(nextMin));
    const matched = RANGE_PRESETS.find(
      (p) => p.id !== "any" && p.min === nextMin && p.max === activeMaxEp
    );
    setRangePreset(matched ? matched.id : "custom");
  };

  const handleMaxThumbChange = (rawVal: number) => {
    const nextMax = Math.max(sliderLow, Math.min(sliderMax, rawVal));
    if (nextMax >= sliderMax) {
      if (activeMinEp === null || activeMinEp <= SLIDER_MIN_EP) {
        clearRangeFilter();
      } else {
        setActiveMaxEp(null);
        setMaxEpDraft("");
        setRangePreset(activeMinEp === 100 ? "100+" : "custom");
      }
      return;
    }
    setActiveMaxEp(nextMax);
    setMaxEpDraft(String(nextMax));
    const effMin = activeMinEp ?? SLIDER_MIN_EP;
    if (activeMinEp === null) {
      setActiveMinEp(effMin);
      setMinEpDraft(String(effMin));
    }
    const matched = RANGE_PRESETS.find(
      (p) => p.id !== "any" && p.min === effMin && p.max === nextMax
    );
    setRangePreset(matched ? matched.id : "custom");
  };

  // Card operations
  const openAddCardModal = () => {
    setEditingCardId(null);
    setCTitle("");
    setCAlts("");
    setCCat(activeCatName === "All" ? "K-Drama" : activeCatName);
    setCStatus("Plan to Watch");
    setCCurr(0);
    setCTotal(16);
    setCRating(4.6);
    setCYear(2025);
    clearPosterFile();
    setCSynopsis("");
    setAddCardOpen(true);
  };

  const openEditCardModal = (card: MediaCard) => {
    setEditingCardId(card.id);
    setCTitle(card.title);
    setCAlts(card.alternateTitles.join(", "));
    setCCat(card.category);
    setCStatus(card.status);
    setCCurr(card.status === "Completed" ? card.progressTotal : card.progressCurrent);
    setCTotal(card.progressTotal);
    setCRating(card.rating);
    setCYear(card.year);
    setCPoster(card.posterUrl || "");
    setCPosterName(card.posterUrl ? "Current poster image" : "");
    setCPosterLoading(false);
    if (posterInputRef.current) posterInputRef.current.value = "";
    setCSynopsis(card.synopsis || "");
    setAddCardOpen(true);
  };

  const handleSaveCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cTitle.trim()) return;
    const cat = cCat === "All" ? "K-Drama" : cCat;
    const totalVal = Math.max(1, cTotal);
    const currVal = cStatus === "Completed" ? totalVal : Math.max(0, Math.min(totalVal, cCurr));
    const unitLabel =
      cat.toLowerCase().includes("manhwa") || cat.toLowerCase().includes("webtoon")
        ? "Ch"
        : "Ep";
    const altsList = cAlts
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingCardId) {
      await patchCard(editingCardId, {
        title: cTitle.trim(),
        alternateTitles: altsList,
        category: cat,
        status: cStatus,
        progressCurrent: currVal,
        progressTotal: totalVal,
        unitLabel,
        rating: cRating,
        year: cYear,
        posterUrl: cPoster.trim(),
        synopsis: cSynopsis.trim() || "Added to wishInk media shelf.",
      });
      setAddCardOpen(false);
      setEditingCardId(null);
      setCTitle("");
      setCAlts("");
      clearPosterFile();
      setCSynopsis("");
      return;
    }

    try {
      const created = await wishApi.createCard({
        title: cTitle.trim(),
        alternateTitles: altsList,
        category: cat,
        status: cStatus,
        progressCurrent: currVal,
        progressTotal: totalVal,
        unitLabel,
        rating: cRating,
        year: cYear,
        posterUrl: cPoster.trim(),
        synopsis: cSynopsis.trim() || "Added to wishInk media shelf.",
        notes: "",
        favorite: false,
        upNext: cStatus === "Plan to Watch" || cStatus === "Ongoing",
      });
      const nextCards = [...cards, created];
      setCards(nextCards);
      setSelectedCardId(created.id);
      persistWorkspace(activeTabId, tabs, nextCards);
      setAddCardOpen(false);
      setEditingCardId(null);
      setCTitle("");
      setCAlts("");
      clearPosterFile();
      setCSynopsis("");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to add card");
    }
  };

  const patchCard = async (id: string, patch: Partial<MediaCard>) => {
    const optimistic = cards.map((c) => (c.id === id ? { ...c, ...patch } : c));
    setCards(optimistic);
    try {
      const updated = await wishApi.updateCard(id, patch);
      const synced = cards.map((c) => (c.id === id ? updated : c));
      setCards(synced);
      persistWorkspace(activeTabId, tabs, synced);
    } catch {
      persistWorkspace(activeTabId, tabs, optimistic);
    }
  };

  const handleDeleteCard = async (id: string) => {
    const remaining = cards.filter((c) => c.id !== id);
    setCards(remaining);
    if (selectedCardId === id) {
      setSelectedCardId(remaining[0]?.id || "");
    }
    try {
      await wishApi.deleteCard(id);
    } finally {
      persistWorkspace(activeTabId, tabs, remaining);
    }
  };

  const handleNotesChange = (nextText: string) => {
    setNotesDraft(nextText);
    if (!selectedCard) return;
    setNotesSavedLabel("saving");
    if (notesTimerRef.current) clearTimeout(notesTimerRef.current);
    const targetId = selectedCard.id;
    notesTimerRef.current = setTimeout(async () => {
      await patchCard(targetId, { notes: nextText });
      setNotesSavedLabel("saved");
    }, 450);
  };

  // Filtered shelf view
  const activeCatName = activeTab?.name || "All";
  const visibleCards = cards
    .filter((c) => {
      if (activeCatName !== "All" && c.category.toLowerCase() !== activeCatName.toLowerCase()) {
        return false;
      }
      if (statusFilter !== "All" && c.status !== statusFilter) {
        return false;
      }
      if (activeMinEp !== null && c.progressTotal < activeMinEp) {
        return false;
      }
      if (activeMaxEp !== null && c.progressTotal > activeMaxEp) {
        return false;
      }
      if (railFilter === "on-hold" && c.status !== "On Hold") return false;
      if (railFilter === "plan-to-watch" && c.status !== "Plan to Watch") return false;
      if (railFilter === "top-rated" && c.rating < 4.8) return false;
      if (appliedSearch.trim()) {
        const q = appliedSearch.trim().toLowerCase();
        const hit =
          c.title.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q) ||
          c.synopsis.toLowerCase().includes(q) ||
          c.alternateTitles.some((a) => a.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    })
    .sort((a, b) => (railFilter === "top-rated" ? b.rating - a.rating : 0));

  // Bento quick-pick groups
  const topOngoingDramas = cards
    .filter((c) => c.status === "Ongoing" || c.category.includes("Drama"))
    .slice(0, 2);
  const topAnimeManhwa = cards
    .filter((c) => c.category === "Anime" || c.category === "Manhwa")
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 2);
  const upNextList = cards.filter((c) => c.upNext || c.status === "Plan to Watch").slice(0, 2);

  const statusPillStyle = (status: MediaStatus) => {
    switch (status) {
      case "Ongoing":
        return "bg-[#94B963]/25 text-[#2B422E] border-[#75965C]";
      case "Completed":
        return "bg-[#2B422E] text-[#F6F3EB] border-[#2B422E]";
      case "On Hold":
        return "bg-[#D98A8C]/30 text-[#6D2E30] border-[#D98A8C]";
      default:
        return "bg-[#D98A8C]/20 text-[#2B422E] border-[#D98A8C]";
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#EAE3D5] text-[#2B422E]">
      <Navbar activeSection="wishlist" />

      {/* CHROME-STYLE BROWSER TAB BAR */}
      <div className="bg-[#263A26] px-6 pt-2.5 pb-0">
        <div className="mx-auto flex max-w-[1440px] items-end gap-3 overflow-x-auto px-3 pt-0.5 pb-0 no-scrollbar">
          {tabs.map((tab) => (
            <ChromeTab
              key={tab.id}
              tab={tab}
              active={tab.id === activeTabId}
              onSelect={() => selectTab(tab.id)}
              onClose={tab.custom ? (e) => handleCloseCustomTab(tab.id, e) : undefined}
            />
          ))}
        </div>
      </div>

      {/* THREE-ZONE SHELF LAYOUT */}
      <div className="mx-auto w-full max-w-[1440px] flex-1 px-6 py-6">
        {backendError && (
          <div className="mb-4 rounded-2xl border border-[#D99B38] bg-[#F6E6A5] px-4 py-2.5 text-xs font-medium text-[#2B422E]">
            {backendError} — changes are cached in your browser and will sync once the Java server
            starts.
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* ZONE 1: LEFT SLIM ICON RAIL */}
          <aside className="min-w-0 flex flex-row items-center justify-between gap-2 rounded-3xl border border-[#2B422E]/10 bg-[#FAF8F5] p-3 shadow-sm lg:col-span-1 lg:flex-col lg:justify-start lg:py-5">
            {/* User Avatar */}
            <button
              type="button"
              onClick={() => !user && openAuthModal("signin")}
              title={user ? `${user.name} (${user.email})` : "Sign In to sync account"}
              style={{ backgroundColor: user?.avatarColor || "#75965C" }}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#EAE3D5] text-sm font-bold text-white shadow-sm"
            >
              {user ? user.name.slice(0, 1).toUpperCase() : "G"}
            </button>

            <div className="hidden h-px w-8 bg-[#2B422E]/10 lg:my-2 lg:block" />

            {/* Circular Filter Icons */}
            <div className="flex flex-row items-center gap-2 lg:flex-col lg:gap-3">
              {(
                [
                  { id: "all", label: "All Shelf", icon: Layers },
                  { id: "top-rated", label: "Top Rated", icon: Star },
                  { id: "on-hold", label: "On Hold", icon: Pause },
                  { id: "plan-to-watch", label: "Plan to Watch", icon: Clock },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = railFilter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setRailFilter(item.id);
                      if (item.id === "plan-to-watch" || item.id === "on-hold") {
                        setStatusFilter("All");
                      }
                    }}
                    title={item.label}
                    aria-label={item.label}
                    className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
                      active
                        ? "bg-[#2B422E] text-[#F6F3EB] shadow-sm"
                        : "bg-[#EAE3D5]/75 text-[#2B422E]/75 hover:bg-[#94B963]/35 hover:text-[#2B422E]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setManagePagesOpen(true)}
                title="Filter"
                aria-label="Filter"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EAE3D5]/75 text-[#2B422E]/75 transition hover:bg-[#D99B38]/30 hover:text-[#2B422E]"
              >
                <Settings2 className="h-4 w-4" />
              </button>
            </div>
          </aside>

          {/* ZONE 2: CENTER SHELF AREA */}
          <section className="min-w-0 flex flex-col gap-5 rounded-3xl border border-[#2B422E]/10 bg-[#FAF8F5] p-6 shadow-sm sm:p-8 lg:col-span-7">
            {/* Top Search Bar + Search Pill + Add Card */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setAppliedSearch(searchDraft);
              }}
              className="flex flex-wrap items-center gap-2.5"
            >
              <div className="relative flex-1 min-w-[210px]">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#2B422E]/45" />
                <input
                  value={searchDraft}
                  onChange={(e) => {
                    setSearchDraft(e.target.value);
                    setAppliedSearch(e.target.value);
                  }}
                  placeholder="Search titles, alternate names, genres..."
                  className="w-full rounded-full border border-[#2B422E]/15 bg-[#F6F3EB] py-2 pr-8 pl-10 text-xs text-[#2B422E] placeholder:text-[#2B422E]/50 focus:border-[#75965C] focus:bg-white focus:outline-none"
                />
                {searchDraft && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchDraft("");
                      setAppliedSearch("");
                    }}
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-[#2B422E]/50 hover:text-[#2B422E]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <button
                type="submit"
                className="rounded-full bg-[#75965C] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#2B422E]"
              >
                Search
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!user) {
                    openAuthModal("signin");
                    return;
                  }
                  openAddCardModal();
                }}
                className="inline-flex items-center gap-1 rounded-full bg-[#2B422E] px-4 py-2 text-xs font-semibold text-[#F6F3EB] transition hover:bg-[#75965C]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Card
              </button>
            </form>

            {/* Category Icon Tile Row */}
            <div className="flex flex-wrap items-center gap-2.5 border-b border-[#2B422E]/10 pb-4">
              {tabs.map((tab) => {
                const meta = CATEGORY_ICON_META[tab.name] || {
                  bg: "#EAE3D5",
                  fg: "#2B422E",
                  icon: Film,
                };
                const Icon = meta.icon;
                const active = tab.id === activeTabId;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => selectTab(tab.id)}
                    className={`flex shrink-0 flex-col items-center gap-1.5 rounded-2xl px-3 py-2 transition-colors duration-150 ${
                      active
                        ? "bg-[#EAE3D5] ring-2 ring-inset ring-[#75965C]"
                        : "hover:bg-[#F6F3EB]"
                    }`}
                  >
                    <div
                      style={{ backgroundColor: meta.bg, color: meta.fg }}
                      className="flex h-10 w-10 items-center justify-center rounded-xl shadow-xs"
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="text-[11px] font-semibold text-[#2B422E]">{tab.name}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  if (!user) {
                    openAuthModal("signin");
                    return;
                  }
                  setAddTabOpen(true);
                }}
                className="flex shrink-0 flex-col items-center gap-1.5 rounded-2xl px-3 py-2 transition-colors duration-150 hover:bg-[#F6F3EB]"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-dashed border-[#75965C] bg-white text-[#75965C]">
                  <Plus className="h-4 w-4" />
                </div>
                <span className="text-[11px] font-semibold text-[#75965C]">+ Add Page</span>
              </button>
            </div>

            {/* Media Poster Card Grid */}
            {loading ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-72 animate-pulse rounded-2xl bg-[#EAE3D5]" />
                ))}
              </div>
            ) : visibleCards.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#2B422E]/25 bg-[#F6F3EB] p-10 text-center">
                <p className="font-serif-editorial text-lg font-bold text-[#2B422E]">
                  No matching titles found
                </p>
                <p className="mt-1 text-xs text-[#2B422E]/65">
                  Try clearing your search or click &ldquo;+ Add Card&rdquo; to add a title here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {visibleCards.map((card) => {
                  const selected = selectedCard?.id === card.id;
                  const pct =
                    card.progressTotal > 0
                      ? Math.min(100, Math.round((card.progressCurrent / card.progressTotal) * 100))
                      : 0;
                  return (
                    <article
                      key={card.id}
                      onClick={() => setSelectedCardId(card.id)}
                      className={`group flex cursor-pointer flex-col overflow-hidden rounded-2xl border bg-white transition hover:-translate-y-0.5 ${
                        selected
                          ? "border-[#75965C] ring-2 ring-[#75965C]/40 shadow-md"
                          : "border-[#2B422E]/10 shadow-xs hover:shadow-md"
                      }`}
                    >
                      {/* Poster Cover with Gold Bookmark Ribbon Peeking Out Bottom Edge */}
                      <div className="relative h-48 w-full">
                        <PosterArtwork
                          posterUrl={card.posterUrl}
                          title={card.title}
                          category={card.category}
                          year={card.year}
                          alternateTitle={card.alternateTitles[0]}
                          className="h-full w-full"
                        />
                        <span
                          className={`absolute top-2.5 left-2.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${statusPillStyle(
                            card.status
                          )}`}
                        >
                          {card.status}
                        </span>
                        <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-[#FAF8F5]/95 px-2 py-0.5 text-[11px] font-bold text-[#2B422E] shadow-xs">
                          <Star className="h-3 w-3 fill-[#D99B38] text-[#D99B38]" />
                          {card.rating.toFixed(1)}
                        </span>
                        {/* Peeking Gold Bookmark Ribbon */}
                        <div
                          className="pointer-events-none absolute right-4 -bottom-2.5 z-10 h-6 w-4 rounded-b-sm bg-[#D99B38] shadow-sm"
                          style={{
                            clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 75%, 0 100%)",
                          }}
                        />
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-3.5 pt-4">
                        <div>
                          <p className="text-[10px] font-bold tracking-wider text-[#75965C] uppercase">
                            {card.category} · {card.year}
                          </p>
                          <h3 className="font-serif-editorial mt-0.5 line-clamp-1 text-base font-bold text-[#2B422E]">
                            {card.title}
                          </h3>
                          {card.alternateTitles.length > 0 && (
                            <p className="truncate text-[11px] text-[#2B422E]/60">
                              {card.alternateTitles[0]}
                            </p>
                          )}
                        </div>

                        <div className="mt-3">
                          <div className="flex items-center justify-between text-[11px] font-semibold text-[#2B422E]/80">
                            <span>
                              {card.unitLabel} {card.progressCurrent} / {card.progressTotal}
                            </span>
                            <span>{pct}%</span>
                          </div>
                          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#EAE3D5]">
                            <div
                              className="h-full rounded-full bg-[#75965C]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* FEATURED / TOP PICKS BENTO CARD */}
            <div className="mt-2 grid grid-cols-1 gap-4 rounded-3xl border border-[#2B422E]/10 bg-[#F6F3EB] p-4 md:grid-cols-12">
              {/* Left: Stacked Media Visual */}
              <div className="relative flex min-h-[150px] items-center justify-center rounded-2xl bg-[#94B963]/30 p-4 md:col-span-4">
                {cards.length > 0 ? (
                  <div className="relative h-28 w-24">
                    <div className="absolute inset-0 -translate-x-3 rotate-[-6deg] overflow-hidden rounded-xl border-2 border-white bg-[#2B422E] shadow-md">
                      <PosterArtwork
                        posterUrl={(cards[1] || cards[0]).posterUrl}
                        title={(cards[1] || cards[0]).title}
                        category={(cards[1] || cards[0]).category}
                        year={(cards[1] || cards[0]).year}
                        className="h-full w-full"
                      />
                    </div>
                    <div className="absolute inset-0 translate-x-3 rotate-[5deg] overflow-hidden rounded-xl border-2 border-white bg-[#FAF8F5] shadow-lg">
                      <PosterArtwork
                        posterUrl={cards[0].posterUrl}
                        title={cards[0].title}
                        category={cards[0].category}
                        year={cards[0].year}
                        className="h-full w-full"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="relative flex h-28 w-24 items-center justify-center">
                    <div className="absolute inset-0 -translate-x-3 rotate-[-6deg] rounded-xl border-2 border-white/80 bg-[#2B422E]/85 shadow-md" />
                    <div className="relative flex h-full w-full translate-x-3 rotate-[5deg] flex-col items-center justify-center rounded-xl border-2 border-white bg-[#FAF8F5] p-2 text-center shadow-lg">
                      <Bookmark className="h-5 w-5 text-[#D99B38]" />
                      <span className="mt-1.5 font-serif-editorial text-[10px] font-semibold text-[#2B422E]/70">
                        Empty Shelf
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Right: 3 Quick-Pick Summary Cards */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 md:col-span-8">
                <BentoSummaryCard
                  title="Top Ongoing Dramas"
                  badge="Ongoing"
                  items={topOngoingDramas}
                  onSelectCard={(id) => setSelectedCardId(id)}
                />
                <BentoSummaryCard
                  title="Highest Rated Anime & Manhwa"
                  badge="Top Rated"
                  items={topAnimeManhwa}
                  onSelectCard={(id) => setSelectedCardId(id)}
                />
                <BentoSummaryCard
                  title="Up Next on Your List"
                  badge="Up Next"
                  items={upNextList}
                  onSelectCard={(id) => setSelectedCardId(id)}
                />
              </div>
            </div>
          </section>

          {/* ZONE 3: RIGHT COMPANION DETAILS PANEL */}
          <aside className="min-w-0 flex flex-col rounded-3xl border border-[#2B422E]/10 bg-[#FAF8F5] p-5 shadow-sm lg:col-span-4">
            {!selectedCard ? (
              <div className="my-auto text-center text-sm text-[#2B422E]/60">
                Select any media card on the shelf to inspect details and jot quick notes.
              </div>
            ) : (
              <div className="flex flex-1 flex-col gap-4">
                <div className="flex gap-4">
                  <PosterArtwork
                    posterUrl={selectedCard.posterUrl}
                    title={selectedCard.title}
                    category={selectedCard.category}
                    year={selectedCard.year}
                    alternateTitle={selectedCard.alternateTitles[0]}
                    className="h-44 w-30 shrink-0 rounded-2xl border border-[#2B422E]/15 shadow-sm"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="inline-block rounded-full bg-[#EAE3D5] px-2.5 py-0.5 text-[10px] font-bold text-[#75965C] uppercase">
                          {selectedCard.category} · {selectedCard.year}
                        </span>
                        <button
                          type="button"
                          onClick={() => openEditCardModal(selectedCard)}
                          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#2B422E]/15 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#2B422E] transition hover:bg-[#EAE3D5]"
                          title="Edit media card"
                        >
                          <Edit3 className="h-3 w-3" />
                          <span>Edit</span>
                        </button>
                      </div>
                      <h2 className="font-serif-editorial mt-1.5 text-xl leading-tight font-bold text-[#2B422E]">
                        {selectedCard.title}
                      </h2>
                      {selectedCard.alternateTitles.length > 0 && (
                        <p className="mt-1 text-xs text-[#2B422E]/65">
                          {selectedCard.alternateTitles.join(" · ")}
                        </p>
                      )}
                    </div>

                    <div className="mt-2 flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => patchCard(selectedCard.id, { rating: s })}
                          className="p-0.5 hover:scale-110 transition"
                        >
                          <Star
                            className={`h-4 w-4 ${
                              s <= Math.round(selectedCard.rating)
                                ? "fill-[#D99B38] text-[#D99B38]"
                                : "text-[#EAE3D5]"
                            }`}
                          />
                        </button>
                      ))}
                      <span className="ml-1 text-xs font-bold text-[#2B422E]">
                        {selectedCard.rating.toFixed(1)}
                      </span>
                    </div>
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-[#2B422E]/80">
                  {selectedCard.synopsis}
                </p>

                {/* Status Selector */}
                <div>
                  <label className="text-[11px] font-bold tracking-wider text-[#2B422E]/70 uppercase">
                    Status
                  </label>
                  <div className="mt-1.5 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                    {(["Ongoing", "Completed", "Plan to Watch", "On Hold"] as MediaStatus[]).map(
                      (st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() =>
                            patchCard(
                              selectedCard.id,
                              st === "Completed"
                                ? { status: st, progressCurrent: selectedCard.progressTotal }
                                : { status: st }
                            )
                          }
                          className={`rounded-xl border py-1.5 text-[11px] font-semibold transition ${
                            selectedCard.status === st
                              ? "border-[#2B422E] bg-[#2B422E] text-[#F6F3EB]"
                              : "border-[#2B422E]/15 bg-white text-[#2B422E] hover:bg-[#EAE3D5]"
                          }`}
                        >
                          {st}
                        </button>
                      )
                    )}
                  </div>
                </div>

                {/* Episode / Chapter Progress Stepper */}
                <div className="space-y-2.5 rounded-2xl border border-[#2B422E]/10 bg-[#F6F3EB] px-4 py-2.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-bold tracking-wider text-[#2B422E]/65 uppercase">
                        Progress
                      </p>
                      <p className="text-sm font-bold text-[#2B422E]">
                        {selectedCard.unitLabel} {selectedCard.progressCurrent} /{" "}
                        {selectedCard.progressTotal}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          patchCard(selectedCard.id, {
                            progressCurrent: Math.max(0, selectedCard.progressCurrent - 1),
                          })
                        }
                        className="rounded-full border border-[#2B422E]/20 bg-white p-1.5 hover:bg-[#EAE3D5]"
                        aria-label="Decrease current episode or chapter"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          patchCard(selectedCard.id, {
                            progressCurrent: Math.min(
                              selectedCard.progressTotal,
                              selectedCard.progressCurrent + 1
                            ),
                          })
                        }
                        className="rounded-full border border-[#2B422E]/20 bg-white p-1.5 hover:bg-[#EAE3D5]"
                        aria-label="Increase current episode or chapter"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {selectedCard.status === "Ongoing" && (
                    <div className="flex items-center justify-between border-t border-[#2B422E]/10 pt-2">
                      <label className="text-[11px] font-semibold text-[#2B422E]/75">
                        Total {selectedCard.unitLabel}
                      </label>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const nextTotal = Math.max(1, selectedCard.progressTotal - 1);
                            patchCard(selectedCard.id, {
                              progressTotal: nextTotal,
                              progressCurrent: Math.min(selectedCard.progressCurrent, nextTotal),
                            });
                          }}
                          className="rounded-full border border-[#2B422E]/20 bg-white p-1 hover:bg-[#EAE3D5]"
                          aria-label="Decrease total episode or chapter"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <input
                          type="number"
                          min={1}
                          value={selectedCard.progressTotal}
                          onChange={(e) => {
                            const parsed = Number(e.target.value);
                            if (!Number.isFinite(parsed) || parsed < 1) return;
                            const nextTotal = Math.floor(parsed);
                            patchCard(selectedCard.id, {
                              progressTotal: nextTotal,
                              progressCurrent: Math.min(selectedCard.progressCurrent, nextTotal),
                            });
                          }}
                          className="w-16 rounded-lg border border-[#2B422E]/20 bg-white px-2 py-1 text-center text-xs font-bold text-[#2B422E] focus:border-[#75965C] focus:outline-none"
                          aria-label="Total episodes or chapters"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            patchCard(selectedCard.id, {
                              progressTotal: selectedCard.progressTotal + 1,
                            })
                          }
                          className="rounded-full border border-[#2B422E]/20 bg-white p-1 hover:bg-[#EAE3D5]"
                          aria-label="Increase total episode or chapter"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Quick Toggles: Favorite & Up Next */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      patchCard(selectedCard.id, { favorite: !selectedCard.favorite })
                    }
                    className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border py-1.5 text-xs font-semibold transition ${
                      selectedCard.favorite
                        ? "border-[#D98A8C] bg-[#D98A8C]/25 text-[#2B422E]"
                        : "border-[#2B422E]/15 bg-white text-[#2B422E]/75"
                    }`}
                  >
                    <Heart
                      className={`h-3.5 w-3.5 ${
                        selectedCard.favorite ? "fill-[#D98A8C] text-[#D98A8C]" : ""
                      }`}
                    />
                    {selectedCard.favorite ? "Favorited" : "Favorite"}
                  </button>

                  <button
                    type="button"
                    onClick={() => patchCard(selectedCard.id, { upNext: !selectedCard.upNext })}
                    className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border py-1.5 text-xs font-semibold transition ${
                      selectedCard.upNext
                        ? "border-[#75965C] bg-[#94B963]/25 text-[#2B422E]"
                        : "border-[#2B422E]/15 bg-white text-[#2B422E]/75"
                    }`}
                  >
                    <Bookmark
                      className={`h-3.5 w-3.5 ${
                        selectedCard.upNext ? "fill-[#D99B38] text-[#D99B38]" : ""
                      }`}
                    />
                    {selectedCard.upNext ? "In Up Next" : "Up Next"}
                  </button>
                </div>

                {/* Simple Auto-Saved Quick Notes Box */}
                <div className="flex flex-1 flex-col">
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-[11px] font-bold tracking-wider text-[#2B422E]/70 uppercase">
                      Quick Notes
                    </label>
                    <span className="text-[11px] font-medium text-[#75965C]">
                      {notesSavedLabel === "saving" ? (
                        "Saving..."
                      ) : notesSavedLabel === "saved" ? (
                        <span className="inline-flex items-center gap-1">
                          <Check className="h-3 w-3" /> Auto-saved
                        </span>
                      ) : (
                        "Auto-saves as you type"
                      )}
                    </span>
                  </div>
                  <textarea
                    rows={5}
                    value={notesDraft}
                    onChange={(e) => handleNotesChange(e.target.value)}
                    placeholder="Jot down favorite episodes, soundtrack tracks, or rewatch reminders..."
                    className="flex-1 resize-none rounded-2xl border border-[#2B422E]/15 bg-white p-3.5 text-xs leading-relaxed text-[#2B422E] placeholder:text-[#2B422E]/40 focus:border-[#75965C] focus:outline-none"
                  />
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => handleDeleteCard(selectedCard.id)}
                    className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-[#2B422E]/55 hover:bg-[#D98A8C]/20 hover:text-[#7A2E31]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove from Shelf
                  </button>
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>

      <Footer />

      {/* + Add Tab Modal */}
      {addTabOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B422E]/45 p-4">
          <form
            onSubmit={handleCreateTab}
            className="w-full max-w-md rounded-3xl border border-[#2B422E]/20 bg-[#FAF8F5] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif-editorial text-xl font-bold">Add Custom Page Tab</h3>
              <button type="button" onClick={() => setAddTabOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <div>
                <label className="text-xs font-semibold uppercase">Page Name</label>
                <input
                  required
                  value={newTabName}
                  onChange={(e) => setNewTabName(e.target.value)}
                  placeholder="e.g., Donghua, Webtoons, Movies"
                  className="mt-1 w-full rounded-xl border border-[#2B422E]/20 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase">Description</label>
                <input
                  value={newTabDesc}
                  onChange={(e) => setNewTabDesc(e.target.value)}
                  placeholder="What belongs on this shelf?"
                  className="mt-1 w-full rounded-xl border border-[#2B422E]/20 bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAddTabOpen(false)}
                className="rounded-full border border-[#2B422E]/20 px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#75965C] px-5 py-2 text-xs font-semibold text-white"
              >
                Open Tab
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filter Modal */}
      {managePagesOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B422E]/45 p-4">
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-3xl border border-[#2B422E]/20 bg-[#FAF8F5] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-editorial text-xl font-bold">Filter</h3>
              <button type="button" onClick={() => setManagePagesOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 flex flex-col gap-4">
              {/* Status Pills */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 w-16 shrink-0 text-[11px] font-bold tracking-wider text-[#1F2B21]/60 uppercase">
                  Status
                </span>
                {STATUS_FILTER_OPTIONS.map((st) => {
                  const active =
                    (statusFilter === st &&
                      railFilter !== "plan-to-watch" &&
                      railFilter !== "on-hold") ||
                    (railFilter === "plan-to-watch" && st === "Plan to Watch") ||
                    (railFilter === "on-hold" && st === "On Hold");
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        setStatusFilter(st);
                        if (railFilter === "plan-to-watch" || railFilter === "on-hold") {
                          setRailFilter("all");
                        }
                      }}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 ${
                        active
                          ? "bg-[#2B422E] text-[#F6F3EB] shadow-xs"
                          : "bg-[#EAE3D5] text-[#1F2B21] hover:bg-[#DFD7C4]"
                      }`}
                    >
                      {st}
                    </button>
                  );
                })}
              </div>

              {/* Amazon-Style Episode / Chapter Range Filter & Dual-Thumb Slider */}
              <div className="flex flex-col gap-3 border-t border-[#2B422E]/10 pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="mr-1 w-16 shrink-0 text-[11px] font-bold tracking-wider text-[#1F2B21]/60 uppercase">
                    Length
                  </span>
                  {RANGE_PRESETS.map((preset) => {
                    const active = rangePreset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectRangePreset(preset)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 ${
                          active
                            ? "bg-[#2B422E] text-[#F6F3EB] shadow-xs"
                            : "bg-[#EAE3D5] text-[#1F2B21] hover:bg-[#DFD7C4]"
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                <form
                  onSubmit={handleApplyCustomRange}
                  className="flex flex-wrap items-center gap-2 sm:pl-[72px]"
                >
                  <input
                    type="number"
                    min={0}
                    value={minEpDraft}
                    onChange={(e) => setMinEpDraft(e.target.value)}
                    placeholder="Min"
                    aria-label="Minimum episodes or chapters"
                    className="w-24 rounded-full border border-[#2B422E]/15 bg-[#F6F3EB] px-3 py-1.5 text-xs text-[#1F2B21] placeholder:text-[#1F2B21]/45 focus:border-[#75965C] focus:bg-white focus:outline-none"
                  />
                  <span className="text-xs font-medium text-[#1F2B21]/60">–</span>
                  <input
                    type="number"
                    min={0}
                    value={maxEpDraft}
                    onChange={(e) => setMaxEpDraft(e.target.value)}
                    placeholder="Max"
                    aria-label="Maximum episodes or chapters"
                    className="w-24 rounded-full border border-[#2B422E]/15 bg-[#F6F3EB] px-3 py-1.5 text-xs text-[#1F2B21] placeholder:text-[#1F2B21]/45 focus:border-[#75965C] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-[#75965C] px-4 py-1.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#2B422E]"
                  >
                    Go
                  </button>
                  {(activeMinEp !== null || activeMaxEp !== null) && (
                    <button
                      type="button"
                      onClick={clearRangeFilter}
                      className="px-1.5 text-xs font-semibold text-[#75965C] underline-offset-2 hover:text-[#2B422E] hover:underline"
                    >
                      Clear
                    </button>
                  )}
                </form>

                {/* Dual-Thumb Episode/Chapter Range Slider */}
                <div className="flex flex-col gap-1.5 rounded-2xl border border-[#263A26]/10 bg-[#F7F5EE] px-4 py-3 sm:ml-[72px]">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-[#263A26]">
                    <span>Selected Range</span>
                    <span className="rounded-full bg-[#E7E2D6] px-2.5 py-0.5 text-[11px] font-bold text-[#263A26]">
                      {sliderRangeLabel}
                    </span>
                  </div>
                  <div className="relative flex h-6 items-center">
                    <div className="h-1.5 w-full rounded-full bg-[#E7E2D6]" />
                    <div
                      className="absolute h-1.5 rounded-full bg-[#748E54]"
                      style={{
                        left: `${lowPct}%`,
                        width: `${Math.max(0, highPct - lowPct)}%`,
                      }}
                    />
                    <input
                      type="range"
                      min={SLIDER_MIN_EP}
                      max={sliderMax}
                      value={sliderLow}
                      onChange={(e) => handleMinThumbChange(Number(e.target.value))}
                      aria-label="Minimum episodes slider"
                      style={{ zIndex: sliderLow >= sliderMax - 10 ? 30 : 20 }}
                      className="dual-range-input"
                    />
                    <input
                      type="range"
                      min={SLIDER_MIN_EP}
                      max={sliderMax}
                      value={sliderHigh}
                      onChange={(e) => handleMaxThumbChange(Number(e.target.value))}
                      aria-label="Maximum episodes slider"
                      style={{ zIndex: 25 }}
                      className="dual-range-input"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2 border-t border-[#2B422E]/10 pt-4">
              {(statusFilter !== "All" ||
                railFilter === "plan-to-watch" ||
                railFilter === "on-hold" ||
                activeMinEp !== null ||
                activeMaxEp !== null) && (
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter("All");
                    if (railFilter === "plan-to-watch" || railFilter === "on-hold") {
                      setRailFilter("all");
                    }
                    clearRangeFilter();
                  }}
                  className="rounded-full border border-[#2B422E]/20 px-4 py-2 text-xs font-semibold text-[#2B422E] hover:bg-[#EAE3D5]"
                >
                  Reset All
                </button>
              )}
              <button
                type="button"
                onClick={() => setManagePagesOpen(false)}
                className="rounded-full bg-[#2B422E] px-5 py-2 text-xs font-semibold text-white"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* + Add / Edit Card Modal */}
      {addCardOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B422E]/45 p-4">
          <form
            onSubmit={handleSaveCard}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#2B422E]/20 bg-[#FAF8F5] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif-editorial text-xl font-bold">
                {editingCardId ? "Edit Media Card" : "Add Media to Shelf"}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setAddCardOpen(false);
                  setEditingCardId(null);
                }}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold uppercase">Title *</label>
                <input
                  required
                  value={cTitle}
                  onChange={(e) => setCTitle(e.target.value)}
                  placeholder="e.g., Moving"
                  className="mt-1 w-full rounded-xl border border-[#2B422E]/20 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold uppercase">
                  Alternate Titles (comma-separated)
                </label>
                <input
                  value={cAlts}
                  onChange={(e) => setCAlts(e.target.value)}
                  placeholder="e.g., 무빙, Mubing"
                  className="mt-1 w-full rounded-xl border border-[#2B422E]/20 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase">Category Page</label>
                <select
                  value={cCat}
                  onChange={(e) => setCCat(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#2B422E]/20 bg-white px-3 py-2 text-sm"
                >
                  {tabs
                    .filter((t) => t.name !== "All")
                    .map((t) => (
                      <option key={t.id} value={t.name}>
                        {t.name}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold uppercase">Status</label>
                <select
                  value={cStatus}
                  onChange={(e) => {
                    const nextStatus = e.target.value as MediaStatus;
                    setCStatus(nextStatus);
                    if (nextStatus === "Completed") {
                      setCCurr(cTotal);
                    }
                  }}
                  className="mt-1 w-full rounded-xl border border-[#2B422E]/20 bg-white px-3 py-2 text-sm"
                >
                  <option value="Plan to Watch">Plan to Watch</option>
                  <option value="Ongoing">Ongoing</option>
                  <option value="Completed">Completed</option>
                  <option value="On Hold">On Hold</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold uppercase">Current Ep/Ch</label>
                <input
                  type="number"
                  min={0}
                  value={cCurr}
                  onChange={(e) => setCCurr(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-[#2B422E]/20 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase">Total Ep/Ch</label>
                <input
                  type="number"
                  min={1}
                  value={cTotal}
                  onChange={(e) => {
                    const nextTotal = Math.max(1, Number(e.target.value) || 1);
                    setCTotal(nextTotal);
                    if (cStatus === "Completed") {
                      setCCurr(nextTotal);
                    }
                  }}
                  className="mt-1 w-full rounded-xl border border-[#2B422E]/20 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase">Rating (1–5)</label>
                <input
                  type="number"
                  step="0.1"
                  min={1}
                  max={5}
                  value={cRating}
                  onChange={(e) => setCRating(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-[#2B422E]/20 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase">Year</label>
                <input
                  type="number"
                  value={cYear}
                  onChange={(e) => setCYear(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-[#2B422E]/20 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold uppercase">Poster Image (Optional)</label>
                {cPoster ? (
                  <div className="mt-1 flex items-center justify-between gap-3 rounded-2xl border border-[#75965C]/40 bg-[#F6F3EB] p-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cPoster}
                        alt="Uploaded poster preview"
                        className="h-24 w-16 shrink-0 rounded-xl border border-[#2B422E]/15 object-cover shadow-xs"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[#2B422E]">
                          {cPosterName || "poster.jpg"}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#75965C]">
                          Compressed &amp; ready for shelf storage
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={clearPosterFile}
                      className="shrink-0 rounded-full border border-[#D98A8C] bg-white px-3 py-1 text-xs font-semibold text-[#7A2E31] transition hover:bg-[#D98A8C]/20"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      handlePosterFile(e.dataTransfer.files?.[0]);
                    }}
                    onClick={() => posterInputRef.current?.click()}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === "Enter" && posterInputRef.current?.click()}
                    className="mt-1 flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-[#75965C]/60 bg-white px-4 py-4 text-center transition hover:border-[#2B422E] hover:bg-[#F6F3EB]"
                  >
                    <ImagePlus className="h-5 w-5 text-[#75965C]" />
                    <p className="text-xs font-semibold text-[#2B422E]">
                      {cPosterLoading
                        ? "Compressing poster image..."
                        : "Click or drag & drop a poster image"}
                    </p>
                    <p className="text-[11px] text-[#2B422E]/60">
                      PNG, JPG, or WebP · Auto-resized to 420px JPEG
                    </p>
                  </div>
                )}
                <input
                  ref={posterInputRef}
                  type="file"
                  accept="image/png, image/jpeg, image/webp"
                  onChange={(e) => handlePosterFile(e.target.files?.[0])}
                  className="hidden"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold uppercase">Synopsis</label>
                <textarea
                  rows={2}
                  value={cSynopsis}
                  onChange={(e) => setCSynopsis(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#2B422E]/20 bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setAddCardOpen(false);
                  setEditingCardId(null);
                }}
                className="rounded-full border border-[#2B422E]/20 px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#75965C] px-5 py-2 text-xs font-semibold text-white"
              >
                {editingCardId ? "Save Changes" : "Add Card"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function ChromeTab({
  tab,
  active,
  onSelect,
  onClose,
}: {
  tab: CategoryTab;
  active: boolean;
  onSelect: () => void;
  onClose?: (e: React.MouseEvent) => void;
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => e.key === "Enter" && onSelect()}
      className={`chrome-tab group flex shrink-0 cursor-pointer items-center gap-2 rounded-t-xl px-4 py-2 text-xs font-semibold select-none ${
        active
          ? "chrome-tab-active"
          : "bg-[#1F3122]/85 text-[#F6F3EB]/80 hover:bg-[#F6F3EB]/15 hover:text-white"
      }`}
    >
      <span>{tab.name}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="rounded-full p-0.5 opacity-60 hover:bg-black/15 hover:opacity-100"
          aria-label={`Close ${tab.name}`}
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}

function BentoSummaryCard({
  title,
  badge,
  items,
  onSelectCard,
}: {
  title: string;
  badge: string;
  items: MediaCard[];
  onSelectCard: (id: string) => void;
}) {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-[#2B422E]/10 bg-white p-3.5">
      <div>
        <span className="inline-block rounded-full bg-[#EAE3D5] px-2 py-0.5 text-[10px] font-bold text-[#75965C]">
          {badge}
        </span>
        <h4 className="font-serif-editorial mt-1.5 text-sm font-bold text-[#2B422E]">{title}</h4>
      </div>
      <div className="mt-2.5 space-y-1.5">
        {items.length === 0 ? (
          <p className="text-[11px] text-[#2B422E]/50">No items yet</p>
        ) : (
          items.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onSelectCard(c.id)}
              className="flex w-full items-center justify-between rounded-lg bg-[#FAF8F5] px-2 py-1 text-left text-[11px] font-medium text-[#2B422E] hover:bg-[#EAE3D5]"
            >
              <span className="truncate">{c.title}</span>
              <span className="ml-1 shrink-0 font-bold text-[#D99B38]">
                {c.rating.toFixed(1)}★
              </span>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
