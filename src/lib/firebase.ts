import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

export const OWNER_EMAIL = 'cleaningserviceyeg@gmail.com';

export const WORKSPACE_SCOPES = [
  'https://www.googleapis.com/auth/drive',
  'https://www.googleapis.com/auth/drive.activity',
  'https://www.googleapis.com/auth/drive.activity.readonly',
  'https://www.googleapis.com/auth/drive.appdata',
  'https://www.googleapis.com/auth/drive.apps.readonly',
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/drive.install',
  'https://www.googleapis.com/auth/drive.meet.readonly',
  'https://www.googleapis.com/auth/drive.metadata',
  'https://www.googleapis.com/auth/drive.metadata.readonly',
  'https://www.googleapis.com/auth/drive.photos.readonly',
  'https://www.googleapis.com/auth/drive.readonly',
  'https://www.googleapis.com/auth/drive.scripts',
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/spreadsheets.readonly',
] as const;

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

// In-memory OAuth access token cache (never stored in localStorage/sessionStorage)
let isSigningIn = false;
let cachedAccessToken: string | null = null;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData.map((provider) => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export function createGoogleProvider(): GoogleAuthProvider {
  const provider = new GoogleAuthProvider();
  for (const scope of WORKSPACE_SCOPES) {
    provider.addScope(scope);
  }
  provider.setCustomParameters({
    prompt: 'select_account',
  });
  return provider;
}

export function initAuth(
  onAuthSuccess?: (user: User, token: string | null) => void,
  onAuthFailure?: () => void
): Unsubscribe {
  return onAuthStateChanged(auth, (user) => {
    if (user) {
      if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
    } else if (!isSigningIn) {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
}

export async function googleSignIn(): Promise<{ user: User; accessToken: string } | null> {
  try {
    isSigningIn = true;
    const provider = createGoogleProvider();
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    const accessToken = credential?.accessToken ?? '';
    cachedAccessToken = accessToken || null;
    return { user: result.user, accessToken };
  } finally {
    isSigningIn = false;
  }
}

export function getAccessToken(): string | null {
  return cachedAccessToken;
}

export async function logout(): Promise<void> {
  cachedAccessToken = null;
  await signOut(auth);
}

export function isVerifiedOwner(user: User | null): boolean {
  if (!user || !user.email) return false;
  return Boolean(user.emailVerified) && user.email.toLowerCase() === OWNER_EMAIL;
}

// ===============================================================
// Defensive Sanitization & Firestore Entity Types
// ===============================================================

function clampStr(value: string | undefined, maxLen: number): string {
  return (value ?? '').trim().slice(0, maxLen);
}

function cleanCode(value: string, fallbackPrefix: string): string {
  const cleaned = value.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 32);
  if (cleaned.length >= 4) return cleaned;
  return `${fallbackPrefix}-${Math.floor(100000 + Math.random() * 900000)}`;
}

export interface BookingFormSettings {
  voiceAssistantVisible: boolean;
  frequencyVisible: boolean;
  areaVisible: boolean;
  firstNameVisible: boolean;
  firstNameRequired: boolean;
  lastNameVisible: boolean;
  lastNameRequired: boolean;
  fullNameVisible: boolean;
  fullNameRequired: boolean;
  phoneVisible: boolean;
  phoneRequired: boolean;
  emailVisible: boolean;
  emailRequired: boolean;
  streetAddressVisible: boolean;
  streetAddressRequired: boolean;
  postalCodeVisible: boolean;
  postalCodeRequired: boolean;
  preferredDateVisible: boolean;
  preferredDateRequired: boolean;
  arrivalWindowVisible: boolean;
  arrivalWindowRequired: boolean;
  entryMethodVisible: boolean;
  entryMethodRequired: boolean;
  notesVisible: boolean;
  notesRequired: boolean;
  propertyDetailsVisible: boolean;
  addOnsVisible: boolean;
  hiddenAnswerOptions: string[];
}

export const DEFAULT_BOOKING_FORM_SETTINGS: BookingFormSettings = {
  voiceAssistantVisible: true,
  frequencyVisible: true,
  areaVisible: true,
  firstNameVisible: true,
  firstNameRequired: true,
  lastNameVisible: true,
  lastNameRequired: false,
  fullNameVisible: true,
  fullNameRequired: true,
  phoneVisible: true,
  phoneRequired: true,
  emailVisible: true,
  emailRequired: false, // Optional by default so customers without email can still book
  streetAddressVisible: true,
  streetAddressRequired: false,
  postalCodeVisible: true,
  postalCodeRequired: false,
  preferredDateVisible: true,
  preferredDateRequired: false,
  arrivalWindowVisible: true,
  arrivalWindowRequired: false,
  entryMethodVisible: true,
  entryMethodRequired: false,
  notesVisible: true,
  notesRequired: false,
  propertyDetailsVisible: true,
  addOnsVisible: true,
  hiddenAnswerOptions: [],
};

export interface BookingDoc {
  id: string;
  confirmationCode: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  area: string;
  service: string;
  preferredDate?: string;
  arrivalWindow?: string;
  frequency?: string;
  propertyType?: string;
  bedrooms?: number;
  bathrooms?: number;
  sqftBand?: string;
  streetAddress?: string;
  postalCode?: string;
  entryMethod?: string;
  addOns?: string[];
  estimatedTotalCad?: number;
  notes?: string;
  status: 'new' | 'confirmed' | 'completed' | 'cancelled';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ContactMessageDoc {
  id: string;
  referenceId: string;
  fullName: string;
  email: string;
  phone?: string;
  area?: string;
  topic: string;
  message: string;
  status: 'new' | 'replied' | 'archived';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface SupportTicketDoc {
  id: string;
  ticketId: string;
  fullName: string;
  email: string;
  phone?: string;
  bookingRef?: string;
  category: string;
  details: string;
  status: 'open' | 'in_progress' | 'resolved';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type OwnerLinkCategory =
  | 'Booking & Dispatch'
  | 'Website & SEO'
  | 'Google Drive & Sheets'
  | 'Marketing & Reviews'
  | 'Operations';

export type OwnerLinkAccent = 'purple' | 'pink' | 'emerald' | 'blue' | 'amber' | 'teal';

export interface OwnerLinkDoc {
  id: string;
  ownerUid: string;
  title: string;
  url: string;
  category: OwnerLinkCategory;
  accentColor: OwnerLinkAccent;
  description?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface OwnerWorkspaceDoc {
  ownerUid: string;
  driveFolderId?: string;
  driveFolderName?: string;
  driveFolderUrl?: string;
  masterSheetId?: string;
  masterSheetName?: string;
  masterSheetUrl?: string;
  lastZipFileId?: string;
  lastZipFileName?: string;
  lastZipFileUrl?: string;
  lastSyncIso?: string;
  pinnedDriveFileIds?: string[];
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export async function saveBookingToFirestore(input: {
  confirmationCode: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  area: string;
  service: string;
  preferredDate?: string;
  arrivalWindow?: string;
  frequency?: string;
  propertyType?: string;
  bedrooms?: number;
  bathrooms?: number;
  sqftBand?: string;
  streetAddress?: string;
  postalCode?: string;
  entryMethod?: string;
  addOns?: string[];
  estimatedTotalCad?: number;
  notes?: string;
}): Promise<string> {
  const path = 'bookings';
  try {
    const cleanFirstName = clampStr(input.firstName, 60);
    const cleanLastName = clampStr(input.lastName, 60);
    const computedFullName = clampStr(
      [cleanFirstName, cleanLastName].filter(Boolean).join(' ') || input.fullName,
      120
    );
    const cleanEmail = clampStr(input.email, 160);
    const cleanPhone = clampStr(input.phone, 40);
    const payload: Record<string, unknown> = {
      confirmationCode: cleanCode(input.confirmationCode, 'TDU'),
      firstName: cleanFirstName,
      lastName: cleanLastName,
      fullName: computedFullName,
      email: cleanEmail,
      phone: cleanPhone,
      area: clampStr(input.area || 'Edmonton', 80),
      service: clampStr(input.service || 'Home Cleaning Services', 120),
      status: 'new',
      createdAt: serverTimestamp(),
    };
    if (input.preferredDate) payload.preferredDate = clampStr(input.preferredDate, 40);
    if (input.arrivalWindow) payload.arrivalWindow = clampStr(input.arrivalWindow, 60);
    if (input.frequency) payload.frequency = clampStr(input.frequency, 40);
    if (input.propertyType) payload.propertyType = clampStr(input.propertyType, 80);
    if (typeof input.bedrooms === 'number' && input.bedrooms >= 0 && input.bedrooms <= 20) {
      payload.bedrooms = input.bedrooms;
    }
    if (typeof input.bathrooms === 'number' && input.bathrooms >= 0 && input.bathrooms <= 20) {
      payload.bathrooms = input.bathrooms;
    }
    if (input.sqftBand) payload.sqftBand = clampStr(input.sqftBand, 60);
    if (input.streetAddress) payload.streetAddress = clampStr(input.streetAddress, 200);
    if (input.postalCode) payload.postalCode = clampStr(input.postalCode.toUpperCase(), 20);
    if (input.entryMethod) payload.entryMethod = clampStr(input.entryMethod, 80);
    if (Array.isArray(input.addOns) && input.addOns.length > 0) {
      payload.addOns = input.addOns.slice(0, 12).map((a) => clampStr(a, 120));
    }
    if (
      typeof input.estimatedTotalCad === 'number' &&
      input.estimatedTotalCad >= 0 &&
      input.estimatedTotalCad <= 50000
    ) {
      payload.estimatedTotalCad = Math.round(input.estimatedTotalCad);
    }
    if (input.notes) payload.notes = clampStr(input.notes, 1200);

    const ref = await addDoc(collection(db, path), payload);
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveContactMessageToFirestore(input: {
  referenceId: string;
  fullName: string;
  email: string;
  phone?: string;
  area?: string;
  topic: string;
  message: string;
}): Promise<string> {
  const path = 'contact_messages';
  try {
    const payload: Record<string, unknown> = {
      referenceId: cleanCode(input.referenceId, 'MSG'),
      fullName: clampStr(input.fullName, 120),
      email: clampStr(input.email, 160),
      topic: clampStr(input.topic || 'General Cleaning Inquiry', 120),
      message: clampStr(input.message, 2000),
      status: 'new',
      createdAt: serverTimestamp(),
    };
    if (input.phone) payload.phone = clampStr(input.phone, 40);
    if (input.area) payload.area = clampStr(input.area, 80);

    const ref = await addDoc(collection(db, path), payload);
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveSupportTicketToFirestore(input: {
  ticketId: string;
  fullName: string;
  email: string;
  phone?: string;
  bookingRef?: string;
  category: string;
  details: string;
}): Promise<string> {
  const path = 'support_tickets';
  try {
    const payload: Record<string, unknown> = {
      ticketId: cleanCode(input.ticketId, 'SUP'),
      fullName: clampStr(input.fullName, 120),
      email: clampStr(input.email, 160),
      category: clampStr(input.category || 'General Support Question', 120),
      details: clampStr(input.details, 2000),
      status: 'open',
      createdAt: serverTimestamp(),
    };
    if (input.phone) payload.phone = clampStr(input.phone, 40);
    if (input.bookingRef) payload.bookingRef = clampStr(input.bookingRef.toUpperCase(), 40);

    const ref = await addDoc(collection(db, path), payload);
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeOwnerCollections(callbacks: {
  onBookings: (items: BookingDoc[]) => void;
  onContacts: (items: ContactMessageDoc[]) => void;
  onTickets: (items: SupportTicketDoc[]) => void;
  onLinks: (items: OwnerLinkDoc[]) => void;
  onWorkspace: (docData: OwnerWorkspaceDoc | null) => void;
  onError?: (err: Error) => void;
}): Unsubscribe {
  const unsubs: Unsubscribe[] = [];

  const qBookings = query(collection(db, 'bookings'), orderBy('createdAt', 'desc'));
  unsubs.push(
    onSnapshot(
      qBookings,
      (snap) => {
        callbacks.onBookings(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BookingDoc, 'id'>) }))
        );
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'bookings');
        } catch (e) {
          callbacks.onError?.(e as Error);
        }
      }
    )
  );

  const qContacts = query(collection(db, 'contact_messages'), orderBy('createdAt', 'desc'));
  unsubs.push(
    onSnapshot(
      qContacts,
      (snap) => {
        callbacks.onContacts(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ContactMessageDoc, 'id'>) }))
        );
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'contact_messages');
        } catch (e) {
          callbacks.onError?.(e as Error);
        }
      }
    )
  );

  const qTickets = query(collection(db, 'support_tickets'), orderBy('createdAt', 'desc'));
  unsubs.push(
    onSnapshot(
      qTickets,
      (snap) => {
        callbacks.onTickets(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SupportTicketDoc, 'id'>) }))
        );
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'support_tickets');
        } catch (e) {
          callbacks.onError?.(e as Error);
        }
      }
    )
  );

  const qLinks = query(collection(db, 'owner_links'), orderBy('createdAt', 'desc'));
  unsubs.push(
    onSnapshot(
      qLinks,
      (snap) => {
        callbacks.onLinks(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OwnerLinkDoc, 'id'>) }))
        );
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'owner_links');
        } catch (e) {
          callbacks.onError?.(e as Error);
        }
      }
    )
  );

  const wsRef = doc(db, 'owner_workspace', 'primary');
  unsubs.push(
    onSnapshot(
      wsRef,
      (snap) => {
        callbacks.onWorkspace(snap.exists() ? (snap.data() as OwnerWorkspaceDoc) : null);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.GET, 'owner_workspace/primary');
        } catch (e) {
          callbacks.onError?.(e as Error);
        }
      }
    )
  );

  return () => {
    for (const u of unsubs) u();
  };
}

export async function updateBookingStatus(
  id: string,
  status: BookingDoc['status'],
  notes?: string
): Promise<void> {
  const path = `bookings/${id}`;
  try {
    const patch: Record<string, unknown> = { status, updatedAt: serverTimestamp() };
    if (typeof notes === 'string') patch.notes = clampStr(notes, 1200);
    await updateDoc(doc(db, 'bookings', id), patch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteBookingRecord(id: string): Promise<void> {
  const path = `bookings/${id}`;
  try {
    await deleteDoc(doc(db, 'bookings', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function updateContactStatus(
  id: string,
  status: ContactMessageDoc['status']
): Promise<void> {
  const path = `contact_messages/${id}`;
  try {
    await updateDoc(doc(db, 'contact_messages', id), { status, updatedAt: serverTimestamp() });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateTicketStatus(
  id: string,
  status: SupportTicketDoc['status']
): Promise<void> {
  const path = `support_tickets/${id}`;
  try {
    await updateDoc(doc(db, 'support_tickets', id), { status, updatedAt: serverTimestamp() });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createOwnerLink(input: {
  ownerUid: string;
  title: string;
  url: string;
  category: OwnerLinkCategory;
  accentColor: OwnerLinkAccent;
  description?: string;
}): Promise<string> {
  const path = 'owner_links';
  try {
    const cleanUrl = clampStr(input.url, 500);
    const validUrl =
      cleanUrl.startsWith('https://') || cleanUrl.startsWith('/') ? cleanUrl : `https://${cleanUrl}`;
    const payload: Record<string, unknown> = {
      ownerUid: input.ownerUid,
      title: clampStr(input.title, 100),
      url: validUrl,
      category: input.category,
      accentColor: input.accentColor,
      createdAt: serverTimestamp(),
    };
    if (input.description) payload.description = clampStr(input.description, 240);
    const ref = await addDoc(collection(db, path), payload);
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteOwnerLink(id: string): Promise<void> {
  const path = `owner_links/${id}`;
  try {
    await deleteDoc(doc(db, 'owner_links', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveWorkspaceConfig(
  ownerUid: string,
  patch: Partial<
    Pick<
      OwnerWorkspaceDoc,
      | 'driveFolderId'
      | 'driveFolderName'
      | 'driveFolderUrl'
      | 'masterSheetId'
      | 'masterSheetName'
      | 'masterSheetUrl'
      | 'lastZipFileId'
      | 'lastZipFileName'
      | 'lastZipFileUrl'
      | 'lastSyncIso'
      | 'pinnedDriveFileIds'
    >
  >
): Promise<void> {
  const path = 'owner_workspace/primary';
  const ref = doc(db, 'owner_workspace', 'primary');
  try {
    const existing = await getDoc(ref);
    const sanitized: Record<string, unknown> = {};
    if (patch.driveFolderId !== undefined) sanitized.driveFolderId = clampStr(patch.driveFolderId, 128);
    if (patch.driveFolderName !== undefined) sanitized.driveFolderName = clampStr(patch.driveFolderName, 160);
    if (patch.driveFolderUrl !== undefined) sanitized.driveFolderUrl = clampStr(patch.driveFolderUrl, 300);
    if (patch.masterSheetId !== undefined) sanitized.masterSheetId = clampStr(patch.masterSheetId, 128);
    if (patch.masterSheetName !== undefined) sanitized.masterSheetName = clampStr(patch.masterSheetName, 160);
    if (patch.masterSheetUrl !== undefined) sanitized.masterSheetUrl = clampStr(patch.masterSheetUrl, 300);
    if (patch.lastZipFileId !== undefined) sanitized.lastZipFileId = clampStr(patch.lastZipFileId, 128);
    if (patch.lastZipFileName !== undefined) sanitized.lastZipFileName = clampStr(patch.lastZipFileName, 160);
    if (patch.lastZipFileUrl !== undefined) sanitized.lastZipFileUrl = clampStr(patch.lastZipFileUrl, 300);
    if (patch.lastSyncIso !== undefined) sanitized.lastSyncIso = clampStr(patch.lastSyncIso, 64);
    if (Array.isArray(patch.pinnedDriveFileIds)) {
      sanitized.pinnedDriveFileIds = patch.pinnedDriveFileIds.slice(0, 20).map((s) => clampStr(s, 120));
    }

    if (existing.exists()) {
      await updateDoc(ref, {
        ...sanitized,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerUid,
        ...sanitized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

function normalizeBookingFormSettings(raw?: Partial<BookingFormSettings> | null): BookingFormSettings {
  const rawHidden = Array.isArray(raw?.hiddenAnswerOptions)
    ? raw.hiddenAnswerOptions
        .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
        .slice(0, 40)
        .map((x) => clampStr(x, 120))
    : DEFAULT_BOOKING_FORM_SETTINGS.hiddenAnswerOptions;

  return {
    voiceAssistantVisible:
      typeof raw?.voiceAssistantVisible === 'boolean'
        ? raw.voiceAssistantVisible
        : DEFAULT_BOOKING_FORM_SETTINGS.voiceAssistantVisible,
    frequencyVisible:
      typeof raw?.frequencyVisible === 'boolean'
        ? raw.frequencyVisible
        : DEFAULT_BOOKING_FORM_SETTINGS.frequencyVisible,
    areaVisible:
      typeof raw?.areaVisible === 'boolean'
        ? raw.areaVisible
        : DEFAULT_BOOKING_FORM_SETTINGS.areaVisible,
    firstNameVisible:
      typeof raw?.firstNameVisible === 'boolean'
        ? raw.firstNameVisible
        : typeof raw?.fullNameVisible === 'boolean'
          ? raw.fullNameVisible
          : DEFAULT_BOOKING_FORM_SETTINGS.firstNameVisible,
    firstNameRequired:
      typeof raw?.firstNameRequired === 'boolean'
        ? raw.firstNameRequired
        : typeof raw?.fullNameRequired === 'boolean'
          ? raw.fullNameRequired
          : DEFAULT_BOOKING_FORM_SETTINGS.firstNameRequired,
    lastNameVisible:
      typeof raw?.lastNameVisible === 'boolean'
        ? raw.lastNameVisible
        : typeof raw?.fullNameVisible === 'boolean'
          ? raw.fullNameVisible
          : DEFAULT_BOOKING_FORM_SETTINGS.lastNameVisible,
    lastNameRequired:
      typeof raw?.lastNameRequired === 'boolean'
        ? raw.lastNameRequired
        : typeof raw?.fullNameRequired === 'boolean'
          ? raw.fullNameRequired
          : DEFAULT_BOOKING_FORM_SETTINGS.lastNameRequired,
    fullNameVisible:
      typeof raw?.fullNameVisible === 'boolean'
        ? raw.fullNameVisible
        : DEFAULT_BOOKING_FORM_SETTINGS.fullNameVisible,
    fullNameRequired:
      typeof raw?.fullNameRequired === 'boolean'
        ? raw.fullNameRequired
        : DEFAULT_BOOKING_FORM_SETTINGS.fullNameRequired,
    phoneVisible:
      typeof raw?.phoneVisible === 'boolean'
        ? raw.phoneVisible
        : DEFAULT_BOOKING_FORM_SETTINGS.phoneVisible,
    phoneRequired:
      typeof raw?.phoneRequired === 'boolean'
        ? raw.phoneRequired
        : DEFAULT_BOOKING_FORM_SETTINGS.phoneRequired,
    emailVisible:
      typeof raw?.emailVisible === 'boolean'
        ? raw.emailVisible
        : DEFAULT_BOOKING_FORM_SETTINGS.emailVisible,
    emailRequired:
      typeof raw?.emailRequired === 'boolean'
        ? raw.emailRequired
        : DEFAULT_BOOKING_FORM_SETTINGS.emailRequired,
    streetAddressVisible:
      typeof raw?.streetAddressVisible === 'boolean'
        ? raw.streetAddressVisible
        : DEFAULT_BOOKING_FORM_SETTINGS.streetAddressVisible,
    streetAddressRequired:
      typeof raw?.streetAddressRequired === 'boolean'
        ? raw.streetAddressRequired
        : DEFAULT_BOOKING_FORM_SETTINGS.streetAddressRequired,
    postalCodeVisible:
      typeof raw?.postalCodeVisible === 'boolean'
        ? raw.postalCodeVisible
        : DEFAULT_BOOKING_FORM_SETTINGS.postalCodeVisible,
    postalCodeRequired:
      typeof raw?.postalCodeRequired === 'boolean'
        ? raw.postalCodeRequired
        : DEFAULT_BOOKING_FORM_SETTINGS.postalCodeRequired,
    preferredDateVisible:
      typeof raw?.preferredDateVisible === 'boolean'
        ? raw.preferredDateVisible
        : DEFAULT_BOOKING_FORM_SETTINGS.preferredDateVisible,
    preferredDateRequired:
      typeof raw?.preferredDateRequired === 'boolean'
        ? raw.preferredDateRequired
        : DEFAULT_BOOKING_FORM_SETTINGS.preferredDateRequired,
    arrivalWindowVisible:
      typeof raw?.arrivalWindowVisible === 'boolean'
        ? raw.arrivalWindowVisible
        : DEFAULT_BOOKING_FORM_SETTINGS.arrivalWindowVisible,
    arrivalWindowRequired:
      typeof raw?.arrivalWindowRequired === 'boolean'
        ? raw.arrivalWindowRequired
        : DEFAULT_BOOKING_FORM_SETTINGS.arrivalWindowRequired,
    entryMethodVisible:
      typeof raw?.entryMethodVisible === 'boolean'
        ? raw.entryMethodVisible
        : DEFAULT_BOOKING_FORM_SETTINGS.entryMethodVisible,
    entryMethodRequired:
      typeof raw?.entryMethodRequired === 'boolean'
        ? raw.entryMethodRequired
        : DEFAULT_BOOKING_FORM_SETTINGS.entryMethodRequired,
    notesVisible:
      typeof raw?.notesVisible === 'boolean'
        ? raw.notesVisible
        : DEFAULT_BOOKING_FORM_SETTINGS.notesVisible,
    notesRequired:
      typeof raw?.notesRequired === 'boolean'
        ? raw.notesRequired
        : DEFAULT_BOOKING_FORM_SETTINGS.notesRequired,
    propertyDetailsVisible:
      typeof raw?.propertyDetailsVisible === 'boolean'
        ? raw.propertyDetailsVisible
        : DEFAULT_BOOKING_FORM_SETTINGS.propertyDetailsVisible,
    addOnsVisible:
      typeof raw?.addOnsVisible === 'boolean'
        ? raw.addOnsVisible
        : DEFAULT_BOOKING_FORM_SETTINGS.addOnsVisible,
    hiddenAnswerOptions: rawHidden,
  };
}

export function subscribeBookingFormSettings(
  onSettings: (settings: BookingFormSettings) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const ref = doc(db, 'app_settings', 'booking_form');
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.exists()) {
        onSettings(normalizeBookingFormSettings(snap.data() as Partial<BookingFormSettings>));
      } else {
        onSettings({ ...DEFAULT_BOOKING_FORM_SETTINGS });
      }
    },
    (err) => {
      onSettings({ ...DEFAULT_BOOKING_FORM_SETTINGS });
      onError?.(err instanceof Error ? err : new Error(String(err)));
    }
  );
}

export async function saveBookingFormSettings(settings: BookingFormSettings): Promise<void> {
  const path = 'app_settings/booking_form';
  const ref = doc(db, 'app_settings', 'booking_form');
  const normalized = normalizeBookingFormSettings(settings);
  const firstNameRequired = normalized.firstNameVisible ? normalized.firstNameRequired : false;
  const lastNameRequired = normalized.lastNameVisible ? normalized.lastNameRequired : false;
  const fullNameVisible = normalized.firstNameVisible || normalized.lastNameVisible;
  const fullNameRequired = firstNameRequired || lastNameRequired;

  const sanitized: BookingFormSettings = {
    ...normalized,
    firstNameRequired,
    lastNameRequired,
    fullNameVisible,
    fullNameRequired,
    phoneRequired: normalized.phoneVisible ? normalized.phoneRequired : false,
    emailRequired: normalized.emailVisible ? normalized.emailRequired : false,
    streetAddressRequired: normalized.streetAddressVisible ? normalized.streetAddressRequired : false,
    postalCodeRequired: normalized.postalCodeVisible ? normalized.postalCodeRequired : false,
    preferredDateRequired: normalized.preferredDateVisible ? normalized.preferredDateRequired : false,
    arrivalWindowRequired: normalized.arrivalWindowVisible ? normalized.arrivalWindowRequired : false,
    entryMethodRequired: normalized.entryMethodVisible ? normalized.entryMethodRequired : false,
    notesRequired: normalized.notesVisible ? normalized.notesRequired : false,
  };
  try {
    await setDoc(ref, {
      ...sanitized,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
