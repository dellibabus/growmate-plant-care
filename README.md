# GrowMate

GrowMate is a plant care assistant for Android and iOS. The Phase 1 project includes a temporary route that displays “GrowMate”, “Plant Care Assistant”, and “Project setup completed”.

## Local development

Use Node.js 22.13+, 24.3+, or 26+ with npm.

```sh
npm ci
npm start
```

Scan the Metro QR code with a version of Expo Go that supports SDK 58. Use `npm run android` to open an Android emulator or `npm run ios` to open the iOS Simulator on macOS. Run `npm run web` for a local browser preview. On Windows PowerShell, use `npm.cmd` and `npx.cmd` if script execution is disabled.

## Configuration

Copy `.env.example` to `.env` when you have a backend URL. Set `EXPO_PUBLIC_API_BASE_URL` to its full HTTP or HTTPS URL. Expo exposes `EXPO_PUBLIC_` values to the application bundle. Keep credentials and other secrets out of these values.

GrowMate defaults to the system appearance. Use `usePreferences.getState().setThemePreference("light")`, `"dark"`, or `"system"` to change the session preference from application code. Color, spacing, radius, and Inter typography tokens live in `src/theme/tokens.ts`. The theme provider maps the active palette to Expo Router and NativeWind.

Expo Router routes live in `app/`. Shared components, theme, state, and service clients live in `src/`. Feature directories under `src/features/` are ready for feature implementation. `src/lib/query-client.ts` owns the React Query client and `src/services/api-client.ts` owns the Axios client.

## Verification

```sh
npm run typecheck
npx expo install --check
npx expo-doctor
npx expo export --platform android --platform ios
```
