import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Star,
  Heart,
  Share2,
  ExternalLink,
  Download,
  Search,
  Flame,
  Sparkles,
  Layers,
  Lock,
  Music,
  Edit3,
  Wrench,
  Smartphone,
  GitFork,
  AlertCircle,
  Check,
  ChevronDown,
  Copy,
  Eye,
  Tag,
  Calendar,
  Globe,
  Terminal,
  Loader2
} from 'lucide-react';
import { GITHUB_STORE_APPS } from '../../data/devtoolsData';
import { GitHubStoreAppItem, GitHubReleaseAsset } from '../../types/devtools';

export const RepoToApk: React.FC = () => {
  // State for Navigation between Store List and App Details
  const [selectedApp, setSelectedApp] = useState<GitHubStoreAppItem | null>(null);

  // Store List Filter States (Screenshot 1)
  const [activeTab, setActiveTab] = useState<'trending' | 'hot' | 'popular'>('trending');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Custom Repo Fetch state
  const [customRepoInput, setCustomRepoInput] = useState<string>('');
  const [isFetchingCustom, setIsFetchingCustom] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState<string>('');
  const [customApps, setCustomApps] = useState<GitHubStoreAppItem[]>([]);

  // App Details View States (Screenshot 2)
  const [releaseChannel, setReleaseChannel] = useState<'stable' | 'prerelease' | 'all'>('stable');
  const [selectedVersion, setSelectedVersion] = useState<string>('');
  const [selectedAsset, setSelectedAsset] = useState<GitHubReleaseAsset | null>(null);
  const [isStarred, setIsStarred] = useState<boolean>(false);
  const [isFavorited, setIsFavorited] = useState<boolean>(false);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Combine curated apps with user fetched repos
  const allApps = useMemo(() => {
    return [...customApps, ...GITHUB_STORE_APPS];
  }, [customApps]);

  // Filtered Apps for Store List
  const filteredApps = useMemo(() => {
    let result = [...allApps];

    // Main Tab Filter
    if (activeTab === 'trending') {
      result = result.filter(a => a.trending);
    } else if (activeTab === 'hot') {
      result = result.filter(a => a.hotRelease);
    } else if (activeTab === 'popular') {
      result = result.filter(a => a.popular);
    }

    // Category Filter
    if (selectedCategory !== 'All') {
      result = result.filter(a => a.category.toLowerCase() === selectedCategory.toLowerCase());
    }

    // Search Query
    const q = searchQuery.toLowerCase().trim();
    if (q) {
      result = result.filter(a =>
        a.name.toLowerCase().includes(q) ||
        a.repo.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q) ||
        a.language.toLowerCase().includes(q)
      );
    }

    return result;
  }, [allApps, activeTab, selectedCategory, searchQuery]);

  // Handle Fetching Real Data for ANY GitHub Repo
  const handleFetchCustomRepo = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setFetchError('');
    const raw = customRepoInput.trim();
    if (!raw) return;

    // Extract owner and repo from URL or "owner/repo"
    let clean = raw.replace(/^https?:\/\/github\.com\//, '').replace(/\/$/, '');
    const parts = clean.split('/');
    if (parts.length < 2) {
      setFetchError('Please provide a valid GitHub repo like "owner/repo" or full GitHub URL.');
      return;
    }

    const owner = parts[0];
    const repo = parts[1];

    setIsFetchingCustom(true);

    try {
      // 1. Fetch Repository Info
      const repoRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`);
      if (!repoRes.ok) {
        throw new Error(`GitHub repo not found (${repoRes.status})`);
      }
      const repoData = await repoRes.json();

      // 2. Fetch Releases
      const releasesRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/releases`);
      const releasesData = releasesRes.ok ? await releasesRes.json() : [];

      const parsedReleases = Array.isArray(releasesData) ? releasesData.map((rel: any) => ({
        id: rel.id,
        tagName: rel.tag_name || 'latest',
        name: rel.name || rel.tag_name || 'Release',
        publishedAt: rel.published_at ? rel.published_at.split('T')[0] : 'Recently',
        isPrerelease: !!rel.prerelease,
        body: rel.body || 'No release description provided.',
        assets: Array.isArray(rel.assets) ? rel.assets.map((a: any) => ({
          id: a.id,
          name: a.name,
          sizeBytes: a.size,
          sizeFormatted: `${(a.size / (1024 * 1024)).toFixed(1)} MB`,
          downloadUrl: a.browser_download_url,
          downloadCount: a.download_count || 0,
          arch: a.name.includes('arm64') ? 'arm64-v8a' : a.name.includes('armeabi') ? 'armeabi-v7a' : a.name.includes('x86_64') ? 'x86_64' : 'universal',
          isApk: a.name.toLowerCase().endsWith('.apk')
        })) : []
      })) : [];

      const latestRel = parsedReleases[0];

      const newStoreApp: GitHubStoreAppItem = {
        id: `gh_${owner}_${repo}`,
        repo: `${owner}/${repo}`,
        owner,
        name: repoData.name || repo,
        title: repoData.name || repo,
        avatar: repoData.owner?.avatar_url || `https://avatars.githubusercontent.com/u/1000?v=4`,
        description: repoData.description || 'Open source GitHub project.',
        stars: repoData.stargazers_count || 0,
        forks: repoData.forks_count || 0,
        openIssues: repoData.open_issues_count || 0,
        language: repoData.language || 'Code',
        platform: 'Android',
        category: 'Tools',
        trending: true,
        hotRelease: true,
        popular: (repoData.stargazers_count || 0) > 500,
        latestVersion: latestRel?.tagName || 'v1.0.0',
        releaseDate: latestRel?.publishedAt || 'Recently',
        githubUrl: repoData.html_url || `https://github.com/${owner}/${repo}`,
        releases: parsedReleases
      };

      setCustomApps(prev => [newStoreApp, ...prev.filter(a => a.repo !== newStoreApp.repo)]);
      setSelectedApp(newStoreApp);
      setCustomRepoInput('');
      showToast(`Repository ${owner}/${repo} loaded with ${latestRel?.assets?.length || 0} release asset(s)!`);
    } catch (err: any) {
      setFetchError(err.message || 'Could not fetch GitHub repository releases.');
    } finally {
      setIsFetchingCustom(false);
    }
  };

  // When an app is opened, initialize selected release and asset
  const handleOpenAppDetails = (app: GitHubStoreAppItem) => {
    setSelectedApp(app);
    setIsStarred(false);
    setIsFavorited(false);
    if (app.releases && app.releases.length > 0) {
      const firstRelease = app.releases[0];
      setSelectedVersion(firstRelease.tagName);
      const apkAsset = firstRelease.assets.find(a => a.isApk) || firstRelease.assets[0];
      setSelectedAsset(apkAsset || null);
    } else {
      setSelectedVersion(app.latestVersion);
      setSelectedAsset(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Direct APK Download / Install Handler
  const handleInstallApk = (app: GitHubStoreAppItem, specificAsset?: GitHubReleaseAsset) => {
    const assetToDownload = specificAsset ||
      (app.releases?.[0]?.assets?.find(a => a.isApk) || app.releases?.[0]?.assets?.[0]);

    if (!assetToDownload || !assetToDownload.downloadUrl) {
      window.open(app.githubUrl + '/releases', '_blank', 'noopener,noreferrer');
      showToast(`Redirecting to ${app.name} GitHub Releases page`);
      return;
    }

    showToast(`Downloading real Android APK: ${assetToDownload.name} (${assetToDownload.sizeFormatted})`);

    // Direct link to real GitHub Release APK
    const a = document.createElement('a');
    a.href = assetToDownload.downloadUrl;
    a.download = assetToDownload.name;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleShareApp = (app: GitHubStoreAppItem) => {
    navigator.clipboard.writeText(app.githubUrl);
    showToast(`GitHub URL copied to clipboard: ${app.githubUrl}`);
  };

  // -------------------------------------------------------------
  // VIEW 2: APP DETAILS & APK INSTALLER SCREEN (Matches Screenshot 2)
  // -------------------------------------------------------------
  if (selectedApp) {
    const currentRelease = selectedApp.releases?.find(r => r.tagName === selectedVersion) || selectedApp.releases?.[0];
    const availableAssets = currentRelease?.assets || [];
    const mainApk = selectedAsset || availableAssets.find(a => a.isApk) || availableAssets[0];

    return (
      <div className="w-full max-w-2xl mx-auto py-4 px-2 sm:px-4 space-y-6 animate-fadeIn text-slate-100">

        {/* Toast Alert */}
        {toastMessage && (
          <div className="fixed top-20 right-6 z-50 px-4 py-2.5 rounded-2xl bg-cyan-500/90 text-slate-950 font-bold text-xs shadow-glow-cyan flex items-center gap-2">
            <Check className="w-4 h-4" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Top Header Action Bar (Screenshot 2 Top Bar) */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <button
            onClick={() => setSelectedApp(null)}
            className="w-10 h-10 rounded-full bg-slate-900 border border-slate-700/80 hover:border-cyan-400 text-slate-300 hover:text-white flex items-center justify-center transition-colors shadow-sm"
            title="Back to GitHub Store"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2">
            {/* Star Button */}
            <button
              onClick={() => { setIsStarred(!isStarred); showToast(isStarred ? 'Unstarred' : 'Starred on GitHub'); }}
              className={`p-2 rounded-full border transition-all ${isStarred
                ? 'bg-amber-500/20 text-amber-300 border-amber-400/50'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
                }`}
              title="Star Repository"
            >
              <Star className="w-5 h-5 fill-current" />
            </button>

            {/* Favorite Button */}
            <button
              onClick={() => { setIsFavorited(!isFavorited); showToast(isFavorited ? 'Removed from favorites' : 'Saved to favorites'); }}
              className={`p-2 rounded-full border transition-all ${isFavorited
                ? 'bg-rose-500/20 text-rose-300 border-rose-400/50'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
                }`}
              title="Favorite"
            >
              <Heart className="w-5 h-5 fill-current" />
            </button>

            {/* Share Button */}
            <button
              onClick={() => handleShareApp(selectedApp)}
              className="p-2 rounded-full bg-slate-900 border border-slate-700 text-slate-300 hover:text-cyan-300 transition-colors"
              title="Share"
            >
              <Share2 className="w-5 h-5" />
            </button>

            {/* Open on GitHub */}
            <a
              href={selectedApp.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-full bg-slate-900 border border-slate-700 text-slate-300 hover:text-cyan-300 transition-colors"
              title="Open Repository on GitHub"
            >
              <ExternalLink className="w-5 h-5" />
            </a>
          </div>
        </div>

        {/* App Profile Header (Screenshot 2: Avatar, Title, Author, Version, Date, Platform) */}
        <div className="flex items-start gap-4">
          <img
            src={selectedApp.avatar}
            alt={selectedApp.name}
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover border-2 border-slate-700 shadow-xl bg-slate-900 flex-shrink-0"
          />

          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {selectedApp.name}
            </h1>
            <p className="text-xs sm:text-sm text-cyan-400 font-medium">
              by <a href={`https://github.com/${selectedApp.owner}`} target="_blank" rel="noopener noreferrer" className="hover:underline font-semibold">{selectedApp.owner}</a>
            </p>
            <div className="text-xs text-slate-400 pt-0.5 space-y-0.5">
              <p className="font-mono text-slate-300 font-semibold">{selectedApp.latestVersion}</p>
              <p className="text-[11px] text-slate-400">Released on {selectedApp.releaseDate}</p>
            </div>

            {/* Platform Pill */}
            <div className="pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-800/80 border border-slate-700 text-xs font-semibold text-slate-200">
                <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
                <span>{selectedApp.platform}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Description Section */}
        <div className="text-xs sm:text-sm text-slate-300 leading-relaxed pt-1">
          <p>{selectedApp.description}</p>
        </div>

        {/* Release Type Channel Filter Pills (Stable / Pre-release / All) */}
        <div className="flex items-center gap-2 pt-2">
          {(['stable', 'prerelease', 'all'] as const).map(ch => (
            <button
              key={ch}
              onClick={() => setReleaseChannel(ch)}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all capitalize ${releaseChannel === ch
                ? 'bg-blue-600/30 text-cyan-300 border border-cyan-400/50 shadow-glow-cyan'
                : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                }`}
            >
              {ch === 'prerelease' ? 'Pre-release' : ch}
            </button>
          ))}
        </div>

        {/* Selectors: Assets Dropdown & Versions Dropdown (Screenshot 2) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">

          {/* Assets Selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400">Assets</label>
            <div className="relative">
              <select
                value={selectedAsset?.id || ''}
                onChange={(e) => {
                  const target = availableAssets.find(a => String(a.id) === e.target.value);
                  if (target) setSelectedAsset(target);
                }}
                className="w-full bg-slate-900 border border-slate-700/80 rounded-2xl px-4 py-3 text-xs font-mono text-white focus:outline-none focus:border-cyan-400 appearance-none pr-10 cursor-pointer shadow-inner"
              >
                {availableAssets.length > 0 ? (
                  availableAssets.map(asset => (
                    <option key={asset.id} value={asset.id}>
                      {asset.name} ({asset.sizeFormatted})
                    </option>
                  ))
                ) : (
                  <option value="">No separate release assets</option>
                )}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Versions Selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400">Versions</label>
            <div className="relative">
              <select
                value={selectedVersion}
                onChange={(e) => {
                  setSelectedVersion(e.target.value);
                  const rel = selectedApp.releases?.find(r => r.tagName === e.target.value);
                  if (rel && rel.assets?.length > 0) {
                    const apk = rel.assets.find(a => a.isApk) || rel.assets[0];
                    setSelectedAsset(apk);
                  }
                }}
                className="w-full bg-slate-900 border border-slate-700/80 rounded-2xl px-4 py-3 text-xs font-mono text-white focus:outline-none focus:border-cyan-400 appearance-none pr-10 cursor-pointer shadow-inner"
              >
                {selectedApp.releases && selectedApp.releases.length > 0 ? (
                  selectedApp.releases.map(rel => (
                    <option key={rel.tagName} value={rel.tagName}>
                      {rel.tagName} — {rel.name}
                    </option>
                  ))
                ) : (
                  <option value={selectedApp.latestVersion}>{selectedApp.latestVersion}</option>
                )}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

        </div>

        {/* Giant "Install latest" / Download Action Button (Screenshot 2) */}
        <div className="pt-2 flex items-center gap-2">
          <button
            onClick={() => handleInstallApk(selectedApp, mainApk || undefined)}
            className="flex-1 py-4 px-6 rounded-2xl bg-gradient-to-r from-[#1e4976] via-[#23588f] to-[#1e4976] hover:from-[#2563a3] hover:to-[#2563a3] text-white font-bold text-sm sm:text-base flex items-center justify-between shadow-xl border border-cyan-400/40 hover:shadow-glow-cyan transition-all group"
          >
            <div className="text-left">
              <div className="flex items-center gap-2">
                <Download className="w-5 h-5 text-cyan-300 group-hover:translate-y-0.5 transition-transform" />
                <span className="tracking-wide">Install latest</span>
              </div>
              <p className="text-[11px] text-cyan-200/80 font-normal font-mono mt-0.5">
                {mainApk ? `${mainApk.arch || 'aarch64'} • ${mainApk.sizeFormatted}` : `${selectedApp.latestVersion} • Direct APK`}
              </p>
            </div>

            <div className="p-2 rounded-xl bg-black/20 text-cyan-300">
              <Smartphone className="w-4 h-4" />
            </div>
          </button>

          <a
            href={mainApk?.downloadUrl || selectedApp.githubUrl + '/releases'}
            target="_blank"
            rel="noopener noreferrer"
            title="Download via Browser"
            className="p-4 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors shadow-sm"
          >
            <ExternalLink className="w-5 h-5" />
          </a>
        </div>

        {/* 3 Metrics Cards (Forks / Stars / Issue - Screenshot 2) */}
        <div className="grid grid-cols-3 gap-3 pt-4">
          {/* Forks */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 text-center shadow-md">
            <span className="text-xs text-slate-400 font-semibold block">Forks</span>
            <span className="text-xl sm:text-2xl font-black text-white mt-1 block tracking-tight">
              {selectedApp.forks.toLocaleString()}
            </span>
          </div>

          {/* Stars */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 text-center shadow-md">
            <span className="text-xs text-slate-400 font-semibold block">Stars</span>
            <span className="text-xl sm:text-2xl font-black text-white mt-1 block tracking-tight">
              {selectedApp.stars.toLocaleString()}
            </span>
          </div>

          {/* Issues */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 text-center shadow-md">
            <span className="text-xs text-slate-400 font-semibold block">Issue</span>
            <span className="text-xl sm:text-2xl font-black text-white mt-1 block tracking-tight">
              {selectedApp.openIssues.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Release Notes / Assets List */}
        {currentRelease && (
          <div className="p-5 rounded-3xl bg-slate-900/50 border border-slate-800 space-y-3 mt-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5 uppercase tracking-wider">
                <Tag className="w-3.5 h-3.5" />
                <span>{currentRelease.tagName} Changelog</span>
              </span>
              <span className="text-[11px] text-slate-500 font-mono">{currentRelease.publishedAt}</span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800/80 font-mono">
              {currentRelease.body}
            </p>

            {/* List of All Direct APK / Binary Assets */}
            {availableAssets.length > 0 && (
              <div className="pt-2 space-y-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  All Release Assets ({availableAssets.length})
                </span>
                <div className="space-y-1.5">
                  {availableAssets.map(asset => (
                    <div
                      key={asset.id}
                      className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/90 flex items-center justify-between text-xs hover:border-cyan-500/40 transition-colors"
                    >
                      <div className="flex items-center gap-2 truncate pr-2">
                        <Smartphone className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                        <span className="text-white font-mono truncate">{asset.name}</span>
                        <span className="text-[10px] text-cyan-400 px-1.5 py-0.2 rounded bg-cyan-950/40 border border-cyan-800/40 font-mono flex-shrink-0">
                          {asset.sizeFormatted}
                        </span>
                      </div>

                      <button
                        onClick={() => handleInstallApk(selectedApp, asset)}
                        className="px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 font-bold text-xs flex items-center gap-1 flex-shrink-0 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Install</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    );
  }

  // -------------------------------------------------------------
  // VIEW 1: GITHUB STORE MAIN LISTING (Matches Screenshot 1)
  // -------------------------------------------------------------
  return (
    <div className="w-full max-w-5xl mx-auto py-2 sm:py-6 space-y-6 text-slate-100">

      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 px-4 py-2.5 rounded-2xl bg-cyan-500/90 text-slate-950 font-bold text-xs shadow-glow-cyan flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main App Bar / Header (Cat Mascot + GitHub Store + Platform Badges - Screenshot 1) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-3xl glass-panel border border-cyan-500/30">

        {/* Brand Icon & Title */}
        <div className="flex items-center gap-3.5">
          {/* GitHub Store Mascot Icon */}
          <div className="w-12 h-12 rounded-2xl bg-[#0b1021] border border-cyan-500/40 p-2 shadow-glow-cyan flex items-center justify-center flex-shrink-0">
            <svg className="w-7 h-7 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
            </svg>
          </div>

          <div>
            <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
              GitHub Store
            </h1>
            <p className="text-xs text-slate-400">Open source repository repository explorer with direct Android APK install</p>
          </div>
        </div>

        {/* Platform Badges (Android, Linux, macOS, Windows - Screenshot 1) */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-slate-950/80 border border-slate-800 self-start sm:self-auto">
          <span title="Android APKs" className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 hover:scale-110 transition-transform">
            <Smartphone className="w-4 h-4" />
          </span>
          <span title="Linux Packages" className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 hover:scale-110 transition-transform font-bold text-xs">
            🐧
          </span>
          <span title="macOS Packages" className="p-1.5 rounded-lg bg-slate-800 text-slate-200 hover:scale-110 transition-transform font-bold text-xs">
            🍎
          </span>
          <span title="Windows Executables" className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 hover:scale-110 transition-transform font-bold text-xs">
            🪟
          </span>
        </div>
      </div>

      {/* Explore / Fetch ANY GitHub Repository Bar */}
      <form onSubmit={handleFetchCustomRepo} className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-md">
        <div className="flex flex-col sm:flex-row items-center gap-2">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={customRepoInput}
              onChange={(e) => setCustomRepoInput(e.target.value)}
              placeholder="Paste ANY GitHub Repo (e.g. sphinx02/AppStarter, ImranR98/Obtainium, TeamNewPipe/NewPipe)..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <button
            type="submit"
            disabled={isFetchingCustom}
            className="w-full sm:w-auto btn-neon-primary px-5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-glow-cyan flex-shrink-0"
          >
            {isFetchingCustom ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Fetching Live APKs...</span>
              </>
            ) : (
              <>
                <Smartphone className="w-4 h-4" />
                <span>Fetch GitHub APKs</span>
              </>
            )}
          </button>
        </div>

        {fetchError && (
          <p className="text-xs text-rose-400 mt-2 flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{fetchError}</span>
          </p>
        )}
      </form>

      {/* Filter Tabs: Trending / Hot release / Most popular (Screenshot 1) */}
      <div className="flex items-center justify-between gap-4 flex-wrap border-b border-slate-800 pb-3">

        {/* Main 3 Tabs */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('trending')}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all ${activeTab === 'trending'
              ? 'bg-blue-600/30 text-cyan-300 border border-cyan-400/50 shadow-glow-cyan'
              : 'text-slate-400 hover:text-white bg-slate-900 border border-slate-800'
              }`}
          >
            Trending
          </button>

          <button
            onClick={() => setActiveTab('hot')}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all ${activeTab === 'hot'
              ? 'bg-blue-600/30 text-cyan-300 border border-cyan-400/50 shadow-glow-cyan'
              : 'text-slate-400 hover:text-white bg-slate-900 border border-slate-800'
              }`}
          >
            Hot release
          </button>

          <button
            onClick={() => setActiveTab('popular')}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all ${activeTab === 'popular'
              ? 'bg-blue-600/30 text-cyan-300 border border-cyan-400/50 shadow-glow-cyan'
              : 'text-slate-400 hover:text-white bg-slate-900 border border-slate-800'
              }`}
          >
            Most popular
          </button>
        </div>

        {/* Local Filter Search Input */}
        <div className="w-full sm:w-64 relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search in store..."
            className="w-full pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>
      </div>

      {/* Sub-Category Pills: Privacy, Media, Productivity, Tools (Screenshot 1) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {[
          { label: 'All', icon: null },
          { label: 'Privacy', icon: <Lock className="w-3.5 h-3.5" /> },
          { label: 'Media', icon: <Music className="w-3.5 h-3.5" /> },
          { label: 'Productivity', icon: <Edit3 className="w-3.5 h-3.5" /> },
          { label: 'Tools', icon: <Wrench className="w-3.5 h-3.5" /> }
        ].map(cat => {
          const isSelected = selectedCategory === cat.label;
          return (
            <button
              key={cat.label}
              onClick={() => setSelectedCategory(cat.label)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 transition-all ${isSelected
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'bg-slate-900/60 text-slate-400 hover:text-white border border-slate-800'
                }`}
            >
              {cat.icon}
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Repository Cards Grid (Screenshot 1) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredApps.map(app => (
          <div
            key={app.id}
            className="p-5 rounded-3xl bg-slate-900/70 border border-slate-800 hover:border-cyan-500/40 hover:shadow-glow-cyan transition-all duration-300 flex flex-col justify-between space-y-4 group"
          >
            {/* Card Header (Avatar + owner / repo) */}
            <div>
              <div className="flex items-center gap-3 mb-2.5">
                <img
                  src={app.avatar}
                  alt={app.owner}
                  className="w-10 h-10 rounded-xl object-cover bg-slate-800 border border-slate-700 flex-shrink-0"
                />
                <div className="truncate">
                  <p className="text-xs text-slate-400 font-mono truncate">
                    {app.owner} /
                  </p>
                  <h3 className="text-lg font-black text-white group-hover:text-cyan-300 transition-colors truncate">
                    {app.name}
                  </h3>
                </div>
              </div>

              {/* Description */}
              <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                {app.description}
              </p>
            </div>

            {/* Meta Tags Line: Stars, Forks, Language, Platform, Release */}
            <div className="space-y-2.5 pt-2 border-t border-slate-800/80">

              <div className="flex items-center gap-2 text-xs text-slate-400 font-mono flex-wrap">
                <span className="flex items-center gap-1 text-amber-300">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <span>{app.stars.toLocaleString()}</span>
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 text-emerald-400">
                  <GitFork className="w-3.5 h-3.5" />
                  <span>{app.forks.toLocaleString()}</span>
                </span>
                <span>•</span>
                <span className="text-cyan-300">{app.language}</span>
              </div>

              {/* Badges: Viewed, Platform, Release time */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] px-2 py-0.5 rounded-lg bg-slate-800 text-slate-400 flex items-center gap-1">
                  <Eye className="w-3 h-3" />
                  <span>Viewed</span>
                </span>

                <span className="text-[10px] px-2 py-0.5 rounded-lg bg-slate-800 text-slate-300 flex items-center gap-1">
                  {app.platform === 'Android' ? (
                    <Smartphone className="w-3 h-3 text-emerald-400" />
                  ) : (
                    <span>🐧</span>
                  )}
                  <span>{app.platform}</span>
                </span>

                <span className="text-[10px] px-2 py-0.5 rounded-lg bg-amber-500/10 text-amber-400 font-mono">
                  🔥 {app.releaseDate}
                </span>
              </div>

              {/* Action Buttons: View Details, Share, Direct Download */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={() => handleOpenAppDetails(app)}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600/40 to-cyan-600/40 hover:from-blue-600/60 hover:to-cyan-600/60 border border-cyan-500/30 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-all"
                >
                  <span>View Details</span>
                </button>

                <button
                  onClick={() => handleShareApp(app)}
                  className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                  title="Share Repository"
                >
                  <Share2 className="w-4 h-4" />
                </button>

                <button
                  onClick={() => handleInstallApk(app)}
                  className="p-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 hover:text-white border border-cyan-500/30 transition-colors shadow-sm"
                  title="Direct Download / Install latest APK"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>

            </div>
          </div>
        ))}
      </div>

      {filteredApps.length === 0 && (
        <div className="p-12 text-center rounded-3xl bg-slate-900/40 border border-slate-800">
          <Smartphone className="w-10 h-10 text-slate-600 mx-auto mb-2" />
          <h4 className="text-sm font-bold text-white">No GitHub Store Apps Found</h4>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Try searching for a different keyword or paste any repository above (e.g. <code className="text-cyan-300 font-mono">sphinx02/AppStarter</code>).
          </p>
        </div>
      )}

    </div>
  );
};
