import type { BookingDoc, ContactMessageDoc, SupportTicketDoc } from './firebase';

export interface DriveFileSummary {
  id: string;
  name: string;
  mimeType: string;
  webViewLink?: string;
  modifiedTime?: string;
  size?: string;
}

export interface PickedDriveFile {
  id: string;
  name: string;
  mimeType: string;
  url?: string;
}

interface PickerCallbackData {
  action: string;
  docs?: Array<{ id: string; name: string; mimeType: string; url?: string }>;
}

interface GooglePickerBuilderInstance {
  addView: (view: unknown) => GooglePickerBuilderInstance;
  setOAuthToken: (token: string) => GooglePickerBuilderInstance;
  setCallback: (cb: (data: PickerCallbackData) => void) => GooglePickerBuilderInstance;
  setOrigin: (origin: string) => GooglePickerBuilderInstance;
  setTitle: (title: string) => GooglePickerBuilderInstance;
  build: () => { setVisible: (visible: boolean) => void };
}

interface GapiWindow extends Window {
  gapi?: {
    load: (name: string, callback: () => void) => void;
  };
  google?: {
    picker?: {
      ViewId: {
        DOCS: string;
        SPREADSHEETS: string;
        FOLDERS: string;
      };
      Action: {
        PICKED: string;
        CANCEL: string;
      };
      DocsView: new (viewId?: string) => {
        setIncludeFolders: (val: boolean) => unknown;
        setSelectFolderEnabled: (val: boolean) => unknown;
      };
      PickerBuilder: new () => GooglePickerBuilderInstance;
    };
  };
}

export async function listDriveFiles(
  accessToken: string,
  folderId?: string
): Promise<DriveFileSummary[]> {
  const q = folderId
    ? `'${folderId}' in parents and trashed = false`
    : `trashed = false`;
  const params = new URLSearchParams({
    q,
    pageSize: '25',
    orderBy: 'modifiedTime desc',
    fields: 'files(id,name,mimeType,webViewLink,modifiedTime,size)',
  });

  const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Google Drive error (${res.status}): ${errText.slice(0, 180)}`);
  }
  const data = (await res.json()) as { files?: DriveFileSummary[] };
  return data.files ?? [];
}

export async function createDriveFolder(
  accessToken: string,
  name: string
): Promise<{ id: string; name: string; url: string }> {
  const res = await fetch(
    'https://www.googleapis.com/drive/v3/files?fields=id,name,webViewLink',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name,
        mimeType: 'application/vnd.google-apps.folder',
      }),
    }
  );
  if (!res.ok) {
    throw new Error(`Unable to create Drive folder (${res.status}).`);
  }
  const data = (await res.json()) as { id: string; name: string; webViewLink?: string };
  return {
    id: data.id,
    name: data.name,
    url: data.webViewLink || `https://drive.google.com/drive/folders/${data.id}`,
  };
}

export async function uploadBlobToDrive(
  accessToken: string,
  blob: Blob,
  fileName: string,
  mimeType: string,
  parentFolderId?: string
): Promise<{ id: string; name: string; url: string }> {
  const metadata: Record<string, unknown> = { name: fileName, mimeType };
  if (parentFolderId) {
    metadata.parents = [parentFolderId];
  }
  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
  form.append('file', blob, fileName);

  const res = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink',
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
      body: form,
    }
  );
  if (!res.ok) {
    throw new Error(`Drive upload failed (${res.status}).`);
  }
  const data = (await res.json()) as { id: string; name: string; webViewLink?: string };
  return {
    id: data.id,
    name: data.name,
    url: data.webViewLink || `https://drive.google.com/file/d/${data.id}/view`,
  };
}

export async function createColorTabMasterSheet(
  accessToken: string,
  title = 'Tidyups.ca Master Operations Ledger'
): Promise<{ id: string; name: string; url: string }> {
  const res = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: { title },
      sheets: [
        {
          properties: {
            title: 'Bookings',
            tabColorStyle: { rgbColor: { red: 0.43, green: 0.16, blue: 0.85 } },
            gridProperties: { frozenRowCount: 1 },
          },
        },
        {
          properties: {
            title: 'Contact Inquiries',
            tabColorStyle: { rgbColor: { red: 0.93, green: 0.28, blue: 0.6 } },
            gridProperties: { frozenRowCount: 1 },
          },
        },
        {
          properties: {
            title: 'Support Tickets',
            tabColorStyle: { rgbColor: { red: 0.06, green: 0.72, blue: 0.5 } },
            gridProperties: { frozenRowCount: 1 },
          },
        },
      ],
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Google Sheets creation failed (${res.status}): ${errText.slice(0, 180)}`);
  }
  const data = (await res.json()) as {
    spreadsheetId: string;
    spreadsheetUrl: string;
    properties?: { title?: string };
  };
  return {
    id: data.spreadsheetId,
    name: data.properties?.title || title,
    url: data.spreadsheetUrl,
  };
}

export async function getSpreadsheetTabNames(
  accessToken: string,
  spreadsheetId: string
): Promise<string[]> {
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}?fields=sheets.properties.title`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!res.ok) {
    throw new Error(`Unable to read spreadsheet metadata (${res.status}).`);
  }
  const data = (await res.json()) as {
    sheets?: Array<{ properties?: { title?: string } }>;
  };
  return (data.sheets ?? [])
    .map((s) => s.properties?.title)
    .filter((t): t is string => Boolean(t));
}

export async function syncOperationsToSheet(
  accessToken: string,
  spreadsheetId: string,
  bookings: BookingDoc[],
  contacts: ContactMessageDoc[],
  tickets: SupportTicketDoc[]
): Promise<{ updatedCells: number; syncedAtIso: string }> {
  const tabNames = await getSpreadsheetTabNames(accessToken, spreadsheetId);
  const bookingsTab = tabNames.find((t) => t.toLowerCase().includes('book')) || tabNames[0];
  const contactsTab = tabNames.find((t) => t.toLowerCase().includes('contact')) || tabNames[1];
  const ticketsTab = tabNames.find((t) => t.toLowerCase().includes('support') || t.toLowerCase().includes('ticket')) || tabNames[2];

  const dataRanges: Array<{ range: string; values: Array<Array<string | number>> }> = [];

  if (bookingsTab) {
    dataRanges.push({
      range: `'${bookingsTab}'!A1`,
      values: [
        [
          'Confirmation Code',
          'Status',
          'Customer Name',
          'Email',
          'Phone',
          'Service',
          'Area',
          'Preferred Date',
          'Arrival Window',
          'Frequency',
          'Property Type',
          'Street Address',
          'Postal Code',
          'Est. Total (CAD)',
          'Notes',
        ],
        ...bookings.map((b) => [
          b.confirmationCode,
          b.status,
          b.fullName,
          b.email,
          b.phone,
          b.service,
          b.area,
          b.preferredDate || '',
          b.arrivalWindow || '',
          b.frequency || '',
          b.propertyType || '',
          b.streetAddress || '',
          b.postalCode || '',
          b.estimatedTotalCad ?? '',
          b.notes || '',
        ]),
      ],
    });
  }

  if (contactsTab) {
    dataRanges.push({
      range: `'${contactsTab}'!A1`,
      values: [
        ['Reference ID', 'Status', 'Name', 'Email', 'Phone', 'Area', 'Topic', 'Message'],
        ...contacts.map((c) => [
          c.referenceId,
          c.status,
          c.fullName,
          c.email,
          c.phone || '',
          c.area || '',
          c.topic,
          c.message,
        ]),
      ],
    });
  }

  if (ticketsTab) {
    dataRanges.push({
      range: `'${ticketsTab}'!A1`,
      values: [
        ['Ticket ID', 'Status', 'Name', 'Email', 'Phone', 'Booking Ref', 'Category', 'Details'],
        ...tickets.map((t) => [
          t.ticketId,
          t.status,
          t.fullName,
          t.email,
          t.phone || '',
          t.bookingRef || '',
          t.category,
          t.details,
        ]),
      ],
    });
  }

  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        valueInputOption: 'USER_ENTERED',
        data: dataRanges,
      }),
    }
  );
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Sheets sync failed (${res.status}): ${errText.slice(0, 180)}`);
  }
  const json = (await res.json()) as { totalUpdatedCells?: number };
  return {
    updatedCells: json.totalUpdatedCells ?? 0,
    syncedAtIso: new Date().toISOString(),
  };
}

export async function openGooglePicker(
  accessToken: string,
  options: { mode: 'files' | 'folders' | 'sheets' } = { mode: 'files' }
): Promise<PickedDriveFile | null> {
  const win = window as GapiWindow;
  if (!win.gapi) {
    throw new Error('Google Picker script is still loading. Please try again in a moment.');
  }

  await new Promise<void>((resolve) => {
    win.gapi!.load('picker', () => resolve());
  });

  const pickerApi = win.google?.picker;
  if (!pickerApi) {
    throw new Error('Google Picker library failed to initialize.');
  }

  const pickerOrigin =
    window.location.ancestorOrigins && window.location.ancestorOrigins.length > 0
      ? window.location.ancestorOrigins[window.location.ancestorOrigins.length - 1]
      : window.location.origin;

  return new Promise<PickedDriveFile | null>((resolve) => {
    const builder = new pickerApi.PickerBuilder()
      .setOAuthToken(accessToken)
      .setOrigin(pickerOrigin);

    if (options.mode === 'folders') {
      const folderView = new pickerApi.DocsView(pickerApi.ViewId.FOLDERS);
      folderView.setIncludeFolders(true);
      folderView.setSelectFolderEnabled(true);
      builder.addView(folderView).setTitle('Select Tidyups Google Drive Folder');
    } else if (options.mode === 'sheets') {
      builder.addView(pickerApi.ViewId.SPREADSHEETS).setTitle('Select Operations Google Sheet');
    } else {
      builder.addView(pickerApi.ViewId.DOCS).setTitle('Select a Google Drive File to Pin');
    }

    const picker = builder
      .setCallback((data) => {
        if (data.action === pickerApi.Action.PICKED && data.docs && data.docs.length > 0) {
          const picked = data.docs[0];
          resolve({
            id: picked.id,
            name: picked.name,
            mimeType: picked.mimeType,
            url: picked.url,
          });
        } else if (data.action === pickerApi.Action.CANCEL) {
          resolve(null);
        }
      })
      .build();

    picker.setVisible(true);
  });
}
