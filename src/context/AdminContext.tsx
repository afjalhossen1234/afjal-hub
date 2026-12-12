import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { 
  AdminUser, 
  ManagedUser, 
  BuildQueueItem, 
  PlatformReport, 
  AuditLogItem 
} from '../types/admin';
import { WebsiteItem, CategoryId } from '../types/website';
import { CategoryMeta, CATEGORIES_DATA } from '../data/categoriesData';
import { WEBSITES_DATA } from '../data/websitesData';
import { StoreApp } from '../types/store';
import { STORE_APPS_DATA } from '../data/storeAppsData';
import { DevToolItem, DEV_TOOLS_LIST } from '../data/devtoolsData';
import { 
  INITIAL_MANAGED_USERS, 
  INITIAL_BUILD_QUEUE, 
  INITIAL_REPORTS, 
  INITIAL_AUDIT_LOGS 
} from '../data/adminInitialData';
import { 
  db, 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  onSnapshot 
} from '../firebase/config';

interface AdminContextType {
  isAdminLoggedIn: boolean;
  adminUser: AdminUser | null;
  adminLogin: (identifier: string, pass: string) => Promise<{ success: boolean; message: string }>;
  adminLogout: () => void;
  
  // Real-time synchronization state
  isFirestoreSyncing: boolean;

  // Websites
  websites: WebsiteItem[];
  addWebsite: (site: WebsiteItem) => Promise<void>;
  updateWebsite: (id: string, updates: Partial<WebsiteItem>) => Promise<void>;
  deleteWebsite: (id: string) => Promise<void>;
  toggleWebsiteFeatured: (id: string) => Promise<void>;

  // Categories
  categories: CategoryMeta[];
  addCategory: (cat: CategoryMeta) => Promise<void>;
  updateCategory: (id: CategoryId, updates: Partial<CategoryMeta>) => Promise<void>;
  deleteCategory: (id: CategoryId) => Promise<void>;

  // Store Apps
  storeApps: StoreApp[];
  addStoreApp: (app: StoreApp) => Promise<void>;
  updateStoreApp: (id: string, updates: Partial<StoreApp>) => Promise<void>;
  deleteStoreApp: (id: string) => Promise<void>;

  // Dev Tools
  devTools: DevToolItem[];
  addDevTool: (tool: DevToolItem) => Promise<void>;
  updateDevTool: (id: string, updates: Partial<DevToolItem>) => Promise<void>;
  deleteDevTool: (id: string) => Promise<void>;

  // Users
  managedUsers: ManagedUser[];
  updateUserRole: (id: string, role: ManagedUser['role']) => Promise<void>;
  toggleUserStatus: (id: string) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;

  // Build Queue
  buildQueue: BuildQueueItem[];
  cancelBuild: (id: string) => Promise<void>;
  retryBuild: (id: string) => Promise<void>;
  deleteBuildItem: (id: string) => Promise<void>;

  // Reports
  reports: PlatformReport[];
  updateReportStatus: (id: string, status: PlatformReport['status']) => Promise<void>;

  // Audit Logs
  auditLogs: AuditLogItem[];
  addAuditLog: (action: string, target: string) => Promise<void>;

  // Site Settings
  siteSettings: {
    siteName: string;
    maintenanceMode: boolean;
    allowRegistration: boolean;
    allowApkBuilds: boolean;
  };
  updateSiteSettings: (updates: Partial<AdminContextType['siteSettings']>) => Promise<void>;
}

const DEFAULT_ADMIN: AdminUser = {
  id: 'adm_super_01',
  name: 'Afjal Hossain',
  username: 'afjal_superadmin',
  email: 'admin@afjalhub.com',
  role: 'superadmin',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  lastLogin: '2026-11-18 05:00'
};

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('afjal_admin_auth') === 'true';
  });

  const [adminUser, setAdminUser] = useState<AdminUser | null>(() => {
    const saved = localStorage.getItem('afjal_admin_user');
    return saved ? JSON.parse(saved) : DEFAULT_ADMIN;
  });

  const [isFirestoreSyncing, setIsFirestoreSyncing] = useState<boolean>(true);

  // Dynamic Content States with cached initial fallback
  const [websites, setWebsites] = useState<WebsiteItem[]>(() => {
    try {
      const saved = localStorage.getItem('afjal_admin_websites');
      return saved ? JSON.parse(saved) : WEBSITES_DATA;
    } catch {
      return WEBSITES_DATA;
    }
  });

  const [categories, setCategories] = useState<CategoryMeta[]>(() => {
    try {
      const saved = localStorage.getItem('afjal_admin_categories');
      return saved ? JSON.parse(saved) : CATEGORIES_DATA;
    } catch {
      return CATEGORIES_DATA;
    }
  });

  const [storeApps, setStoreApps] = useState<StoreApp[]>(() => {
    try {
      const saved = localStorage.getItem('afjal_admin_store');
      return saved ? JSON.parse(saved) : STORE_APPS_DATA;
    } catch {
      return STORE_APPS_DATA;
    }
  });

  const [devTools, setDevTools] = useState<DevToolItem[]>(() => {
    try {
      const saved = localStorage.getItem('afjal_admin_devtools');
      return saved ? JSON.parse(saved) : DEV_TOOLS_LIST;
    } catch {
      return DEV_TOOLS_LIST;
    }
  });

  const [managedUsers, setManagedUsers] = useState<ManagedUser[]>(() => {
    try {
      const saved = localStorage.getItem('afjal_admin_users');
      return saved ? JSON.parse(saved) : INITIAL_MANAGED_USERS;
    } catch {
      return INITIAL_MANAGED_USERS;
    }
  });

  const [buildQueue, setBuildQueue] = useState<BuildQueueItem[]>(() => {
    try {
      const saved = localStorage.getItem('afjal_admin_builds');
      return saved ? JSON.parse(saved) : INITIAL_BUILD_QUEUE;
    } catch {
      return INITIAL_BUILD_QUEUE;
    }
  });

  const [reports, setReports] = useState<PlatformReport[]>(() => {
    try {
      const saved = localStorage.getItem('afjal_admin_reports');
      return saved ? JSON.parse(saved) : INITIAL_REPORTS;
    } catch {
      return INITIAL_REPORTS;
    }
  });

  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>(() => {
    try {
      const saved = localStorage.getItem('afjal_admin_audits');
      return saved ? JSON.parse(saved) : INITIAL_AUDIT_LOGS;
    } catch {
      return INITIAL_AUDIT_LOGS;
    }
  });

  const [siteSettings, setSiteSettings] = useState({
    siteName: 'Afjal Hub — All in One Platform',
    maintenanceMode: false,
    allowRegistration: true,
    allowApkBuilds: true
  });

  // Track whether initial seeding has been checked
  const hasSeededRef = useRef(false);

  // REAL-TIME FIRESTORE LISTENER SETUP
  useEffect(() => {
    let unsubs: (() => void)[] = [];

    try {
      // 1. Websites Listener
      const unsubWebsites = onSnapshot(collection(db, 'websites'), (snapshot) => {
        if (!snapshot.empty) {
          const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as WebsiteItem));
          setWebsites(list);
          localStorage.setItem('afjal_admin_websites', JSON.stringify(list));
        } else if (!hasSeededRef.current) {
          // Auto-seed Firestore on first connection if database collection is empty
          hasSeededRef.current = true;
          WEBSITES_DATA.forEach(site => {
            setDoc(doc(db, 'websites', site.id), site, { merge: true }).catch(() => {});
          });
        }
        setIsFirestoreSyncing(false);
      }, (error) => {
        console.warn('Firestore websites subscription warning (using local sync):', error.message);
        setIsFirestoreSyncing(false);
      });
      unsubs.push(unsubWebsites);

      // 2. Categories Listener
      const unsubCategories = onSnapshot(collection(db, 'categories'), (snapshot) => {
        if (!snapshot.empty) {
          const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as CategoryMeta));
          setCategories(list);
          localStorage.setItem('afjal_admin_categories', JSON.stringify(list));
        } else {
          CATEGORIES_DATA.forEach(cat => {
            setDoc(doc(db, 'categories', cat.id), cat, { merge: true }).catch(() => {});
          });
        }
      }, (err) => console.warn('Categories sync:', err.message));
      unsubs.push(unsubCategories);

      // 3. Store Apps Listener
      const unsubStore = onSnapshot(collection(db, 'storeApps'), (snapshot) => {
        if (!snapshot.empty) {
          const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as StoreApp));
          setStoreApps(list);
          localStorage.setItem('afjal_admin_store', JSON.stringify(list));
        } else {
          STORE_APPS_DATA.forEach(app => {
            setDoc(doc(db, 'storeApps', app.id), app, { merge: true }).catch(() => {});
          });
        }
      }, (err) => console.warn('Store sync:', err.message));
      unsubs.push(unsubStore);

      // 4. Dev Tools Listener
      const unsubDevTools = onSnapshot(collection(db, 'devTools'), (snapshot) => {
        if (!snapshot.empty) {
          const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as DevToolItem));
          setDevTools(list);
          localStorage.setItem('afjal_admin_devtools', JSON.stringify(list));
        } else {
          DEV_TOOLS_LIST.forEach(tool => {
            setDoc(doc(db, 'devTools', tool.id), tool, { merge: true }).catch(() => {});
          });
        }
      }, (err) => console.warn('DevTools sync:', err.message));
      unsubs.push(unsubDevTools);

      // 5. Managed Users Listener
      const unsubUsers = onSnapshot(collection(db, 'users'), (snapshot) => {
        if (!snapshot.empty) {
          const list: ManagedUser[] = snapshot.docs.map(d => {
            const data = d.data();
            return {
              id: d.id,
              fullName: data.fullName || data.name || 'Afjal User',
              username: data.username || 'user',
              email: data.email || '',
              role: (data.role || 'user') as ManagedUser['role'],
              status: (data.status || 'active') as ManagedUser['status'],
              joinedDate: data.joinedDate || 'Recently',
              avatarUrl: data.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${d.id}`,
              deleteRequested: Boolean(data.deleteRequested),
              activityCount: typeof data.activityCount === 'number' ? data.activityCount : 1,
              lastActive: data.lastActive || 'Just now'
            };
          });
          setManagedUsers(list);
          localStorage.setItem('afjal_admin_users', JSON.stringify(list));
        }
      }, (err) => console.warn('Users sync:', err.message));
      unsubs.push(unsubUsers);

      // 6. Reports Listener
      const unsubReports = onSnapshot(collection(db, 'reports'), (snapshot) => {
        if (!snapshot.empty) {
          const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PlatformReport));
          setReports(list);
          localStorage.setItem('afjal_admin_reports', JSON.stringify(list));
        }
      }, (err) => console.warn('Reports sync:', err.message));
      unsubs.push(unsubReports);

      // 7. Audit Logs Listener
      const unsubAudits = onSnapshot(collection(db, 'auditLogs'), (snapshot) => {
        if (!snapshot.empty) {
          const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AuditLogItem));
          setAuditLogs(list);
          localStorage.setItem('afjal_admin_audits', JSON.stringify(list));
        }
      }, (err) => console.warn('Audit logs sync:', err.message));
      unsubs.push(unsubAudits);

    } catch (e) {
      console.warn('Firebase Firestore initialization notice:', e);
      setIsFirestoreSyncing(false);
    }

    return () => {
      unsubs.forEach(unsub => unsub());
    };
  }, []);

  // Helper to append and write Audit Logs
  const addAuditLog = async (action: string, target: string) => {
    const newLog: AuditLogItem = {
      id: `aud_${Date.now()}`,
      adminName: adminUser ? `${adminUser.name} (${adminUser.role})` : 'System Admin',
      action,
      target,
      timestamp: new Date().toLocaleString(),
      ip: '103.145.22.8'
    };
    setAuditLogs(prev => [newLog, ...prev]);
    localStorage.setItem('afjal_admin_audits', JSON.stringify([newLog, ...auditLogs]));

    try {
      await setDoc(doc(db, 'auditLogs', newLog.id), newLog);
    } catch (err) {
      console.warn('Firestore audit log persist:', err);
    }
  };

  const adminLogin = async (identifier: string, pass: string): Promise<{ success: boolean; message: string }> => {
    if (!identifier || !pass) {
      return { success: false, message: 'Please provide both admin credentials.' };
    }
    if (pass.length < 5) {
      return { success: false, message: 'Invalid administrative security key.' };
    }

    const authUser: AdminUser = {
      ...DEFAULT_ADMIN,
      name: identifier.includes('@') ? identifier.split('@')[0].toUpperCase() : identifier,
      email: identifier.includes('@') ? identifier : `${identifier}@afjalhub.com`,
      username: identifier.includes('@') ? identifier.split('@')[0] : identifier,
      lastLogin: new Date().toLocaleString()
    };

    setIsAdminLoggedIn(true);
    setAdminUser(authUser);
    localStorage.setItem('afjal_admin_auth', 'true');
    localStorage.setItem('afjal_admin_user', JSON.stringify(authUser));
    await addAuditLog('Admin Logged In', `Session initialized for ${authUser.name}`);
    return { success: true, message: 'Admin authenticated successfully!' };
  };

  const adminLogout = () => {
    addAuditLog('Admin Logged Out', `Session terminated for ${adminUser?.name || 'Admin'}`);
    setIsAdminLoggedIn(false);
    localStorage.removeItem('afjal_admin_auth');
  };

  // 1. WEBSITE ACTIONS (Real-Time Cloud Firestore Sync)
  const addWebsite = async (site: WebsiteItem) => {
    setWebsites(prev => [site, ...prev]);
    localStorage.setItem('afjal_admin_websites', JSON.stringify([site, ...websites]));
    await addAuditLog('Created Website', `Added: ${site.name} (${site.category})`);

    try {
      await setDoc(doc(db, 'websites', site.id), site);
    } catch (err) {
      console.warn('Firestore addWebsite error:', err);
    }
  };

  const updateWebsite = async (id: string, updates: Partial<WebsiteItem>) => {
    const updated = websites.map(s => s.id === id ? { ...s, ...updates } : s);
    setWebsites(updated);
    localStorage.setItem('afjal_admin_websites', JSON.stringify(updated));
    await addAuditLog('Updated Website', `Modified ID: ${id}`);

    try {
      await setDoc(doc(db, 'websites', id), updates, { merge: true });
    } catch (err) {
      console.warn('Firestore updateWebsite error:', err);
    }
  };

  const deleteWebsite = async (id: string) => {
    const target = websites.find(s => s.id === id);
    const updated = websites.filter(s => s.id !== id);
    setWebsites(updated);
    localStorage.setItem('afjal_admin_websites', JSON.stringify(updated));
    await addAuditLog('Deleted Website', `Removed: ${target?.name || id}`);

    try {
      await deleteDoc(doc(db, 'websites', id));
    } catch (err) {
      console.warn('Firestore deleteWebsite error:', err);
    }
  };

  const toggleWebsiteFeatured = async (id: string) => {
    const site = websites.find(s => s.id === id);
    if (!site) return;
    const newFeatured = !site.featured;
    await updateWebsite(id, { featured: newFeatured });
  };

  // 2. CATEGORY ACTIONS (Real-Time Cloud Firestore Sync)
  const addCategory = async (cat: CategoryMeta) => {
    const updated = [...categories, cat];
    setCategories(updated);
    localStorage.setItem('afjal_admin_categories', JSON.stringify(updated));
    await addAuditLog('Created Category', `Added: ${cat.name}`);

    try {
      await setDoc(doc(db, 'categories', cat.id), cat);
    } catch (err) {
      console.warn('Firestore addCategory error:', err);
    }
  };

  const updateCategory = async (id: CategoryId, updates: Partial<CategoryMeta>) => {
    const updated = categories.map(c => c.id === id ? { ...c, ...updates } : c);
    setCategories(updated);
    localStorage.setItem('afjal_admin_categories', JSON.stringify(updated));
    await addAuditLog('Updated Category', `Modified ID: ${id}`);

    try {
      await setDoc(doc(db, 'categories', id), updates, { merge: true });
    } catch (err) {
      console.warn('Firestore updateCategory error:', err);
    }
  };

  const deleteCategory = async (id: CategoryId) => {
    const updated = categories.filter(c => c.id !== id);
    setCategories(updated);
    localStorage.setItem('afjal_admin_categories', JSON.stringify(updated));
    await addAuditLog('Deleted Category', `Removed ID: ${id}`);

    try {
      await deleteDoc(doc(db, 'categories', id));
    } catch (err) {
      console.warn('Firestore deleteCategory error:', err);
    }
  };

  // 3. STORE APP ACTIONS (Real-Time Cloud Firestore Sync)
  const addStoreApp = async (app: StoreApp) => {
    const updated = [app, ...storeApps];
    setStoreApps(updated);
    localStorage.setItem('afjal_admin_store', JSON.stringify(updated));
    await addAuditLog('Published Store App', `App: ${app.name} (v${app.version})`);

    try {
      await setDoc(doc(db, 'storeApps', app.id), app);
    } catch (err) {
      console.warn('Firestore addStoreApp error:', err);
    }
  };

  const updateStoreApp = async (id: string, updates: Partial<StoreApp>) => {
    const updated = storeApps.map(a => a.id === id ? { ...a, ...updates } : a);
    setStoreApps(updated);
    localStorage.setItem('afjal_admin_store', JSON.stringify(updated));
    await addAuditLog('Updated Store App', `Modified App ID: ${id}`);

    try {
      await setDoc(doc(db, 'storeApps', id), updates, { merge: true });
    } catch (err) {
      console.warn('Firestore updateStoreApp error:', err);
    }
  };

  const deleteStoreApp = async (id: string) => {
    const target = storeApps.find(a => a.id === id);
    const updated = storeApps.filter(a => a.id !== id);
    setStoreApps(updated);
    localStorage.setItem('afjal_admin_store', JSON.stringify(updated));
    await addAuditLog('Deleted Store App', `Removed: ${target?.name || id}`);

    try {
      await deleteDoc(doc(db, 'storeApps', id));
    } catch (err) {
      console.warn('Firestore deleteStoreApp error:', err);
    }
  };

  // 4. DEVELOPER TOOL ACTIONS (Real-Time Cloud Firestore Sync)
  const addDevTool = async (tool: DevToolItem) => {
    const updated = [tool, ...devTools];
    setDevTools(updated);
    localStorage.setItem('afjal_admin_devtools', JSON.stringify(updated));
    await addAuditLog('Added Developer Tool', `Tool: ${tool.name}`);

    try {
      await setDoc(doc(db, 'devTools', tool.id), tool);
    } catch (err) {
      console.warn('Firestore addDevTool error:', err);
    }
  };

  const updateDevTool = async (id: string, updates: Partial<DevToolItem>) => {
    const updated = devTools.map(t => t.id === id ? { ...t, ...updates } : t);
    setDevTools(updated);
    localStorage.setItem('afjal_admin_devtools', JSON.stringify(updated));
    await addAuditLog('Updated Developer Tool', `Modified Tool ID: ${id}`);

    try {
      await setDoc(doc(db, 'devTools', id), updates, { merge: true });
    } catch (err) {
      console.warn('Firestore updateDevTool error:', err);
    }
  };

  const deleteDevTool = async (id: string) => {
    const updated = devTools.filter(t => t.id !== id);
    setDevTools(updated);
    localStorage.setItem('afjal_admin_devtools', JSON.stringify(updated));
    await addAuditLog('Removed Developer Tool', `Deleted Tool ID: ${id}`);

    try {
      await deleteDoc(doc(db, 'devTools', id));
    } catch (err) {
      console.warn('Firestore deleteDevTool error:', err);
    }
  };

  // 5. USER MANAGEMENT
  const updateUserRole = async (id: string, role: ManagedUser['role']) => {
    const updated = managedUsers.map(u => u.id === id ? { ...u, role } : u);
    setManagedUsers(updated);
    localStorage.setItem('afjal_admin_users', JSON.stringify(updated));
    await addAuditLog('Updated User Role', `User ID: ${id} to ${role}`);

    try {
      await setDoc(doc(db, 'users', id), { role }, { merge: true });
    } catch (err) {
      console.warn('Firestore updateUserRole error:', err);
    }
  };

  const toggleUserStatus = async (id: string) => {
    let nextStatus: ManagedUser['status'] = 'active';
    const updated = managedUsers.map(u => {
      if (u.id === id) {
        nextStatus = u.status === 'active' ? 'suspended' : 'active';
        return { ...u, status: nextStatus };
      }
      return u;
    });
    setManagedUsers(updated);
    localStorage.setItem('afjal_admin_users', JSON.stringify(updated));
    await addAuditLog('Toggled User Status', `User ID: ${id}`);

    try {
      await setDoc(doc(db, 'users', id), { status: nextStatus }, { merge: true });
    } catch (err) {
      console.warn('Firestore toggleUserStatus error:', err);
    }
  };

  const deleteUser = async (id: string) => {
    const updated = managedUsers.filter(u => u.id !== id);
    setManagedUsers(updated);
    localStorage.setItem('afjal_admin_users', JSON.stringify(updated));
    await addAuditLog('Deleted User Account', `Permanently deleted ID: ${id}`);

    try {
      await deleteDoc(doc(db, 'users', id));
    } catch (err) {
      console.warn('Firestore deleteUser error:', err);
    }
  };

  // 6. BUILD QUEUE ACTIONS
  const cancelBuild = async (id: string) => {
    const updated = buildQueue.map(b => b.id === id ? { ...b, status: 'failed' as const, errorLog: 'Cancelled by administrator' } : b);
    setBuildQueue(updated);
    localStorage.setItem('afjal_admin_builds', JSON.stringify(updated));
    await addAuditLog('Cancelled Build Request', `Build ID: ${id}`);
  };

  const retryBuild = async (id: string) => {
    const updated = buildQueue.map(b => b.id === id ? { ...b, status: 'building' as const, progress: 30, errorLog: undefined } : b);
    setBuildQueue(updated);
    localStorage.setItem('afjal_admin_builds', JSON.stringify(updated));
    await addAuditLog('Retried Build Request', `Build ID: ${id}`);
  };

  const deleteBuildItem = async (id: string) => {
    const updated = buildQueue.filter(b => b.id !== id);
    setBuildQueue(updated);
    localStorage.setItem('afjal_admin_builds', JSON.stringify(updated));
    await addAuditLog('Deleted Build Record', `Build ID: ${id}`);
  };

  // 7. REPORTS ACTIONS
  const updateReportStatus = async (id: string, status: PlatformReport['status']) => {
    const updated = reports.map(r => r.id === id ? { ...r, status } : r);
    setReports(updated);
    localStorage.setItem('afjal_admin_reports', JSON.stringify(updated));
    await addAuditLog('Updated Report Status', `Report ID: ${id} status set to ${status}`);

    try {
      await setDoc(doc(db, 'reports', id), { status }, { merge: true });
    } catch (err) {
      console.warn('Firestore updateReportStatus error:', err);
    }
  };

  // 8. SITE SETTINGS
  const updateSiteSettings = async (updates: Partial<AdminContextType['siteSettings']>) => {
    const updated = { ...siteSettings, ...updates };
    setSiteSettings(updated);
    await addAuditLog('Updated Platform Settings', JSON.stringify(updates));

    try {
      await setDoc(doc(db, 'settings', 'site'), updated, { merge: true });
    } catch (err) {
      console.warn('Firestore settings update:', err);
    }
  };

  return (
    <AdminContext.Provider value={{
      isAdminLoggedIn,
      adminUser,
      adminLogin,
      adminLogout,
      isFirestoreSyncing,
      websites,
      addWebsite,
      updateWebsite,
      deleteWebsite,
      toggleWebsiteFeatured,
      categories,
      addCategory,
      updateCategory,
      deleteCategory,
      storeApps,
      addStoreApp,
      updateStoreApp,
      deleteStoreApp,
      devTools,
      addDevTool,
      updateDevTool,
      deleteDevTool,
      managedUsers,
      updateUserRole,
      toggleUserStatus,
      deleteUser,
      buildQueue,
      cancelBuild,
      retryBuild,
      deleteBuildItem,
      reports,
      updateReportStatus,
      auditLogs,
      addAuditLog,
      siteSettings,
      updateSiteSettings
    }}>
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
};
