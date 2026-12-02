import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Archive,
  Calculator,
  CheckCircle2,
  ExternalLink,
  FileSpreadsheet,
  FolderOpen,
  FolderPlus,
  Link2,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Upload,
  AlertTriangle,
} from 'lucide-react';
import {
  createOwnerLink,
  DEFAULT_BOOKING_FORM_SETTINGS,
  deleteBookingRecord,
  deleteOwnerLink,
  getAccessToken,
  googleSignIn,
  initAuth,
  isVerifiedOwner,
  logout,
  OWNER_EMAIL,
  saveBookingFormSettings,
  saveWorkspaceConfig,
  subscribeBookingFormSettings,
  subscribeOwnerCollections,
  updateBookingStatus,
  updateContactStatus,
  updateTicketStatus,
  type BookingDoc,
  type BookingFormSettings,
  type ContactMessageDoc,
  type OwnerLinkAccent,
  type OwnerLinkCategory,
  type OwnerLinkDoc,
  type OwnerWorkspaceDoc,
  type SupportTicketDoc,
} from '../lib/firebase';
import {
  createColorTabMasterSheet,
  createDriveFolder,
  listDriveFiles,
  openGooglePicker,
  syncOperationsToSheet,
  uploadBlobToDrive,
  type DriveFileSummary,
} from '../lib/workspaceApi';
import { SERVICES } from '../data/siteData';
import { LOCATIONS } from '../data/locationsData';

interface OwnerHubPageProps {
  onNavigate: (path: string) => void;
}

type HubTab = 'operations' | 'booking-form' | 'workspace' | 'links' | 'estimator';

interface PendingConfirmation {
  title: string;
  description: string;
  confirmLabel: string;
  isDestructive?: boolean;
  onConfirm: () => Promise<void>;
}

interface AiQuoteResponse {
  recommendedTier: string;
  recommendedServiceSlug: string;
  priceLowCad: number;
  priceHighCad: number;
  estimatedHours: string;
  recommendedCrewSize: number;
  frequencySavingsNote: string;
  photoObservation?: string;
  ecoProductNote: string;
  roomChecklist: Array<{ zone: string; tasks: string[] }>;
  proTips: string[];
}

export function OwnerHubPage({ onNavigate }: OwnerHubPageProps) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<HubTab>('operations');
  const [bookings, setBookings] = useState<BookingDoc[]>([]);
  const [contacts, setContacts] = useState<ContactMessageDoc[]>([]);
  const [tickets, setTickets] = useState<SupportTicketDoc[]>([]);
  const [links, setLinks] = useState<OwnerLinkDoc[]>([]);
  const [workspace, setWorkspace] = useState<OwnerWorkspaceDoc | null>(null);
  const [fsError, setFsError] = useState<string | null>(null);

  // Booking Form Toggles state (live Firestore /app_settings/booking_form)
  const [bookingSettings, setBookingSettings] = useState<BookingFormSettings>({
    ...DEFAULT_BOOKING_FORM_SETTINGS,
  });
  const [settingsDirty, setSettingsDirty] = useState(false);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsStatus, setSettingsStatus] = useState<string | null>(null);
  const [settingsError, setSettingsError] = useState<string | null>(null);

  // Google Drive & Sheets Workspace state
  const [driveFiles, setDriveFiles] = useState<DriveFileSummary[]>([]);
  const [workspaceBusy, setWorkspaceBusy] = useState<string | null>(null);
  const [workspaceStatus, setWorkspaceStatus] = useState<string | null>(null);
  const [workspaceError, setWorkspaceError] = useState<string | null>(null);

  // Explicit Confirmation Modal (mandatory before destructive/mutating Workspace API or delete actions)
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirmation | null>(null);
  const [confirmRunning, setConfirmRunning] = useState(false);

  // Owner Quick Link form
  const [linkTitle, setLinkTitle] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkCategory, setLinkCategory] = useState<OwnerLinkCategory>('Operations');
  const [linkAccent, setLinkAccent] = useState<OwnerLinkAccent>('purple');
  const [linkDesc, setLinkDesc] = useState('');

  // Private AI Quote Estimator state
  const [qPropertyType, setQPropertyType] = useState('Detached Home');
  const [qServiceType, setQServiceType] = useState(SERVICES[1].name);
  const [qBedrooms, setQBedrooms] = useState(3);
  const [qBathrooms, setQBathrooms] = useState(2);
  const [qSqft, setQSqft] = useState(1800);
  const [qCondition, setQCondition] = useState('Average buildup');
  const [qFrequency, setQFrequency] = useState('One-time');
  const [qHasPets, setQHasPets] = useState(false);
  const [qArea, setQArea] = useState('Edmonton');
  const [qNotes, setQNotes] = useState('');
  const [qPhotoBase64, setQPhotoBase64] = useState<string | undefined>(undefined);
  const [qPhotoMimeType, setQPhotoMimeType] = useState<string | undefined>(undefined);
  const [qPhotoName, setQPhotoName] = useState<string | null>(null);
  const [qLoading, setQLoading] = useState(false);
  const [qResult, setQResult] = useState<AiQuoteResponse | null>(null);
  const [qError, setQError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = initAuth(
      (authedUser, token) => {
        setUser(authedUser);
        setAccessToken(token);
        setAuthReady(true);
      },
      () => {
        setUser(null);
        setAccessToken(null);
        setAuthReady(true);
      }
    );
    return () => unsub();
  }, []);

  const ownerAuthorized = isVerifiedOwner(user);

  useEffect(() => {
    if (!ownerAuthorized) return;
    setFsError(null);
    const unsubCollections = subscribeOwnerCollections({
      onBookings: setBookings,
      onContacts: setContacts,
      onTickets: setTickets,
      onLinks: setLinks,
      onWorkspace: setWorkspace,
      onError: (err) => setFsError(err.message),
    });
    const unsubSettings = subscribeBookingFormSettings((remoteSettings) => {
      setBookingSettings(remoteSettings);
      setSettingsDirty(false);
    });
    return () => {
      unsubCollections();
      unsubSettings();
    };
  }, [ownerAuthorized]);

  const updateSettingToggle = <K extends keyof BookingFormSettings>(
    key: K,
    value: BookingFormSettings[K],
    pairedRequiredKey?: keyof BookingFormSettings
  ) => {
    setSettingsStatus(null);
    setSettingsError(null);
    setSettingsDirty(true);
    setBookingSettings((prev) => {
      const next: BookingFormSettings = { ...prev, [key]: value };
      if (pairedRequiredKey && value === false) {
        next[pairedRequiredKey] = false;
      }
      return next;
    });
  };

  const handleSaveBookingSettings = async () => {
    setSettingsSaving(true);
    setSettingsStatus(null);
    setSettingsError(null);
    try {
      await saveBookingFormSettings(bookingSettings);
      setSettingsDirty(false);
      setSettingsStatus('Saved! Your live /booking page updated immediately.');
    } catch (err) {
      setSettingsError(err instanceof Error ? err.message : 'Unable to save booking form settings.');
    } finally {
      setSettingsSaving(false);
    }
  };

  const handleResetBookingSettings = () => {
    setBookingSettings({ ...DEFAULT_BOOKING_FORM_SETTINGS });
    setSettingsDirty(true);
    setSettingsStatus(null);
    setSettingsError(null);
  };

  const handleGoogleLogin = async () => {
    setAuthError(null);
    setIsLoggingIn(true);
    try {
      const res = await googleSignIn();
      if (res) {
        setUser(res.user);
        setAccessToken(res.accessToken || null);
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const ensureWorkspaceToken = (): string | null => {
    const token = accessToken || getAccessToken();
    if (!token) {
      setWorkspaceError('Please click "Reconnect Google Workspace" to grant a fresh Drive & Sheets session token.');
      return null;
    }
    return token;
  };

  const runConfirmedAction = async () => {
    if (!pendingConfirm) return;
    setConfirmRunning(true);
    try {
      await pendingConfirm.onConfirm();
      setPendingConfirm(null);
    } catch (err) {
      setWorkspaceError(err instanceof Error ? err.message : 'Operation failed.');
      setPendingConfirm(null);
    } finally {
      setConfirmRunning(false);
    }
  };

  const handleRefreshDrive = async () => {
    setWorkspaceError(null);
    const token = ensureWorkspaceToken();
    if (!token) return;
    setWorkspaceBusy('Listing recent Google Drive files...');
    try {
      const files = await listDriveFiles(token, workspace?.driveFolderId);
      setDriveFiles(files);
      setWorkspaceStatus(`Loaded ${files.length} file(s) from Google Drive.`);
    } catch (err) {
      setWorkspaceError(err instanceof Error ? err.message : 'Failed to list Drive files.');
    } finally {
      setWorkspaceBusy(null);
    }
  };

  const handlePickDriveItem = async (mode: 'folders' | 'sheets' | 'files') => {
    setWorkspaceError(null);
    const token = ensureWorkspaceToken();
    if (!token || !user) return;
    try {
      const picked = await openGooglePicker(token, { mode });
      if (!picked) return;

      if (mode === 'folders') {
        await saveWorkspaceConfig(user.uid, {
          driveFolderId: picked.id,
          driveFolderName: picked.name,
          driveFolderUrl: picked.url || `https://drive.google.com/drive/folders/${picked.id}`,
        });
        setWorkspaceStatus(`Linked Drive folder "${picked.name}" via Google Picker.`);
      } else if (mode === 'sheets') {
        await saveWorkspaceConfig(user.uid, {
          masterSheetId: picked.id,
          masterSheetName: picked.name,
          masterSheetUrl: picked.url || `https://docs.google.com/spreadsheets/d/${picked.id}`,
        });
        setWorkspaceStatus(`Linked Master Google Sheet "${picked.name}" via Google Picker.`);
      } else {
        const nextPinned = Array.from(
          new Set([...(workspace?.pinnedDriveFileIds ?? []), `${picked.id}|${picked.name}`])
        ).slice(0, 20);
        await saveWorkspaceConfig(user.uid, { pinnedDriveFileIds: nextPinned });
        setWorkspaceStatus(`Pinned "${picked.name}" from Google Picker.`);
      }
    } catch (err) {
      setWorkspaceError(err instanceof Error ? err.message : 'Google Picker could not open.');
    }
  };

  const requestCreateDriveFolder = () => {
    const token = ensureWorkspaceToken();
    if (!token || !user) return;
    setPendingConfirm({
      title: 'Create "Tidyups.ca Operations" Folder in Google Drive?',
      description:
        'This will create a new folder named "Tidyups.ca Operations" in your Google Drive and link it as your Owner Hub workspace folder.',
      confirmLabel: 'Create Drive Folder',
      onConfirm: async () => {
        setWorkspaceBusy('Creating Google Drive folder...');
        try {
          const folder = await createDriveFolder(token, 'Tidyups.ca Operations');
          await saveWorkspaceConfig(user.uid, {
            driveFolderId: folder.id,
            driveFolderName: folder.name,
            driveFolderUrl: folder.url,
          });
          setWorkspaceStatus(`Created & linked Google Drive folder "${folder.name}".`);
        } finally {
          setWorkspaceBusy(null);
        }
      },
    });
  };

  const requestCreateMasterSheet = () => {
    const token = ensureWorkspaceToken();
    if (!token || !user) return;
    setPendingConfirm({
      title: 'Create Color-Tab Operations Google Sheet?',
      description:
        'This will create a new 3-tab spreadsheet ("Bookings", "Contact Inquiries", "Support Tickets") in your Google Sheets account and link it to Owner Hub.',
      confirmLabel: 'Create Master Sheet',
      onConfirm: async () => {
        setWorkspaceBusy('Creating Color-Tab Google Sheet...');
        try {
          const sheet = await createColorTabMasterSheet(token);
          await saveWorkspaceConfig(user.uid, {
            masterSheetId: sheet.id,
            masterSheetName: sheet.name,
            masterSheetUrl: sheet.url,
          });
          setWorkspaceStatus(`Created "${sheet.name}" with color-coded tabs.`);
        } finally {
          setWorkspaceBusy(null);
        }
      },
    });
  };

  const requestSyncToSheet = () => {
    const token = ensureWorkspaceToken();
    if (!token || !user) return;
    if (!workspace?.masterSheetId) {
      setWorkspaceError('Create or pick a Master Google Sheet first.');
      return;
    }
    setPendingConfirm({
      title: `Sync ${bookings.length} Bookings, ${contacts.length} Messages & ${tickets.length} Tickets to Google Sheets?`,
      description: `This will update rows in "${workspace.masterSheetName || workspace.masterSheetId}" across your Bookings, Contact Inquiries, and Support Tickets tabs.`,
      confirmLabel: 'Confirm Sheet Sync',
      onConfirm: async () => {
        setWorkspaceBusy('Syncing Firestore operations to Google Sheets...');
        try {
          const result = await syncOperationsToSheet(
            token,
            workspace.masterSheetId!,
            bookings,
            contacts,
            tickets
          );
          await saveWorkspaceConfig(user.uid, { lastSyncIso: result.syncedAtIso });
          setWorkspaceStatus(`Synced ${result.updatedCells} cells to Google Sheets.`);
        } finally {
          setWorkspaceBusy(null);
        }
      },
    });
  };

  const handleDownloadZip = async (uploadToDriveToo: boolean) => {
    setWorkspaceError(null);
    const token = ensureWorkspaceToken();
    if (!token || !user) return;

    const executeZip = async () => {
      setWorkspaceBusy('Building standalone tidyups.ca rebuild ZIP...');
      try {
        const res = await fetch('/api/owner/project-zip?edition=tidyups.ca', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          const errJson = await res.json().catch(() => ({ error: 'ZIP export failed.' }));
          throw new Error(errJson.error || `Export failed (${res.status}).`);
        }
        const blob = await res.blob();
        const today = new Date().toISOString().split('T')[0];
        const fileName = `tidyups-ca-standalone-${today}.zip`;

        if (uploadToDriveToo) {
          setWorkspaceBusy('Uploading standalone tidyups.ca ZIP to Google Drive...');
          const uploaded = await uploadBlobToDrive(
            token,
            blob,
            fileName,
            'application/zip',
            workspace?.driveFolderId
          );
          await saveWorkspaceConfig(user.uid, {
            lastZipFileId: uploaded.id,
            lastZipFileName: uploaded.name,
            lastZipFileUrl: uploaded.url,
          });
          setWorkspaceStatus(`Backed up "${uploaded.name}" directly to Google Drive.`);
        } else {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = fileName;
          a.click();
          URL.revokeObjectURL(url);
          setWorkspaceStatus(`Downloaded ${fileName}.`);
        }
      } finally {
        setWorkspaceBusy(null);
      }
    };

    if (uploadToDriveToo) {
      setPendingConfirm({
        title: 'Upload Standalone tidyups.ca Rebuild ZIP to Google Drive?',
        description: workspace?.driveFolderName
          ? `This will package the complete tidyups.ca codebase and upload the ZIP archive into your Drive folder "${workspace.driveFolderName}".`
          : 'This will package the complete tidyups.ca codebase and upload the ZIP archive into your Google Drive root folder.',
        confirmLabel: 'Upload ZIP to Drive',
        onConfirm: executeZip,
      });
    } else {
      await executeZip();
    }
  };

  const handleAddLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !linkTitle.trim() || !linkUrl.trim()) return;
    await createOwnerLink({
      ownerUid: user.uid,
      title: linkTitle,
      url: linkUrl,
      category: linkCategory,
      accentColor: linkAccent,
      description: linkDesc,
    });
    setLinkTitle('');
    setLinkUrl('');
    setLinkDesc('');
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setQPhotoName(file.name);
    setQPhotoMimeType(file.type || 'image/jpeg');
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
      setQPhotoBase64(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleRunAiQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    setQError(null);
    setQLoading(true);
    try {
      const res = await fetch('/api/ai/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyType: qPropertyType,
          serviceType: qServiceType,
          bedrooms: qBedrooms,
          bathrooms: qBathrooms,
          sqft: qSqft,
          condition: qCondition,
          frequency: qFrequency,
          hasPets: qHasPets,
          neighbourhood: qArea,
          notes: qNotes,
          photoBase64: qPhotoBase64,
          photoMimeType: qPhotoMimeType,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to generate AI quote.');
      setQResult(data);
    } catch (err) {
      setQError(err instanceof Error ? err.message : 'AI quote request failed.');
    } finally {
      setQLoading(false);
    }
  };

  // Sign-In Gate
  if (!authReady) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#6D28D9]" />
      </div>
    );
  }

  if (!user || !ownerAuthorized) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 lg:py-24">
        <div className="overflow-hidden rounded-3xl border-2 border-fuchsia-300 dark:border-fuchsia-700 bg-white dark:bg-[#150B2E] shadow-2xl tidyups-glow-card">
          <div className="bg-gradient-to-r from-[#7C3AED] via-[#C026D3] to-[#EC4899] p-6 text-center text-white">
            <img
              src="/assets/aistudio/Tidyups_Cleaning_Logo_2026_25af8d08.jpeg"
              alt="Tidyups Cleaning Service Inc."
              className="mx-auto h-16 w-16 rounded-2xl object-contain bg-white p-1 shadow-lg"
            />
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-cyan-200 mt-3">
              hub.tidyups.ca · Private Portal
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
              Tidyups Owner Hub
            </h1>
          </div>
          <div className="p-8 text-center space-y-6">
            <p className="text-sm text-slate-600 dark:text-fuchsia-100/80 leading-relaxed">
              Sign in with the verified owner Google account ({OWNER_EMAIL}) to manage live bookings, vibrant Google Drive &amp; Sheets sync, private AI quotes, and standalone ZIP backups.
            </p>

          {user && !ownerAuthorized && (
            <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 p-4 text-xs text-amber-900 dark:text-amber-200 space-y-2">
              <p>
                Signed in as <strong>{user.email}</strong>, which is not authorized for Owner Hub.
              </p>
              <button
                type="button"
                onClick={() => void logout()}
                className="font-semibold underline cursor-pointer"
              >
                Sign out and switch account
              </button>
            </div>
          )}

          {authError && (
            <p className="text-xs text-rose-600 dark:text-rose-400">{authError}</p>
          )}

          <div className="flex justify-center pt-1">
            <button
              type="button"
              disabled={isLoggingIn}
              onClick={() => void handleGoogleLogin()}
              className="gsi-material-button"
            >
              <div className="gsi-material-button-content-wrapper">
                <div className="gsi-material-button-icon">
                  <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: 'block' }}>
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                    <path fill="none" d="M0 0h48v48H0z" />
                  </svg>
                </div>
                <span className="gsi-material-button-contents">
                  {isLoggingIn ? 'Connecting...' : 'Sign in with Google'}
                </span>
              </div>
            </button>
          </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-purple-100 dark:border-purple-900/60 pb-6">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#6D28D9] dark:text-[#C4B5FD]">
            Owner Hub · {user.email}
          </p>
          <h1 className="font-display text-3xl font-bold text-[#1A0B2E] dark:text-white mt-1">
            Tidyups.ca Operations Console
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!accessToken && (
            <button
              type="button"
              onClick={() => void handleGoogleLogin()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-purple-300 dark:border-purple-700 bg-purple-50 dark:bg-purple-950/50 px-3.5 py-2 text-xs font-semibold text-[#6D28D9] dark:text-[#C4B5FD] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Reconnect Google Workspace
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('/seo-migration')}
            className="rounded-xl border border-purple-200 dark:border-purple-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-purple-100 hover:border-purple-400 cursor-pointer"
          >
            SEO Migration
          </button>
          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-purple-200 dark:border-purple-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-purple-100 hover:text-rose-600 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Vibrant KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-gradient-to-br from-[#7C3AED] to-[#9333EA] p-5 text-white shadow-md">
          <div className="text-xs font-bold uppercase tracking-wider text-purple-100">Live Bookings</div>
          <div className="font-display text-3xl font-bold tabular-nums mt-1">
            {bookings.length}
          </div>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-[#EC4899] to-[#D946EF] p-5 text-white shadow-md">
          <div className="text-xs font-bold uppercase tracking-wider text-pink-100">Contact Inquiries</div>
          <div className="font-display text-3xl font-bold tabular-nums mt-1">
            {contacts.length}
          </div>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-[#06B6D4] to-[#2563EB] p-5 text-white shadow-md">
          <div className="text-xs font-bold uppercase tracking-wider text-cyan-100">Open Support Tickets</div>
          <div className="font-display text-3xl font-bold tabular-nums mt-1">
            {tickets.filter((t) => t.status !== 'resolved').length}
          </div>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-[#F59E0B] to-[#EC4899] p-5 text-white shadow-md">
          <div className="text-xs font-bold uppercase tracking-wider text-amber-100">Quick Links</div>
          <div className="font-display text-3xl font-bold tabular-nums mt-1">
            {links.length}
          </div>
        </div>
      </div>

      {/* Vibrant Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-fuchsia-200/70 dark:border-fuchsia-900/60 pb-3">
        {(
          [
            ['operations', 'Live Bookings & Inbox'],
            ['booking-form', 'Booking Form Toggles'],
            ['workspace', 'Google Drive, Sheets & ZIP'],
            ['links', 'Owner Quick Links'],
            ['estimator', 'Private AI Estimator'],
          ] as Array<[HubTab, string]>
        ).map(([tabId, label]) => (
          <button
            key={tabId}
            type="button"
            onClick={() => setActiveTab(tabId)}
            className={`rounded-xl px-4 py-2.5 text-sm font-bold transition-all cursor-pointer ${
              activeTab === tabId
                ? 'tidyups-btn-primary'
                : 'bg-white dark:bg-[#150B2E] border border-fuchsia-200 dark:border-fuchsia-800 text-slate-700 dark:text-fuchsia-100 hover:border-[#EC4899]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {fsError && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 p-4 text-xs text-rose-700 dark:text-rose-300">
          {fsError}
        </div>
      )}

      {/* TAB 1: LIVE OPERATIONS */}
      {activeTab === 'operations' && (
        <div className="space-y-8">
          <section className="rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#1A0B2E] dark:text-white">
              Recent Bookings ({bookings.length})
            </h2>
            {bookings.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-purple-300/75">
                No bookings recorded yet. New submissions from /booking appear here in real time.
              </p>
            ) : (
              <div className="divide-y divide-purple-50 dark:divide-purple-900/50">
                {bookings.map((b) => (
                  <div key={b.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-sm">
                        <span className="font-mono font-bold text-[#6D28D9] dark:text-[#C4B5FD]">
                          {b.confirmationCode}
                        </span>
                        <span className="font-semibold text-[#1A0B2E] dark:text-white">
                          {b.fullName || 'Guest Customer'}
                        </span>
                        <span className="text-slate-500">·</span>
                        <span className="text-slate-600 dark:text-purple-200/80">{b.service}</span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-purple-300/75">
                        {b.streetAddress ? `${b.streetAddress}, ` : ''}{b.area} {b.postalCode || ''} · {b.preferredDate || 'Flexible'} ({b.arrivalWindow || 'Any'})
                        {b.phone ? ` · ${b.phone}` : ''}
                        {b.email ? ` · ${b.email}` : ' · No email provided'}
                      </p>
                      {b.notes && (
                        <p className="text-xs text-slate-600 dark:text-purple-200/80 italic">
                          Note: {b.notes}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      {typeof b.estimatedTotalCad === 'number' && (
                        <span className="font-mono text-sm font-bold text-[#1A0B2E] dark:text-white tabular-nums">
                          ${b.estimatedTotalCad}
                        </span>
                      )}
                      <select
                        value={b.status}
                        onChange={(e) =>
                          void updateBookingStatus(b.id, e.target.value as BookingDoc['status'])
                        }
                        className="rounded-lg border border-purple-200 dark:border-purple-800 bg-[#FDFBFF] dark:bg-[#100920] px-2.5 py-1.5 text-xs font-semibold text-[#1A0B2E] dark:text-white"
                      >
                        <option value="new">New</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          setPendingConfirm({
                            title: `Delete booking ${b.confirmationCode}?`,
                            description: `Permanently delete ${b.fullName || 'this customer'}'s booking record from Firestore. This cannot be undone.`,
                            confirmLabel: 'Delete Booking',
                            isDestructive: true,
                            onConfirm: () => deleteBookingRecord(b.id),
                          })
                        }
                        className="rounded-lg p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                        aria-label="Delete booking"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#1A0B2E] dark:text-white">
                Contact Messages ({contacts.length})
              </h2>
              {contacts.length === 0 ? (
                <p className="text-sm text-slate-500">No contact inquiries yet.</p>
              ) : (
                <div className="divide-y divide-purple-50 dark:divide-purple-900/50">
                  {contacts.map((c) => (
                    <div key={c.id} className="py-3.5 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#1A0B2E] dark:text-white">
                          {c.fullName}{' '}
                          <span className="font-mono text-xs text-[#6D28D9] dark:text-[#C4B5FD]">
                            ({c.referenceId})
                          </span>
                        </span>
                        <select
                          value={c.status}
                          onChange={(e) =>
                            void updateContactStatus(c.id, e.target.value as ContactMessageDoc['status'])
                          }
                          className="rounded-lg border border-purple-200 dark:border-purple-800 bg-[#FDFBFF] dark:bg-[#100920] px-2 py-1 text-xs"
                        >
                          <option value="new">New</option>
                          <option value="replied">Replied</option>
                          <option value="archived">Archived</option>
                        </select>
                      </div>
                      <p className="text-xs text-slate-500">{c.topic} · {c.email}</p>
                      <p className="text-xs text-slate-700 dark:text-purple-100/85">{c.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#1A0B2E] dark:text-white">
                Support Tickets ({tickets.length})
              </h2>
              {tickets.length === 0 ? (
                <p className="text-sm text-slate-500">No support tickets yet.</p>
              ) : (
                <div className="divide-y divide-purple-50 dark:divide-purple-900/50">
                  {tickets.map((t) => (
                    <div key={t.id} className="py-3.5 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#1A0B2E] dark:text-white">
                          {t.fullName}{' '}
                          <span className="font-mono text-xs text-[#EC4899]">({t.ticketId})</span>
                        </span>
                        <select
                          value={t.status}
                          onChange={(e) =>
                            void updateTicketStatus(t.id, e.target.value as SupportTicketDoc['status'])
                          }
                          className="rounded-lg border border-purple-200 dark:border-purple-800 bg-[#FDFBFF] dark:bg-[#100920] px-2 py-1 text-xs"
                        >
                          <option value="open">Open</option>
                          <option value="in_progress">In Progress</option>
                          <option value="resolved">Resolved</option>
                        </select>
                      </div>
                      <p className="text-xs text-slate-500">
                        {t.category} {t.bookingRef ? `· Ref ${t.bookingRef}` : ''} · {t.email}
                      </p>
                      <p className="text-xs text-slate-700 dark:text-purple-100/85">{t.details}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {/* TAB 1B: BOOKING FORM TOGGLES */}
      {activeTab === 'booking-form' && (
        <div className="space-y-6">
          <div className="rounded-3xl border-2 border-fuchsia-300 dark:border-fuchsia-800 bg-white dark:bg-[#140D26] p-6 sm:p-8 shadow-lg space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-fuchsia-100 dark:border-fuchsia-900/60 pb-5">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C026D3] dark:text-[#F472B6]">
                  <SlidersHorizontal className="h-4 w-4" />
                  Live Booking Page Controls
                </div>
                <h2 className="font-display text-2xl font-bold text-[#1A0B2E] dark:text-white">
                  Toggle Booking Questions (Shown &amp; Required)
                </h2>
                <p className="text-sm text-slate-600 dark:text-fuchsia-100/80 max-w-2xl">
                  Turn questions on or off and decide which answers are mandatory on{' '}
                  <strong className="text-[#7C3AED] dark:text-[#F472B6]">/booking</strong>. Email Address is optional by default so customers without an email can still book right away.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onNavigate('/booking')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-fuchsia-200 dark:border-fuchsia-800 px-3.5 py-2.5 text-xs font-bold text-[#7C3AED] dark:text-[#F472B6] hover:border-[#EC4899] cursor-pointer"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Preview /booking
                </button>
                <button
                  type="button"
                  onClick={handleResetBookingSettings}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-purple-200 dark:border-purple-800 px-3.5 py-2.5 text-xs font-semibold text-slate-700 dark:text-purple-100 hover:border-purple-400 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Defaults
                </button>
                <button
                  type="button"
                  disabled={settingsSaving}
                  onClick={() => void handleSaveBookingSettings()}
                  className="tidyups-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  {settingsSaving ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Save className="h-3.5 w-3.5" />
                  )}
                  {settingsSaving ? 'Saving...' : settingsDirty ? 'Save Changes' : 'Save Settings'}
                </button>
              </div>
            </div>

            {settingsStatus && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 px-4 py-3 text-sm font-medium text-emerald-800 dark:text-emerald-200">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {settingsStatus}
              </div>
            )}

            {settingsError && (
              <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
                {settingsError}
              </div>
            )}

            {/* Section 1: Contact Details */}
            <div className="space-y-3">
              <h3 className="font-display text-base font-bold text-[#7C3AED] dark:text-[#C4B5FD]">
                Customer Contact Questions
              </h3>
              <div className="divide-y divide-fuchsia-100 dark:divide-fuchsia-900/50 rounded-2xl border border-fuchsia-200/80 dark:border-fuchsia-900/70 bg-[#FDFBFF] dark:bg-[#100920]">
                {/* Full Name (always shown, toggle Required) */}
                <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-sm text-[#1A0B2E] dark:text-white">
                      Full Name
                    </div>
                    <p className="text-xs text-slate-500 dark:text-fuchsia-200/70">
                      Always shown on the form. Toggle whether the customer must enter their name.
                    </p>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <span className="text-xs font-semibold text-slate-400 dark:text-fuchsia-300/60">
                      Always Shown
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={bookingSettings.fullNameRequired}
                      onClick={() =>
                        updateSettingToggle('fullNameRequired', !bookingSettings.fullNameRequired)
                      }
                      className={`inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                        bookingSettings.fullNameRequired
                          ? 'bg-gradient-to-r from-[#7C3AED] to-[#EC4899] text-white'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${
                          bookingSettings.fullNameRequired ? 'bg-white' : 'bg-slate-400'
                        }`}
                      />
                      {bookingSettings.fullNameRequired ? 'Required' : 'Optional'}
                    </button>
                  </div>
                </div>

                {(
                  [
                    {
                      label: 'Phone Number',
                      desc: 'Best way for Edmonton & Leduc dispatch to confirm arrival.',
                      visibleKey: 'phoneVisible',
                      requiredKey: 'phoneRequired',
                    },
                    {
                      label: 'Email Address',
                      desc: 'Optional by default so customers without an email address can book without friction.',
                      visibleKey: 'emailVisible',
                      requiredKey: 'emailRequired',
                    },
                  ] as const
                ).map((item) => {
                  const isVisible = bookingSettings[item.visibleKey];
                  const isRequired = isVisible && bookingSettings[item.requiredKey];
                  return (
                    <div
                      key={item.visibleKey}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="font-semibold text-sm text-[#1A0B2E] dark:text-white">
                          {item.label}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-fuchsia-200/70">
                          {item.desc}
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isVisible}
                          onClick={() =>
                            updateSettingToggle(item.visibleKey, !isVisible, item.requiredKey)
                          }
                          className={`inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                            isVisible
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          <span
                            className={`h-2.5 w-2.5 rounded-full ${
                              isVisible ? 'bg-white' : 'bg-slate-400'
                            }`}
                          />
                          {isVisible ? 'Shown' : 'Hidden'}
                        </button>
                        <button
                          type="button"
                          role="switch"
                          disabled={!isVisible}
                          aria-checked={isRequired}
                          onClick={() =>
                            updateSettingToggle(item.requiredKey, !bookingSettings[item.requiredKey])
                          }
                          className={`inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                            !isVisible
                              ? 'opacity-40 cursor-not-allowed bg-slate-200 dark:bg-slate-800 text-slate-500'
                              : isRequired
                                ? 'bg-gradient-to-r from-[#7C3AED] to-[#EC4899] text-white cursor-pointer'
                                : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 cursor-pointer'
                          }`}
                        >
                          <span
                            className={`h-2.5 w-2.5 rounded-full ${
                              isRequired ? 'bg-white' : 'bg-slate-400'
                            }`}
                          />
                          {isRequired ? 'Required' : 'Optional'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="text-xs text-slate-500 dark:text-fuchsia-200/70">
                Note: To prevent blank spam submissions, customers must still provide at least one contact detail (Name, Phone, or Email).
              </p>
            </div>

            {/* Section 2: Schedule, Address & Notes */}
            <div className="space-y-3">
              <h3 className="font-display text-base font-bold text-[#EC4899] dark:text-[#F472B6]">
                Schedule, Address &amp; Access Questions
              </h3>
              <div className="divide-y divide-fuchsia-100 dark:divide-fuchsia-900/50 rounded-2xl border border-fuchsia-200/80 dark:border-fuchsia-900/70 bg-[#FDFBFF] dark:bg-[#100920]">
                {(
                  [
                    {
                      label: 'Street Address (Alberta Autocomplete)',
                      desc: 'Google Places address input with automatic postal code and area fill.',
                      visibleKey: 'streetAddressVisible',
                      requiredKey: 'streetAddressRequired',
                    },
                    {
                      label: 'Postal Code',
                      desc: 'Alberta postal code (e.g. T5J 0N3).',
                      visibleKey: 'postalCodeVisible',
                      requiredKey: 'postalCodeRequired',
                    },
                    {
                      label: 'Preferred Date',
                      desc: 'Calendar date picker for requested cleaning day.',
                      visibleKey: 'preferredDateVisible',
                      requiredKey: 'preferredDateRequired',
                    },
                    {
                      label: 'Arrival Window',
                      desc: 'Morning, Afternoon, or Flexible arrival selector.',
                      visibleKey: 'arrivalWindowVisible',
                      requiredKey: 'arrivalWindowRequired',
                    },
                    {
                      label: 'Entry Instructions',
                      desc: 'How the cleaning crew enters (Home, Smart Lock, Lockbox, Concierge).',
                      visibleKey: 'entryMethodVisible',
                      requiredKey: 'entryMethodRequired',
                    },
                    {
                      label: 'Special Notes / Requests',
                      desc: 'Free-text box for pets, parking instructions, or priority rooms.',
                      visibleKey: 'notesVisible',
                      requiredKey: 'notesRequired',
                    },
                  ] as const
                ).map((item) => {
                  const isVisible = bookingSettings[item.visibleKey];
                  const isRequired = isVisible && bookingSettings[item.requiredKey];
                  return (
                    <div
                      key={item.visibleKey}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="font-semibold text-sm text-[#1A0B2E] dark:text-white">
                          {item.label}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-fuchsia-200/70">
                          {item.desc}
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isVisible}
                          onClick={() =>
                            updateSettingToggle(item.visibleKey, !isVisible, item.requiredKey)
                          }
                          className={`inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                            isVisible
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          <span
                            className={`h-2.5 w-2.5 rounded-full ${
                              isVisible ? 'bg-white' : 'bg-slate-400'
                            }`}
                          />
                          {isVisible ? 'Shown' : 'Hidden'}
                        </button>
                        <button
                          type="button"
                          role="switch"
                          disabled={!isVisible}
                          aria-checked={isRequired}
                          onClick={() =>
                            updateSettingToggle(item.requiredKey, !bookingSettings[item.requiredKey])
                          }
                          className={`inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                            !isVisible
                              ? 'opacity-40 cursor-not-allowed bg-slate-200 dark:bg-slate-800 text-slate-500'
                              : isRequired
                                ? 'bg-gradient-to-r from-[#7C3AED] to-[#EC4899] text-white cursor-pointer'
                                : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 cursor-pointer'
                          }`}
                        >
                          <span
                            className={`h-2.5 w-2.5 rounded-full ${
                              isRequired ? 'bg-white' : 'bg-slate-400'
                            }`}
                          />
                          {isRequired ? 'Required' : 'Optional'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Section 3: Whole Form Steps */}
            <div className="space-y-3">
              <h3 className="font-display text-base font-bold text-[#06B6D4] dark:text-[#22D3EE]">
                Optional Form Sections
              </h3>
              <div className="divide-y divide-fuchsia-100 dark:divide-fuchsia-900/50 rounded-2xl border border-fuchsia-200/80 dark:border-fuchsia-900/70 bg-[#FDFBFF] dark:bg-[#100920]">
                {(
                  [
                    {
                      label: 'Home & Property Details Step',
                      desc: 'Property type, bedrooms, bathrooms, and approximate square footage.',
                      visibleKey: 'propertyDetailsVisible',
                    },
                    {
                      label: 'Extra Care Add-Ons Step',
                      desc: 'Selectable add-ons like Inside Oven, Inside Fridge, Interior Windows, and Pet Hair.',
                      visibleKey: 'addOnsVisible',
                    },
                  ] as const
                ).map((item) => {
                  const isVisible = bookingSettings[item.visibleKey];
                  return (
                    <div
                      key={item.visibleKey}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="font-semibold text-sm text-[#1A0B2E] dark:text-white">
                          {item.label}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-fuchsia-200/70">
                          {item.desc}
                        </p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isVisible}
                        onClick={() => updateSettingToggle(item.visibleKey, !isVisible)}
                        className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer shrink-0 ${
                          isVisible
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${
                            isVisible ? 'bg-white' : 'bg-slate-400'
                          }`}
                        />
                        {isVisible ? 'Shown on /booking' : 'Hidden'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: GOOGLE DRIVE, SHEETS, PICKER & REBUILD ZIP */}
      {activeTab === 'workspace' && (
        <div className="space-y-6">
          {workspaceBusy && (
            <div className="flex items-center gap-2 rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-950/50 px-4 py-3 text-sm text-[#6D28D9] dark:text-[#C4B5FD]">
              <Loader2 className="h-4 w-4 animate-spin" />
              {workspaceBusy}
            </div>
          )}
          {workspaceStatus && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {workspaceStatus}
            </div>
          )}
          {workspaceError && (
            <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
              {workspaceError}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Google Drive Card */}
            <div className="rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] p-6 space-y-4">
              <div className="flex items-center gap-2">
                <FolderOpen className="h-5 w-5 text-[#6D28D9]" />
                <h2 className="font-display text-lg font-bold text-[#1A0B2E] dark:text-white">
                  Google Drive & Picker
                </h2>
              </div>
              <p className="text-xs text-slate-600 dark:text-purple-200/80 leading-relaxed">
                Link your Tidyups operations folder, browse files via Google Picker, or list recent Drive assets.
              </p>
              {workspace?.driveFolderName && (
                <div className="rounded-xl bg-purple-50/70 dark:bg-[#100920] p-3 text-xs">
                  <span className="text-slate-500 block">Linked Folder</span>
                  <a
                    href={workspace.driveFolderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#6D28D9] dark:text-[#C4B5FD] hover:underline"
                  >
                    {workspace.driveFolderName}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => void handlePickDriveItem('folders')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] px-4 py-2.5 text-xs font-semibold text-white cursor-pointer"
                >
                  <FolderOpen className="h-3.5 w-3.5" />
                  Pick Folder (Google Picker)
                </button>
                <button
                  type="button"
                  onClick={requestCreateDriveFolder}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-purple-200 dark:border-purple-800 px-4 py-2.5 text-xs font-semibold text-[#1A0B2E] dark:text-white cursor-pointer"
                >
                  <FolderPlus className="h-3.5 w-3.5 text-[#6D28D9]" />
                  Create New Operations Folder
                </button>
                <button
                  type="button"
                  onClick={() => void handlePickDriveItem('files')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-purple-200 dark:border-purple-800 px-4 py-2.5 text-xs font-semibold text-[#1A0B2E] dark:text-white cursor-pointer"
                >
                  Pin File via Google Picker
                </button>
                <button
                  type="button"
                  onClick={() => void handleRefreshDrive()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-purple-200 dark:border-purple-800 px-4 py-2 text-xs font-medium text-slate-600 dark:text-purple-200 cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  List Drive Files
                </button>
              </div>
            </div>

            {/* Google Sheets Card */}
            <div className="rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] p-6 space-y-4">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="h-5 w-5 text-emerald-600" />
                <h2 className="font-display text-lg font-bold text-[#1A0B2E] dark:text-white">
                  Google Sheets Sync
                </h2>
              </div>
              <p className="text-xs text-slate-600 dark:text-fuchsia-100/80 leading-relaxed">
                Create or pick a Bright Color-Themed Master Sheet (electric purple, hot pink &amp; cyan tabs, bold colored headers, and alternating pastel rows) and sync live Firestore Bookings, Contacts, and Support Tickets in one click.
              </p>
              {workspace?.masterSheetName && (
                <div className="rounded-xl bg-emerald-50/70 dark:bg-[#100920] p-3 text-xs space-y-1">
                  <span className="text-slate-500 block">Linked Master Sheet</span>
                  <a
                    href={workspace.masterSheetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
                  >
                    {workspace.masterSheetName}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  {workspace.lastSyncIso && (
                    <span className="block font-mono text-[11px] text-slate-500">
                      Last sync: {new Date(workspace.lastSyncIso).toLocaleString()}
                    </span>
                  )}
                </div>
              )}
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={requestCreateMasterSheet}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white cursor-pointer"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" />
                  Create Color-Tab Master Sheet
                </button>
                <button
                  type="button"
                  onClick={() => void handlePickDriveItem('sheets')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-purple-200 dark:border-purple-800 px-4 py-2.5 text-xs font-semibold text-[#1A0B2E] dark:text-white cursor-pointer"
                >
                  Select Existing Sheet (Picker)
                </button>
                <button
                  type="button"
                  onClick={requestSyncToSheet}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1A0B2E] dark:bg-purple-700 hover:opacity-90 px-4 py-2.5 text-xs font-semibold text-white cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Sync Live Data to Sheet
                </button>
              </div>
            </div>

            {/* Standalone ZIP Export Card */}
            <div className="rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Archive className="h-5 w-5 text-[#EC4899]" />
                <h2 className="font-display text-lg font-bold text-[#1A0B2E] dark:text-white">
                  Standalone tidyups.ca ZIP
                </h2>
              </div>
              <p className="text-xs text-slate-600 dark:text-purple-200/80 leading-relaxed">
                Export the complete Cloud Run–ready codebase pre-configured for tidyups.ca, app.tidyups.ca, pre.tidyups.ca, and hub.tidyups.ca.
              </p>
              {workspace?.lastZipFileName && (
                <div className="rounded-xl bg-pink-50/70 dark:bg-[#100920] p-3 text-xs">
                  <span className="text-slate-500 block">Latest Drive Backup</span>
                  <a
                    href={workspace.lastZipFileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#EC4899] hover:underline"
                  >
                    {workspace.lastZipFileName}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => void handleDownloadZip(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#EC4899] hover:bg-[#DB2777] px-4 py-2.5 text-xs font-semibold text-white cursor-pointer"
                >
                  <Archive className="h-3.5 w-3.5" />
                  Download Rebuild ZIP
                </button>
                <button
                  type="button"
                  onClick={() => void handleDownloadZip(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-purple-200 dark:border-purple-800 px-4 py-2.5 text-xs font-semibold text-[#1A0B2E] dark:text-white cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5 text-[#EC4899]" />
                  Backup ZIP to Google Drive
                </button>
              </div>
            </div>
          </div>

          {/* Drive File Browser */}
          {driveFiles.length > 0 && (
            <div className="rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] p-6 space-y-3">
              <h3 className="font-display text-base font-bold text-[#1A0B2E] dark:text-white">
                Google Drive Files ({driveFiles.length})
              </h3>
              <ul className="divide-y divide-purple-50 dark:divide-purple-900/50 text-sm">
                {driveFiles.map((f) => (
                  <li key={f.id} className="py-2.5 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="font-medium text-[#1A0B2E] dark:text-white truncate">{f.name}</div>
                      <div className="text-xs text-slate-500 font-mono truncate">{f.mimeType}</div>
                    </div>
                    {f.webViewLink && (
                      <a
                        href={f.webViewLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#6D28D9] dark:text-[#C4B5FD] hover:underline"
                      >
                        Open
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: OWNER QUICK LINKS */}
      {activeTab === 'links' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleAddLink}
            className="lg:col-span-5 rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-[#1A0B2E] dark:text-white flex items-center gap-2">
              <Plus className="h-4 w-4 text-[#6D28D9]" />
              Add Quick-Launch Link
            </h2>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1">
                Title
              </label>
              <input
                type="text"
                required
                value={linkTitle}
                onChange={(e) => setLinkTitle(e.target.value)}
                placeholder="Google Search Console"
                className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1">
                URL (https://... or /path)
              </label>
              <input
                type="text"
                required
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://search.google.com/search-console"
                className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3.5 py-2 text-sm font-mono"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1">
                  Category
                </label>
                <select
                  value={linkCategory}
                  onChange={(e) => setLinkCategory(e.target.value as OwnerLinkCategory)}
                  className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3 py-2 text-xs"
                >
                  <option value="Booking & Dispatch">Booking & Dispatch</option>
                  <option value="Website & SEO">Website & SEO</option>
                  <option value="Google Drive & Sheets">Google Drive & Sheets</option>
                  <option value="Marketing & Reviews">Marketing & Reviews</option>
                  <option value="Operations">Operations</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1">
                  Accent
                </label>
                <select
                  value={linkAccent}
                  onChange={(e) => setLinkAccent(e.target.value as OwnerLinkAccent)}
                  className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3 py-2 text-xs"
                >
                  <option value="purple">Purple</option>
                  <option value="pink">Pink</option>
                  <option value="emerald">Emerald</option>
                  <option value="blue">Blue</option>
                  <option value="amber">Amber</option>
                  <option value="teal">Teal</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-purple-200 mb-1">
                Short Note
              </label>
              <input
                type="text"
                value={linkDesc}
                onChange={(e) => setLinkDesc(e.target.value)}
                placeholder="Optional description..."
                className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3.5 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] py-2.5 text-sm font-semibold text-white cursor-pointer"
            >
              Save Link
            </button>
          </form>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {links.length === 0 ? (
              <div className="sm:col-span-2 rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] p-8 text-center text-sm text-slate-500">
                Pin your favourite Tidyups dashboards, Google Business Profile, or dispatch tools here.
              </div>
            ) : (
              links.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] p-5 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                      <span>{item.category}</span>
                      <button
                        type="button"
                        onClick={() => void deleteOwnerLink(item.id)}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        aria-label="Remove link"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <h3 className="font-display text-base font-bold text-[#1A0B2E] dark:text-white flex items-center gap-1.5">
                      <Link2 className="h-4 w-4 text-[#6D28D9]" />
                      {item.title}
                    </h3>
                    {item.description && (
                      <p className="text-xs text-slate-600 dark:text-purple-200/80 mt-1">
                        {item.description}
                      </p>
                    )}
                  </div>
                  <a
                    href={item.url}
                    target={item.url.startsWith('http') ? '_blank' : undefined}
                    rel={item.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#6D28D9] dark:text-[#C4B5FD] hover:underline"
                  >
                    Launch Tool <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 4: PRIVATE AI QUOTE ESTIMATOR */}
      {activeTab === 'estimator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleRunAiQuote}
            className="lg:col-span-6 rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] p-6 space-y-4"
          >
            <div className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-[#6D28D9]" />
              <h2 className="font-display text-xl font-bold text-[#1A0B2E] dark:text-white">
                Private Gemini AI Quote Estimator
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold mb-1">Service</label>
                <select
                  value={qServiceType}
                  onChange={(e) => setQServiceType(e.target.value)}
                  className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3 py-2 text-sm"
                >
                  {SERVICES.map((s) => (
                    <option key={s.slug} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Property Type</label>
                <select
                  value={qPropertyType}
                  onChange={(e) => setQPropertyType(e.target.value)}
                  className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3 py-2 text-sm"
                >
                  <option>Detached Home</option>
                  <option>Townhouse / Duplex</option>
                  <option>Condo / Apartment</option>
                  <option>Commercial Office</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Beds</label>
                <input
                  type="number"
                  value={qBedrooms}
                  onChange={(e) => setQBedrooms(Number(e.target.value))}
                  className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Baths</label>
                <input
                  type="number"
                  step={0.5}
                  value={qBathrooms}
                  onChange={(e) => setQBathrooms(Number(e.target.value))}
                  className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Sq Ft</label>
                <input
                  type="number"
                  value={qSqft}
                  onChange={(e) => setQSqft(Number(e.target.value))}
                  className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3 py-2 text-sm tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Condition</label>
                <select
                  value={qCondition}
                  onChange={(e) => setQCondition(e.target.value)}
                  className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3 py-2 text-xs"
                >
                  <option>Well maintained</option>
                  <option>Average buildup</option>
                  <option>Heavy buildup / overdue</option>
                  <option>Post-renovation dust</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Frequency</label>
                <select
                  value={qFrequency}
                  onChange={(e) => setQFrequency(e.target.value)}
                  className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3 py-2 text-xs"
                >
                  <option>One-time</option>
                  <option>Weekly</option>
                  <option>Bi-weekly</option>
                  <option>Monthly</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Area</label>
                <select
                  value={qArea}
                  onChange={(e) => setQArea(e.target.value)}
                  className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3 py-2 text-xs"
                >
                  {LOCATIONS.map((l) => (
                    <option key={l.slug} value={l.city}>
                      {l.city}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={qHasPets}
                onChange={(e) => setQHasPets(e.target.checked)}
                className="rounded border-purple-300"
              />
              Pets in home (prioritize HEPA hair extraction)
            </label>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Optional Room Photo (for visual surface inspection)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="block w-full text-xs text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-purple-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#6D28D9]"
              />
              {qPhotoName && <p className="mt-1 text-xs text-emerald-600">Attached: {qPhotoName}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Inspector Notes</label>
              <textarea
                rows={2}
                value={qNotes}
                onChange={(e) => setQNotes(e.target.value)}
                placeholder="Specific trouble areas, oven carbon, glass railings..."
                className="w-full rounded-xl border border-purple-200 dark:border-purple-800/70 bg-white dark:bg-[#130C24] px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={qLoading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-60 py-3 text-sm font-semibold text-white cursor-pointer"
            >
              {qLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Calculate Edmonton CAD Quote
            </button>
            {qError && <p className="text-xs text-rose-600">{qError}</p>}
          </form>

          <div className="lg:col-span-6 rounded-2xl border border-purple-100 dark:border-purple-900/60 bg-white dark:bg-[#140D26] p-6 space-y-5">
            {!qResult ? (
              <div className="py-16 text-center text-sm text-slate-500 dark:text-purple-300/75">
                Configure a job on the left (optionally attach a client room photo) to generate a structured Edmonton CAD estimate and room checklist.
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-purple-100 dark:border-purple-900/60 pb-4">
                  <div>
                    <div className="text-xs font-semibold text-[#6D28D9] dark:text-[#C4B5FD]">
                      {qResult.recommendedTier}
                    </div>
                    <div className="font-mono text-3xl font-bold text-[#1A0B2E] dark:text-white tabular-nums mt-1">
                      ${qResult.priceLowCad} – ${qResult.priceHighCad} CAD
                    </div>
                  </div>
                  <div className="text-right text-xs text-slate-600 dark:text-purple-200/80">
                    <div>{qResult.estimatedHours}</div>
                    <div>{qResult.recommendedCrewSize} cleaner(s)</div>
                  </div>
                </div>

                {qResult.photoObservation && (
                  <div className="rounded-xl bg-purple-50/70 dark:bg-[#100920] p-3.5 text-xs text-slate-700 dark:text-purple-100">
                    <strong>Photo Inspection:</strong> {qResult.photoObservation}
                  </div>
                )}

                <div className="space-y-3">
                  {qResult.roomChecklist.map((zone) => (
                    <div key={zone.zone} className="text-xs">
                      <div className="font-semibold text-[#1A0B2E] dark:text-white mb-1">{zone.zone}</div>
                      <ul className="list-disc pl-4 space-y-0.5 text-slate-600 dark:text-purple-200/80">
                        {zone.tasks.map((task, idx) => (
                          <li key={idx}>{task}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                <div className="text-xs text-slate-500 dark:text-purple-300/75 border-t border-purple-100 dark:border-purple-900/60 pt-3 space-y-1">
                  <p><strong>Savings Note:</strong> {qResult.frequencySavingsNote}</p>
                  <p><strong>Eco Protocol:</strong> {qResult.ecoProductNote}</p>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Mandatory Explicit Confirmation Modal for Workspace Mutations & Deletes */}
      {pendingConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="max-w-md w-full rounded-2xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#160F29] p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  pendingConfirm.isDestructive
                    ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-600'
                    : 'bg-purple-50 dark:bg-purple-950/60 text-[#6D28D9]'
                }`}
              >
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-[#1A0B2E] dark:text-white">
                  {pendingConfirm.title}
                </h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-purple-200/80 leading-relaxed">
                  {pendingConfirm.description}
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={confirmRunning}
                onClick={() => setPendingConfirm(null)}
                className="rounded-xl border border-purple-200 dark:border-purple-800 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-purple-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={confirmRunning}
                onClick={() => void runConfirmedAction()}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white cursor-pointer ${
                  pendingConfirm.isDestructive
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-[#6D28D9] hover:bg-[#5B21B6]'
                }`}
              >
                {confirmRunning && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {pendingConfirm.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
