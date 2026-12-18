# GrowMate — Agent Instructions

GrowMate is an Expo / React Native plant care assistant for Android, iOS, and Web.

## Tech Stack

- **Framework**: Expo SDK 58 (`expo-router` file-based routing, `expo-splash-screen`, `expo-image-picker`, `expo-crypto`)
- **UI & Styling**: React Native 0.88, React 19, NativeWind v4 (`nativewind` + `tailwindcss`), `lucide-react-native`, Inter fonts (`@expo-google-fonts/inter`)
- **State & Data**: Zustand v5 (`src/store/`), `@react-native-async-storage/async-storage`, `@tanstack/react-query` v5, `axios`, `zod` v4, `react-hook-form`
- **Language**: TypeScript (`strict: true`), path alias `@/*` -> `./src/*`

## Commands

> On Windows PowerShell, use `npm.cmd` and `npx.cmd` if script execution is disabled.

- `npm start` — Start Expo dev server
- `npm run android` / `npm run ios` / `npm run web` — Launch platform target
- `npm run typecheck` — Run `tsc --noEmit`
- `npx expo install --check` — Verify Expo dependency compatibility
- `npx expo-doctor` — Run Expo project health checks
- `npx expo export --platform android --platform ios` — Verify production bundle export
- `postinstall` automatically runs `patch-package --error-on-fail` (see `patches/`).

## Project Structure

- `app/` — Expo Router routes (`_layout.tsx` hydrates preferences & auth, loads Inter fonts, and wraps the app in `GestureHandlerRootView`, `QueryClientProvider`, and `ThemeProvider`).
  - Auth & onboarding: `index.tsx`, `onboarding.tsx`, `login.tsx`, `register.tsx`, `verify-email.tsx`, `forgot-password.tsx`, `reset-password-otp.tsx`, `reset-password.tsx`, `password-reset-success.tsx`
  - Core app: `home.tsx`, `garden.tsx`, `add-plant.tsx`, `care-schedule.tsx`, `plant/[id]/index.tsx`, `plant/[id]/edit.tsx`
- `src/features/` — Feature modules (`authentication`, `garden`, `home`, `onboarding`, `splash`, plus stubbed feature directories `care-schedule`, `explore`, `journal`, `plant-details`, `plant-scanner`, `profile`)
- `src/components/` — Shared component library (`@/components`, plus `ui`, `layout`, and `common` barrels)
- `src/store/` — Zustand stores (`auth.ts`, `garden.ts`, `preferences.ts`) with AsyncStorage persistence and Zod validation
- `src/services/` & `src/lib/` — `api-client.ts` (Axios), `mock-auth-service.ts`, `mock-auth-storage.ts`, `query-client.ts` (React Query)
- `src/theme/` — `theme.ts` (Light/Dark palettes), `theme-provider.tsx` (`useResolvedTheme()`), `typography.ts`, `colors.ts`, `spacing.ts`, `radius.ts`, `shadows.ts`
- `src/constants/` — `app.ts`, `env.ts` (`EXPO_PUBLIC_API_BASE_URL` validated via Zod)
- `assets/branding/` — Approved GrowMate logo and icon assets

## Conventions & Guardrails

- **Components & Screens**: Import shared primitives from `@/components` (`AppScreen`, `AppHeader`, `ScreenFrame`, `AppText`, `AppHeading`, `AppButton`, `AppIconButton`, `AppInput`, `AppSearchInput`, `AppModal`, `AppBottomSheet`, `AppCard`, `AppBadge`, `AppLoader`, `AppEmptyState`, `AppErrorState`). Keep screen and overlay state in the caller.
- **Theming**: Use `useResolvedTheme()` and semantic tokens (`textPrimary`, `textSecondary`, `onPrimary`, `onAccent`, `successText`, `warningText`, `errorText`, `border`, `borderStrong`). Pair status colors with visible labels.
- **Layout**: Use `layout.screenPaddingHorizontal` (20), `layout.minTouchTarget` (48), and `layout.formMaxWidth`. For scrolling forms, use `AppScreen` with `scrollable` and `keyboardAware` (`keyboardShouldPersistTaps="handled"`).
- **Environment**: Only expose non-sensitive config via `EXPO_PUBLIC_*`; never put credentials or secrets in `EXPO_PUBLIC_` variables.
- **Verification**: Run `npm run typecheck` after TypeScript changes.
