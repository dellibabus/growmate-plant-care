import type { NewPlant, PlantCategory } from "@/features/garden/types";

export type PlantIdentificationData = {
  commonName: string;
  scientificName?: string;
  confidence?: number;
  category?: PlantCategory;
  location?: NewPlant["location"];
  watering?: NewPlant["watering"];
  sunlight?: NewPlant["sunlight"];
};

export type PlantHealthData = {
  status: "healthy" | "attention" | "critical";
  label: string;
  explanation?: string;
};

export type PlantDiseaseData =
  | { detected: false; summary?: string }
  | {
      detected: true;
      name: string;
      severity?: string;
      evidence?: string;
    };

export type PlantScanSuccessPayload = {
  identification?: PlantIdentificationData;
  health?: PlantHealthData;
  disease?: PlantDiseaseData;
  recommendations?: readonly string[];
};

export type PlantScanAnalysisResult =
  | { status: "success"; data: PlantScanSuccessPayload }
  | { status: "unavailable"; title: string; message: string }
  | { status: "error"; title: string; message: string };

type PendingScanEntry = {
  id: string;
  photoUri: string;
};

let pendingScan: PendingScanEntry | null = null;
let scanCounter = 0;

export function isValidScanPhotoUri(uri?: string): uri is string {
  if (!uri) return false;
  const trimmed = uri.trim();
  return /^(?:file:\/\/|content:\/\/|data:image\/)/i.test(trimmed);
}

/**
 * Temporary in-memory handoff so large web data URIs or local file URIs
 * never need to be serialized into Expo Router URL parameters.
 */
export function createPendingScanSession(photoUri: string): string {
  scanCounter += 1;
  const id = `scan-${Date.now()}-${scanCounter}`;
  pendingScan = { id, photoUri };
  return id;
}

export function getPendingScanPhoto(scanId?: string): string | undefined {
  if (!scanId || !pendingScan || pendingScan.id !== scanId) return undefined;
  return isValidScanPhotoUri(pendingScan.photoUri) ? pendingScan.photoUri : undefined;
}

export function clearPendingScanSession(scanId?: string): void {
  if (!scanId || pendingScan?.id === scanId) {
    pendingScan = null;
  }
}

/**
 * Integration boundary for future plant identification and health analysis.
 * Only returns `success` when a real analysis provider is connected.
 */
export function requestPlantScanAnalysis(photoUri: string): PlantScanAnalysisResult {
  if (!isValidScanPhotoUri(photoUri)) {
    return {
      status: "error",
      title: "Photo unavailable",
      message: "The scanned photo is missing or invalid. Please return to the scanner and select a photo.",
    };
  }

  return {
    status: "unavailable",
    title: "Plant analysis isn’t connected yet",
    message:
      "Your photo is ready, but automated plant identification and health analysis are not available in this version.",
  };
}
