const maxPhotoDimension = 1024;

export function removePlantPhoto(_uri: string) {
  // The image data lives in the plant record on web.
}

export async function preparePlantPhoto(uri: string) {
  if (!uri.startsWith("blob:")) throw new Error("Invalid local photo URI");

  try {
    const image = new Image();
    image.src = uri;
    await image.decode();
    const { naturalWidth, naturalHeight } = image;
    if (!naturalWidth || !naturalHeight) throw new Error("Unreadable photo");

    // Store a bounded data URI because browser blob URLs expire on reload.
    const scale = Math.min(1, maxPhotoDimension / Math.max(naturalWidth, naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not prepare photo");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/webp", 0.82);
  } finally {
    URL.revokeObjectURL(uri);
  }
}

export async function savePlantPhoto(uri: string): Promise<{ uri: string; rollback?: () => void }> {
  if (!uri.startsWith("data:image/")) throw new Error("Invalid local photo URI");
  return { uri };
}
