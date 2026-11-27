// Shared by the upload forms and their server routes; no browser/server side effects.
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
export const MAX_MEDIA_FILE_BYTES = 3 * 1024 * 1024;
export const MAX_MEDIA_TOTAL_BYTES = MAX_UPLOAD_BYTES - 64 * 1024;
export const MAX_CLONE_FILES = 3;
export const MAX_RECORDING_SECONDS = 60;

export function mediaSizeError(files: readonly Blob[]): string | null {
  if (files.some((file) => file.size === 0)) return "Audio/video files must not be empty.";
  if (files.some((file) => file.size > MAX_MEDIA_FILE_BYTES)) return "Each audio/video file must be 3 MiB or smaller.";
  if (files.reduce((total, file) => total + file.size, 0) > MAX_MEDIA_TOTAL_BYTES) {
    return "Combined audio/video files must be smaller than 4 MiB.";
  }
  return null;
}
