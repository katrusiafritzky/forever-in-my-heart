export type LetterStorageStatus = 'saved_on_device' | 'export_completed' | 'export_failed';
export type LetterStatus = 'draft' | 'complete';
export type LetterAttachmentKind =
  | 'handwriting_photo'
  | 'photo'
  | 'voice'
  | 'video';

export interface LetterAttachment {
  id: string;
  letterId: string;
  kind: LetterAttachmentKind;
  title: string | null;
  mimeType: string;
  fileName: string;
  relativePath: string;
  byteSize: number;
  createdAt: string;
  uri: string | null;
  fileMissing: boolean;
}

export interface Letter {
  id: string;
  title: string;
  bodyText: string;
  recipientLabel: string | null;
  recipientCategory: string | null;
  occasion: string | null;
  status: LetterStatus;
  favorite: boolean;
  createdAt: string;
  updatedAt: string;
  storageStatus: LetterStorageStatus;
  attachments: LetterAttachment[];
}

export interface LetterInput {
  title: string;
  bodyText?: string;
  recipientLabel?: string | null;
  recipientCategory?: string | null;
  occasion?: string | null;
  status?: LetterStatus;
}

export interface LetterUpdate {
  title?: string;
  bodyText?: string;
  recipientLabel?: string | null;
  recipientCategory?: string | null;
  occasion?: string | null;
  status?: LetterStatus;
  favorite?: boolean;
}

export const LETTER_RECIPIENT_CATEGORIES = [
  'Children',
  'Grandchildren',
  'Parents',
  'Spouses and partners',
  'Siblings',
  'Friends',
  'Other loved ones',
  'Personal reflections',
] as const;

export const LETTER_OCCASIONS = [
  'Birthday',
  'Anniversary',
  'Wedding',
  'Graduation',
  'Christmas',
  'Christmas Eve',
  'Easter',
  'Orthodox Easter',
  'Thanksgiving',
  "Mother's Day",
  "Father's Day",
  'Religious or cultural celebration',
  'Just because',
  'Custom',
] as const;

export const LETTER_STORAGE_STATUS_LABELS: Record<LetterStorageStatus, string> = {
  saved_on_device: 'Saved on this device · Not backed up to cloud',
  export_completed: 'Export completed · Still not cloud-backed-up',
  export_failed: 'Export failed · Letter remains on this device',
};

export const LETTER_STATUS_LABELS: Record<LetterStatus, string> = {
  draft: 'Draft',
  complete: 'Complete',
};
