import { Directory, File, Paths } from "expo-file-system";
import { Image } from "react-native";

export function removePlantPhoto(uri: string) {
  const directory = new Directory(Paths.document, "plant-photos");
  const prefix = `${directory.uri.replace(/\/$/, "")}/`;
  if (!uri.startsWith(prefix) || !/^[\da-f-]+(?:\.[a-z\d]+)?$/i.test(uri.slice(prefix.length))) return;
  try {
    const photo = new File(uri);
    if (photo.exists) photo.delete();
  } catch {
    // The saved record no longer references the file.
  }
}

export async function preparePlantPhoto(uri: string) {
  if (!/^(file|content):\/\/.+/i.test(uri)) throw new Error("Invalid local photo URI");
  const { width, height } = await Image.getSize(uri);
  if (!width || !height) throw new Error("Unreadable photo");
  return uri;
}

export async function savePlantPhoto(uri: string, plantId: string): Promise<{ uri: string; rollback?: () => void }> {
  const source = new File(uri);
  const photos = new Directory(Paths.document, "plant-photos");
  photos.create({ idempotent: true });
  const destination = new File(photos, `${plantId}${source.extension}`);

  function rollback() {
    try {
      if (destination.exists) destination.delete();
    } catch {
      // The original save error still needs to reach the form.
    }
  }

  try {
    await source.copy(destination);
  } catch (error) {
    rollback();
    throw error;
  }
  return { uri: destination.uri, rollback };
}
