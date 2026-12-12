import { z } from "zod";

const apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();

export const env = {
  apiBaseUrl: z.url({ protocol: /^https?$/ }).optional().parse(apiBaseUrl || undefined),
};
