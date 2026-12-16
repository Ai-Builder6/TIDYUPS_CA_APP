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
            sheetId: 101,
            title: 'Bookings',
            tabColorStyle: { rgbColor: { red: 0.58, green: 0.2, blue: 0.92 } }, // Electric Purple
            gridProperties: { frozenRowCount: 1 },
          },
        },
        {
          properties: {
            sheetId: 102,
            title: 'Contact Inquiries',
            tabColorStyle: { rgbColor: { red: 0.93, green: 0.28, blue: 0.6 } }, // Vibrant Hot Pink
            gridProperties: { frozenRowCount: 1 },
          },
        },
        {
          properties: {
            sheetId: 103,
            title: 'Support Tickets',
            tabColorStyle: { rgbColor: { red: 0.02, green: 0.71, blue: 0.83 } }, // Bright Cyan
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

  // Apply bright vibrant Tidyups header styling & colorful alternating row banding across all 3 tabs
  try {
    await applyVibrantSheetTheme(accessToken, data.spreadsheetId, [
      {
        sheetId: 101,
        colCount: 15,
        headerBg: { red: 0.58, green: 0.2, blue: 0.92 }, // Electric Purple
        bandA: { red: 0.99, green: 0.97, blue: 1.0 },
        bandB: { red: 0.95, green: 0.9, blue: 1.0 }, // Bright Lavender
      },
      {
        sheetId: 102,
        colCount: 8,
        headerBg: { red: 0.93, green: 0.28, blue: 0.6 }, // Hot Pink
        bandA: { red: 1.0, green: 0.98, blue: 0.99 },
        bandB: { red: 0.99, green: 0.9, blue: 0.95 }, // Bright Pink Tint
      },
      {
        sheetId: 103,
        colCount: 8,
        headerBg: { red: 0.02, green: 0.71, blue: 0.83 }, // Vibrant Cyan
        bandA: { red: 0.97, green: 1.0, blue: 1.0 },
        bandB: { red: 0.89, green: 0.97, blue: 0.99 }, // Bright Aqua Tint
      },
    ]);
  } catch (styleErr) {
    console.warn('[Sheets Vibrant Theme Warning]', styleErr);
  }

  return {
    id: data.spreadsheetId,
    name: data.properties?.title || title,
    url: data.spreadsheetUrl,
  };
}

interface RgbColor {
  red: number;
  green: number;
  blue: number;
}

async function applyVibrantSheetTheme(
  accessToken: string,
  spreadsheetId: string,
  configs: Array<{
    sheetId: number;
    colCount: number;
    headerBg: RgbColor;
    bandA: RgbColor;
    bandB: RgbColor;
  }>
): Promise<void> {
  const requests = configs.flatMap((cfg) => [
    {
      repeatCell: {
        range: {
          sheetId: cfg.sheetId,
          startRowIndex: 0,
          endRowIndex: 1,
          startColumnIndex: 0,
          endColumnIndex: cfg.colCount,
        },
        cell: {
          userEnteredFormat: {
            backgroundColor: cfg.headerBg,
            horizontalAlignment: 'LEFT',
            verticalAlignment: 'MIDDLE',
            textFormat: {
              foregroundColor: { red: 1, green: 1, blue: 1 },
              fontSize: 11,
              bold: true,
            },
          },
        },
        fields: 'userEnteredFormat(backgroundColor,textFormat,horizontalAlignment,verticalAlignment)',
      },
    },
    {
      updateDimensionProperties: {
        range: {
          sheetId: cfg.sheetId,
          dimension: 'ROWS',
          startIndex: 0,
          endIndex: 1,
        },
        properties: { pixelSize: 38 },
        fields: 'pixelSize',
      },
    },
    {
      addBanding: {
        bandedRange: {
          range: {
            sheetId: cfg.sheetId,
            startRowIndex: 0,
            endRowIndex: 500,
            startColumnIndex: 0,
            endColumnIndex: cfg.colCount,
          },
          rowProperties: {
            headerColor: cfg.headerBg,
            firstBandColor: cfg.bandA,
            secondBandColor: cfg.bandB,
          },
        },
      },
    },
    {
      autoResizeDimensions: {
        dimensions: {
          sheetId: cfg.sheetId,
          dimension: 'COLUMNS',
          startIndex: 0,
          endIndex: cfg.colCount,
        },
      },
    },
  ]);

  await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}:batchUpdate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ requests }),
  });
}

export async function getSpreadsheetTabs(
  accessToken: string,
  spreadsheetId: string
): Promise<Array<{ sheetId: number; title: string }>> {
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}?fields=sheets.properties(sheetId,title)`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!res.ok) {
    throw new Error(`Unable to read spreadsheet metadata (${res.status}).`);
  }
  const data = (await res.json()) as {
    sheets?: Array<{ properties?: { sheetId?: number; title?: string } }>;
  };
  return (data.sheets ?? [])
    .filter((s): s is { properties: { sheetId: number; title: string } } =>
      typeof s.properties?.sheetId === 'number' && Boolean(s.properties?.title)
    )
    .map((s) => ({ sheetId: s.properties.sheetId, title: s.properties.title }));
}

export async function syncOperationsToSheet(
  accessToken: string,
  spreadsheetId: string,
  bookings: BookingDoc[],
  contacts: ContactMessageDoc[],
  tickets: SupportTicketDoc[]
): Promise<{ updatedCells: number; syncedAtIso: string }> {
  const tabs = await getSpreadsheetTabs(accessToken, spreadsheetId);
  const bookingsTab = tabs.find((t) => t.title.toLowerCase().includes('book')) || tabs[0];
  const contactsTab = tabs.find((t) => t.title.toLowerCase().includes('contact')) || tabs[1];
  const ticketsTab =
    tabs.find(
      (t) => t.title.toLowerCase().includes('support') || t.title.toLowerCase().includes('ticket')
    ) || tabs[2];

  const dataRanges: Array<{ range: string; values: Array<Array<string | number>> }> = [];

  if (bookingsTab) {
    dataRanges.push({
      range: `'${bookingsTab.title}'!A1`,
      values: [
        [
          'Confirmation Code',
          'Status',
          'First Name',
          'Last Name',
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
          'Owner Quote (CAD)',
          'Notes',
        ],
        ...bookings.map((b) => {
          const fallbackParts = (b.fullName || '').trim().split(/\s+/).filter(Boolean);
          const first = b.firstName || fallbackParts[0] || '';
          const last =
            b.lastName || (fallbackParts.length > 1 ? fallbackParts.slice(1).join(' ') : '');
          return [
            b.confirmationCode,
            b.status,
            first,
            last,
            b.email || '',
            b.phone || '',
            b.service,
            b.area,
            b.preferredDate || '',
            b.arrivalWindow || '',
            b.frequency || '',
            b.propertyType || '',
            b.streetAddress || '',
            b.postalCode || '',
            b.estimatedTotalCad ?? 'Dispatch Quote',
            b.notes || '',
          ];
        }),
      ],
    });
  }

  if (contactsTab) {
    dataRanges.push({
      range: `'${contactsTab.title}'!A1`,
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
      range: `'${ticketsTab.title}'!A1`,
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

  // Refresh vibrant header colors & auto-fit columns after syncing rows
  try {
    const styleRequests = [
      bookingsTab
        ? {
            repeatCell: {
              range: {
                sheetId: bookingsTab.sheetId,
                startRowIndex: 0,
                endRowIndex: 1,
                startColumnIndex: 0,
                endColumnIndex: 15,
              },
              cell: {
                userEnteredFormat: {
                  backgroundColor: { red: 0.58, green: 0.2, blue: 0.92 },
                  textFormat: { foregroundColor: { red: 1, green: 1, blue: 1 }, bold: true, fontSize: 11 },
                },
              },
              fields: 'userEnteredFormat(backgroundColor,textFormat)',
            },
          }
        : null,
      contactsTab
        ? {
            repeatCell: {
              range: {
                sheetId: contactsTab.sheetId,
                startRowIndex: 0,
                endRowIndex: 1,
                startColumnIndex: 0,
                endColumnIndex: 8,
              },
              cell: {
                userEnteredFormat: {
                  backgroundColor: { red: 0.93, green: 0.28, blue: 0.6 },
                  textFormat: { foregroundColor: { red: 1, green: 1, blue: 1 }, bold: true, fontSize: 11 },
                },
              },
              fields: 'userEnteredFormat(backgroundColor,textFormat)',
            },
          }
        : null,
      ticketsTab
        ? {
            repeatCell: {
              range: {
                sheetId: ticketsTab.sheetId,
                startRowIndex: 0,
                endRowIndex: 1,
                startColumnIndex: 0,
                endColumnIndex: 8,
              },
              cell: {
                userEnteredFormat: {
                  backgroundColor: { red: 0.02, green: 0.71, blue: 0.83 },
                  textFormat: { foregroundColor: { red: 1, green: 1, blue: 1 }, bold: true, fontSize: 11 },
                },
              },
              fields: 'userEnteredFormat(backgroundColor,textFormat)',
            },
          }
        : null,
    ].filter(Boolean);

    if (styleRequests.length > 0) {
      await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}:batchUpdate`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ requests: styleRequests }),
      });
    }
  } catch {
    // Non-fatal styling refresh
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
