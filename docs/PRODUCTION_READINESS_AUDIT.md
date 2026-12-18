# GrowMate – Complete Production Readiness Audit

**Project:** `D:/Delli/growmate-plant-care`  
**Audit Date:** 2026-12-18  
**Framework:** Expo SDK `~58.1.3` / Expo Router `~58.1.0` / React Native `0.88.2` / React `19.3.0` / TypeScript `~6.0.3` (`strict: true`)  
**Scope:** Full production-readiness audit (code, architecture, routes, security, performance, accessibility, dependencies, backend integration, testing, and Android/iOS release configuration). **Audit only — zero source files or dependencies were modified.**

---

## A. Executive Summary

### Overall Application Maturity
GrowMate has a well-structured, **local-first MVP frontend** with **27 Expo Router files** (`app/`), a cohesive Botanical Premium design system (`src/theme/`, `src/components/`), Zod-validated local persistence (`AsyncStorage`), and zero TypeScript errors (`tsc --noEmit`). Core local workflows—My Garden CRUD, Care Schedule, Care History, Explore Plant Library + Care Guides, Growth Journal, Profile/Theme Preferences, Local Notifications Inbox, and Legal Draft Pages—are cleanly built at the UI and local-storage layers.

### Production Readiness Assessment
**Not ready for public beta, Google Play production, or Apple App Store production.**  
While the app is **ready with conditions for internal UI/UX testing**, it cannot be released externally because authentication, data persistence, media storage, AI plant analysis, OAuth, and push notifications are local-only mocks or unconnected boundaries, native store identifiers (`android.package`, `ios.bundleIdentifier`, `eas.json`) are missing, automated tests are completely absent (`0` test files), and native Android/iOS device runtime behavior is **NOT VERIFIED**.

### Main Strengths
1. **Strict TypeScript & Clean Component System:** `tsconfig.json` (`strict: true`) passes `tsc --noEmit` with 0 errors; shared primitives in `src/components/` enforce `48dp+` touch targets (`ButtonSurface.tsx:55-56`, `tokens.ts:13-15`) and consistent theming (`useResolvedTheme()`).
2. **Per-User Garden & Journal Isolation:** `src/store/garden.ts:73-75` isolates garden and journal records per `userId` (`growmate-garden:${userId}`), validates persisted state with Zod (`gardenSchema` at `src/store/garden.ts:56-61`), serializes mutations through `writeQueue` (`src/store/garden.ts:71, 129-148`), and cleans up orphaned native photo files (`plant-photo.ts:4-14`).
3. **Honest Boundaries for Unconnected Services:** Plant Scanner (`/scan`, `/scan/result`), Google Sign-In (`google-auth.ts`), Notifications Center (`/notifications`), and Legal pages (`/legal/privacy`, `/legal/terms`) explicitly disclose unconnected capabilities rather than fabricating AI diagnoses or push delivery.
4. **Zero `console.*` Leaks & Zero Secrets in `EXPO_PUBLIC_*`:** Repository-wide search found 0 `console.` calls and `.env.example` contains only `EXPO_PUBLIC_API_BASE_URL=`.

### Main Blockers
1. **Client-Side Mock Authentication & Hardcoded Demo/OTP Credentials:** `DEV_AUTH_OTP = "230703"` (`mock-auth-service.ts:14`), unsalted SHA-256 demo account (`mock-auth-storage.ts:34-45, 71-74`), unencrypted `AsyncStorage` accounts, and zero backend auth.
2. **No Backend / Cloud Sync / Cloud Media Storage:** `apiClient` (`src/services/api-client.ts:5`) and `queryClient` (`src/lib/query-client.ts:3`) are unused; all user data and web base64 photos (`plant-photo.web.ts:17-25`) live locally on one device.
3. **Missing Native Store Configuration:** `app.json` has no `android.package`, `android.versionCode`, `ios` block (`bundleIdentifier`, `buildNumber`), or `eas.json`.
4. **Zero Automated Tests & Zero Native Runtime Verification:** 0 unit/integration/E2E test files; native Android/iOS camera, permissions, keyboard, and splash flows are **NOT VERIFIED**.
5. **Unconnected Core Product Promises & Navigation Bugs:** Home Quick Action `"Add a plant"` opens a `"future update"` placeholder modal (`HomeScreen.tsx:59-61, 86`, `HomeDialog.tsx:17`) instead of `/add-plant`; Onboarding `Skip` fails to persist completion (`OnboardingScreen.tsx:255`); AI Plant Scanner (`scanner-service.ts`) and Push Notifications (`expo-notifications`) are unconnected; Legal pages contain pre-release placeholders (`[INSERT ...]`).

---

## B. Readiness Scorecard

| Category | Score (0–100) | Evidence & Rationale |
|---|---:|---|
| **Architecture** | **74** | Clean feature modules (`src/features/`), typed theme tokens, Zod schemas, and strict TS; penalized by unused `apiClient`/`queryClient`, compiled `.js` duplicates (`src/features/authentication/*.js`), leftover `.gitkeep` stubs, and duplicated `AccessibilityInfo` listeners across 8 files. |
| **UI / UX** | **80** | Cohesive Botanical Premium tokens, consistent `AppHeader`/`AppScreen`/`AppCard`, good empty/loading states on most routes; penalized by hardcoded `palettes.light` in `GardenScreen.tsx:156,184`, `GardenControls.tsx:77-78,127`, `DateAddedField.tsx:20-21,62`, `GardenOverview.tsx:9`, Android `KeyboardAvoidingView` `behavior={undefined}` (`AppScreen.tsx:39`), and non-virtualized `.map()` lists. |
| **Functionality** | **62** | Local Garden CRUD, Care Schedule, Care History, Explore + Care Guides, Growth Journal, Local Notifications, Profile, and Legal routes work; penalized by broken Home `"Add a plant"` Quick Action (`HomeDialog.tsx:17`), Onboarding `Skip` bug (`OnboardingScreen.tsx:255`), non-interactive Home `GardenPreview` cards (`GardenPreview.tsx:33-50`), missing fertilizing care kind, and unconnected Scan AI / Google OAuth / Push notifications. |
| **Authentication** | **25** | Flows exist visually and locally, but rely entirely on `mock-auth-service.ts` (`DEV_AUTH_OTP = "230703"`), plaintext `pendingRegistrations` Map (`L40`), unlimited OTP retries, and no real token/JWT/OAuth backend. |
| **Security** | **30** | Salted PBKDF2-SHA256 for registered local users (`mock-auth-storage.ts:58-66`), strict `removePlantPhoto` path checks (`plant-photo.ts:4-14`), and zero `console.*` leaks; severely penalized by unencrypted `AsyncStorage` auth/session storage, unsalted SHA-256 demo account (`mock-auth-storage.ts:71-74`), hardcoded OTP, JS-thread 600k PBKDF2 DoS risk, no OTP lockout, and uncleaned caches on logout (`garden.ts:68`, `scanner-service.ts:45`). |
| **Data Persistence** | **65** | Good per-user isolation (`growmate-garden:${userId}`), Zod validation, serialized `writeQueue`, and native photo file cleanup; penalized by storing all web base64 photos inline in one `AsyncStorage` JSON blob (`plant-photo.web.ts:17-25`, `garden.ts:134`), global `growmate-preferences` sharing theme/view across users, in-memory `pendingScan` loss on reload, and no remote backup. |
| **Performance** | **62** | `gardenPlants()` memoized in `use-garden-collection.ts:33`, `FlatList` in `GardenScreen`/`ExploreScreen`, and Metro HBC exports build cleanly; penalized by un-memoized `HomeScreen.tsx:32-40` & `CareScheduleScreen.tsx:78-85,133`, full-blob JSON re-serialization with base64 images on web, non-virtualized `ScrollView` + `.map()` in Journal/History/Schedule/Notifications, and 600k PBKDF2 iterations on the JS thread. *(Runtime FPS/memory metrics: **NOT MEASURED**.)* |
| **Testing** | **10** | `tsc --noEmit` and `expo export` pass; penalized by **0 automated test files** (no unit, component, integration, or E2E tests), no CI test gate, and **NOT VERIFIED** native Android/iOS & Chrome DevTools runtime execution. |
| **Android Readiness** | **35** | Adaptive icon, `BLOCKED_PERMISSIONS` (`READ_EXTERNAL_STORAGE`), `expo-image-picker` plugin, and Hermes `.hbc` export work; penalized by missing `android.package`, missing `android.versionCode`, missing `eas.json` & release signing, missing `android.softwareKeyboardLayoutMode`, and **NOT VERIFIED** Android emulator/device testing. |
| **iOS Readiness** | **25** | Hermes `.hbc` export and `expo-image-picker` plugin strings exist; penalized by completely missing `ios` object in `app.json` (`bundleIdentifier`, `buildNumber`, `infoPlist`), missing `eas.json`, and **NOT VERIFIED** iOS simulator/device testing. |
| **Legal Readiness** | **55** | Honest, accurate Privacy Policy (`/legal/privacy`) & Terms (`/legal/terms`) matching local-only behavior and wired to Profile & Register; penalized by unreplaced `[INSERT ...]` operator/contact/jurisdiction placeholders and draft-only status pending legal counsel review. |
| **Backend Integration Readiness** | **15** | `apiClient` (`src/services/api-client.ts:5`), `env.apiBaseUrl` (`src/constants/env.ts:6`), `queryClient` (`src/lib/query-client.ts:3`), and `scanner-service.ts` boundary exist; zero actual API calls, OAuth exchanges, cloud storage uploads, or push token registrations are implemented. |

---

## C. Route Inventory (27 Expo Router Files)

| Route | File Path | Auth Guard | Loading / Empty / Error States | Issues / Notes |
|---|---|---|---|---|
| `/` | `app/index.tsx` | Routes via `isAuthenticated` & `onboardingCompleted` (`L22-35`) | Splash animation + `1500ms` timer (`L40`) | Calls `router.replace` cleanly (`L34`). |
| `/onboarding` | `app/onboarding.tsx` | **None** | Static 3 slides (`onboarding-data.ts`) | `Skip` (`OnboardingScreen.tsx:255`) does not call `saveOnboardingCompletion()`; `key` on `FlatList` (`L264`) remounts on width changes. |
| `/login` | `app/login.tsx` | `if (isAuthenticated) -> /home` (`L8-10`) | Form error card, loading button (`LoginScreen.tsx:81-91`) | Google Sign-In (`L58-70`) is stubbed. |
| `/register` | `app/register.tsx` | `if (isAuthenticated) -> /home` (`L8-10`) | Field errors (`RegisterScreen.tsx`) | Missing `PasswordStrengthMeter`; missing `onSubmitEditing` (`L146-202`); duplicate inline `<AppText>` + `<AppButton>` legal links (`L237-277`). |
| `/verify-email` | `app/verify-email.tsx` | `isAuthenticated -> /home`; `!pendingRegistration -> /register` (`L10-15`) | 30s resend countdown, error alert (`VerifyEmailScreen.tsx`) | Relies on in-memory `pendingRegistrations` Map & `DEV_AUTH_OTP = "230703"`; `verifyRegistrationOtp` call lacks `try/catch` (`L50`). |
| `/forgot-password` | `app/forgot-password.tsx` | `isAuthenticated -> /home` (`L8-10`) | Inline email validation (`ForgotPasswordScreen.tsx`) | Navigates to `/reset-password-otp` even for non-existent emails (`L47`). |
| `/reset-password-otp` | `app/reset-password-otp.tsx` | `isAuthenticated -> /home`; `!pendingPasswordReset -> /forgot-password` (`L10-15`) | OTP error, resend timer (`ResetPasswordOtpScreen.tsx`) | Displays entered email (`L92`) even if unregistered; `DEV_AUTH_OTP = "230703"`. |
| `/reset-password` | `app/reset-password.tsx` | `isAuthenticated -> /home`; `passwordResetCompleted -> /password-reset-success`; `!otpVerified -> /forgot-password` (`L11-19`) | Strength meter + validation (`ResetPasswordScreen.tsx:100`) | `resetPassword` call lacks `try/catch` (`L44`). |
| `/password-reset-success` | `app/password-reset-success.tsx` | `isAuthenticated -> /home` (`L8-10`) | Static success card (`PasswordResetSuccessScreen.tsx`) | Missing guard on `passwordResetCompleted`; `clearPendingPasswordReset()` (`auth.ts:167`) is never called. |
| `/home` | `app/home.tsx` | `!isAuthenticated \|\| !currentUser -> /login` (`L10-12`) | **Ignores `loading`/`loadFailed`** from `useGardenCollection` (`HomeScreen.tsx:27`) | QuickAction `"add"` opens placeholder modal (`HomeScreen.tsx:59-61`, `HomeDialog.tsx:17`); `completeTask` lacks double-tap guard (`L42-46`); `GardenPreview` cards non-clickable. |
| `/garden` | `app/garden.tsx` | `!isAuthenticated \|\| !user -> /login` (`L13`) | `AppLoader` (`L21`), `GardenEmptyState` (`GardenScreen.tsx:131-140`) | `loadFailed` not surfaced on `GardenRoute`; FAB (`L156,184`) and chips (`GardenControls.tsx:77`) hardcode `palettes.light`; `view` state doesn't react to Profile preference change while mounted. |
| `/add-plant` | `app/add-plant.tsx` | `!isAuthenticated \|\| !user -> /login` (`L10`) | Inline validation, `saveError` (`AddPlantScreen.tsx`) | `goBack()` uses `router.dismissTo("/garden")` without `canGoBack()` check (`L136`). |
| `/care-schedule` | `app/care-schedule.tsx` | `!user -> /login` (`L9`) | `AppLoader`, `AppErrorState`, `AppEmptyState` (`CareScheduleScreen.tsx:129-149`) | `CareSummary` aggregates all dates while list shows `selectedDay` (`L85,133`); seed overdue tasks show `"Due date unavailable"` (`L49`). |
| `/plant/[id]` | `app/plant/[id]/index.tsx` | `!user -> /login` (`PlantRoute.tsx:18`) | `AppLoader`, `AppErrorState`, `AppEmptyState` (`PlantRoute.tsx:39-46`) | Uses `dismissTo("/garden")` without `canGoBack()` check (`PlantRoute.tsx:31`, `PlantDetailsScreen.tsx:72`); `"Care History"` & `"Growth Journal"` wired, no placeholder modals remain. |
| `/plant/[id]/edit` | `app/plant/[id]/edit.tsx` | `!user -> /login` (`PlantRoute.tsx:18`) | Handled by `PlantRoute` + `AddPlantScreen` | `goBack()` uses `dismissTo` without `canGoBack()` check (`AddPlantScreen.tsx:135`). |
| `/plant/[id]/history` | `app/plant/[id]/history.tsx` | `!user -> /login` (`PlantRoute.tsx:18`) | Handled by `PlantRoute` + `CareHistoryScreen` empty/filter states | Back uses `canGoBack()` check (`CareHistoryScreen.tsx:200-204`). |
| `/plant/[id]/journal` | `app/plant/[id]/journal.tsx` | `!user -> /login` (`PlantRoute.tsx:18`) | Handled by `PlantRoute` + `GrowthJournalScreen` empty/delete error states | Web photos stored inline as base64 in `AsyncStorage` (`garden.ts:24,134`). |
| `/explore` | `app/explore/index.tsx` | `!isAuthenticated \|\| !currentUser -> /login` (`L10-12`) | `AppEmptyState` with `"Reset filters"` (`ExploreScreen.tsx:235-248`) | Local 16-plant dataset (`plant-library.ts`). |
| `/explore/[slug]` | `app/explore/[slug]/index.tsx` | `!isAuthenticated \|\| !currentUser -> /login` (`ExploreSlugRoute.tsx:17-19`) | Invalid slug `AppErrorState` (`ExploreSlugRoute.tsx:30-52`) | `AddLibraryPlantSheet.tsx:84` ignores `loading`/`loadFailed` and uses `gardens[userId]?.additions[0]?.id` (`L150`). |
| `/explore/[slug]/care-guide` | `app/explore/[slug]/care-guide.tsx` | `!isAuthenticated \|\| !currentUser -> /login` (`ExploreSlugRoute.tsx:17-19`) | Invalid slug `AppErrorState` (`ExploreSlugRoute.tsx:30-52`) | Local dataset; fertilizing explicitly labeled `"General guidance"`. |
| `/scan` | `app/scan/index.tsx` | `!isAuthenticated \|\| !currentUser -> /login` (`L10-12`) | `AppLoader`, permission-denied + Open Settings (`PlantScannerScreen.tsx:157-182, 344-365`) | Permissions requested on demand; no AI analysis connected. |
| `/scan/result` | `app/scan/result.tsx` | `!isAuthenticated \|\| !currentUser -> /login` (`L12-14`) | Missing/invalid photo empty state (`ScanResultScreen.tsx:38-64`), `"unavailable"` card (`L99-131`) | Reloading `/scan/result` clears in-memory `pendingScan` (`scanner-service.ts:45`). |
| `/notifications` | `app/notifications.tsx` | `!isAuthenticated \|\| !currentUser -> /login` (`L10-12`) | `AppLoader`, `AppErrorState`, 4 filter empty states (`NotificationsScreen.tsx`) | Local inbox derived from `careScheduleTasks` + Garden status; no push notifications. |
| `/profile` | `app/profile.tsx` | `!isAuthenticated \|\| !currentUser -> /login` (`L10-12`) | Validation & errors in modals (`ProfileModals.tsx`) | Notification toggles persist local preferences only; theme/default view shared globally in `growmate-preferences`. |
| `/legal/privacy` | `app/legal/privacy.tsx` | Public (none) | Scrollable legal content (`LegalPageLayout.tsx`) | `goBack()` falls back to `/login` when `!canGoBack()` (`L43`); contains `[INSERT ...]` placeholders. |
| `/legal/terms` | `app/legal/terms.tsx` | Public (none) | Scrollable legal content (`LegalPageLayout.tsx`) | `goBack()` falls back to `/login` when `!canGoBack()` (`L43`); contains `[INSERT ...]` placeholders. |
| *(Layout)* | `app/_layout.tsx` | Hydrates prefs & auth before render (`L27`) | `RouteErrorBoundary` (`L16`) | `RouteErrorBoundary` ignores `error` details (`route-error-boundary.tsx:7`). |

---

## D. Feature Completeness Matrix

| Feature Area | Classification | Evidence & Current State | Gaps for Production |
|---|---|---|---|
| **Email/Password Auth & Session** | **Local Mock Only** | `mock-auth-service.ts`, `mock-auth-storage.ts`, `useAuthStore` | Needs backend `/auth/*` API, real email/SMS OTP, secure token storage (`expo-secure-store`), password reset tokens. |
| **Google OAuth** | **UI + Integration Boundary Only** | `google-auth.ts:14-40` always returns `{ ok: false }` | Needs `expo-auth-session` / native Google SDK + backend OAuth exchange. |
| **Onboarding** | **Partially Implemented** | `OnboardingScreen.tsx` works; `Skip` (`L255`) skips persistence | Persist completion on `Skip`. |
| **My Garden (CRUD, Search, Filters)** | **Implemented (Local)** | `garden.ts`, `GardenScreen.tsx`, `AddPlantScreen.tsx`, `PlantDetailsScreen.tsx` | Needs backend sync & cloud photo URLs; Home QuickAction `"add"` (`HomeScreen.tsx:59-61`) still opens placeholder. |
| **Care Schedule & Care History** | **Implemented (Local)** | `care-schedule.ts`, `plant-care.ts`, `CareScheduleScreen.tsx`, `CareHistoryScreen.tsx` | Missing `"fertilize"` care kind (`careKinds` at `types.ts:25` only has `water \| soil \| general`); `"Custom / Not sure"` watering has no custom interval picker (`plant-care.ts:4-6`). |
| **Explore & Care Guides** | **Implemented (Local Curated)** | 16-plant `plantLibrary` (`plant-library.ts`), `ExploreScreen.tsx`, `PlantCareGuideScreen.tsx` | Static bundled dataset; expanding catalog requires CMS/API. |
| **Plant Scanner & AI Analysis** | **UI + Integration Boundary Only** | Camera/gallery picker works (`PlantScannerScreen.tsx`); `scanner-service.ts:74-88` returns `"unavailable"` | Requires real Vision/AI identification & disease diagnosis backend. |
| **Notifications & Push** | **Local In-App Inbox Only** | `NotificationsScreen.tsx`, `notifications-data.ts`, `preferences.ts` | No `expo-notifications`, no OS permissions, no scheduled local triggers, no FCM/APNs push backend. |
| **Growth Journal** | **Implemented (Local)** | `GrowthJournalScreen.tsx`, `garden.ts:219-289`, `plant-photo.ts/.web.ts` | Needs cloud media upload & remote persistence; web stores base64 in `AsyncStorage`. |
| **Profile & Settings** | **Implemented (Local)** | `ProfileScreen.tsx`, `ProfileHeader.tsx`, `ProfileModals.tsx` | Edit Profile (name), Change Password, Theme, Default Garden View, About (`v0.1.0`), Logout; needs backend sync & remote account deletion flow. |
| **Legal (Privacy & Terms)** | **Draft UI Only** | `LegalPageLayout.tsx`, `privacy-policy.ts`, `terms-of-service.ts` | Contains `[INSERT ...]` placeholders; requires legal counsel review before store release. |

---

## E. Security Findings

| Severity | Finding | File & Line Evidence | Attack / Failure Scenario | Recommended Remediation |
|---|---|---|---|---|
| **Critical** | **Client-Side-Only Auth & Unencrypted `AsyncStorage`** | `src/services/mock-auth-storage.ts:10, 48, 55`; `src/store/auth.ts:190-215` | Account records, salted hashes, and `sessionUserId` live in unencrypted `AsyncStorage` (`growmate-mock-auth`). Rooted/jailbroken devices or browser DevTools can read/tamper with `sessionUserId` to impersonate any local account. | Replace `mockAuthService` with server-side authentication issuing short-lived JWTs + refresh tokens stored in `expo-secure-store` (native) / `HttpOnly` cookies (web). |
| **Critical** | **Hardcoded OTP & Demo Credentials** | `src/services/mock-auth-service.ts:14, 93, 158`; `src/services/mock-auth-storage.ts:34-45, 71-74` | `DEV_AUTH_OTP = "230703"` is hardcoded in client JS. `demo@growmate.app` validates with a single unsalted SHA-256 hash (`publicDemoPasswordHash`). | Move OTP generation, delivery, and verification exclusively to the backend; remove seeded demo bypasses in production builds. |
| **High** | **No OTP Rate Limiting / Lockout** | `src/services/mock-auth-service.ts:100-112, 167-180` | Unlimited verification attempts are allowed for 10 minutes (`OTP_TTL_MS`), and `resendOtp` (`L212-230`) reuses the same OTP. | Enforce attempt caps, exponential backoff, and fresh OTP rotation per resend on the server. |
| **High** | **Plaintext Passwords in Memory During Registration** | `src/services/mock-auth-service.ts:18-24, 40, 89-95` | `pendingRegistrations` stores raw `password` in memory until OTP verification or logout; expired entries are never purged. | Hash/submit registration server-side over TLS; never retain plaintext passwords in client memory Maps. |
| **Medium** | **High PBKDF2 Iteration Count on JS Thread** | `src/services/mock-auth-storage.ts:11, 58-60` | `600_000` PBKDF2-SHA256 iterations run synchronously in pure JS (`@noble/hashes/pbkdf2.js`) on login/registration/password change, freezing lower-end mobile UI threads. | Perform password hashing server-side (Argon2id/bcrypt/native PBKDF2) rather than on the mobile JS thread. |
| **Medium** | **Password Reset Enumeration & Stale State** | `src/features/authentication/screens/ForgotPasswordScreen.tsx:47`; `ResetPasswordOtpScreen.tsx:92`; `src/store/auth.ts:142, 167` | UI navigates to OTP screen and displays the submitted email for unregistered accounts; `clearPendingPasswordReset()` is never invoked, leaving `passwordResetCompleted: true`. | Handle reset initiation neutrally without advancing unverified flows with misleading OTP prompts; clear `passwordResetCompleted` when leaving `/password-reset-success`. |
| **Medium** | **Incomplete Logout Cleanup Across Stores** | `src/store/auth.ts:197-213`; `src/store/garden.ts:68`; `src/features/plant-scanner/scanner-service.ts:45`; `src/store/preferences.ts:25` | `logout()` does not clear `useGardenStore.gardens`, `pendingScan`, `notificationInbox` in memory, or `queryClient.clear()`. | Clear `useGardenStore`, `pendingScan`, and `queryClient` on logout; scope/reset transient session caches cleanly. |
| **Low** | **Weak Password Policy vs UI Strength Meter** | `src/features/authentication/validation.ts:27-33`; `PasswordStrengthMeter.tsx:27-31`; `RegisterScreen.tsx` | `validatePasswordField` only enforces `minLength = 8` (no max length or complexity), and `RegisterScreen` lacks `PasswordStrengthMeter`. | Align validation rules with server policy (including reasonable max length) and surface `PasswordStrengthMeter` on `RegisterScreen`. |
| **Informational** | **Pre-Release Legal Placeholders & Unvalidated `savePlantPhoto` Direct Callers** | `src/features/legal/data/*.ts`; `src/features/garden/data/plant-photo.ts:23-27` | Bracketed legal placeholders exist; `savePlantPhoto` assumes callers validated URIs via `preparePlantPhoto` and passed UUID `plantId`. | Replace all `[INSERT ...]` placeholders prior to release; enforce URI/ID checks inside `savePlantPhoto`. |

---

## F. Performance Findings

*(Note: Runtime FPS, startup milliseconds, and live memory heap profiling were **NOT MEASURED** in this static + build audit; findings below are verified from source code and bundle output.)*

1. **Web Base64 Photo Storage Inside Single `AsyncStorage` JSON Blob (High Risk on Web):** `plant-photo.web.ts:17-25, 31-34` encodes images up to `1024px` WebP (`0.82`) as `data:image/webp` strings stored inline inside `growmate-garden:${userId}` (`src/store/garden.ts:24, 50, 56-61, 134`). Every plant/care/journal mutation re-stringifies all plants and all journal photos in one key, risking `QuotaExceededError` (~5 MB web `localStorage` limit) and UI stalls as photos accumulate.
2. **Non-Virtualized `ScrollView` + `.map()` Lists:** `GrowthJournalScreen.tsx:398,448` (renders full `Image` cards), `CareHistoryScreen.tsx:209,312,322`, `CareScheduleScreen.tsx:121,150,153`, `NotificationsScreen.tsx:232,367`, and `TodayCare.tsx:23` use `ScrollView` + `.map()` instead of `FlatList`. Growth Journal and Care History will degrade as entry counts grow over months.
3. **Un-Memoized Computations & Inline `FlatList` Props:**
   - `HomeScreen.tsx:32, 34-40` runs `buildNotifications`, `plants.filter`, `new Map`, and `tasksForDay(careScheduleTasks(...))` inline on every render.
   - `CareScheduleScreen.tsx:78-85, 133` calls `careScheduleTasks`, `filterCareTasks`, and `groupCareTasks` twice inline per render.
   - `GardenScreen.tsx:121-148` recreates `ListHeaderComponent`, `ListEmptyComponent`, and `renderItem` inline on every keystroke in `query`.
   - `OnboardingScreen.tsx:218-231, 264` recreates `renderSlide` on `activeIndex` changes and remounts `FlatList` on width changes (`key`).
4. **Duplicated `useGardenCollection` Hooks:** Calling `useGardenCollection(userId)` inside child components `AddLibraryPlantSheet.tsx:84` and `ScanResultSections.tsx:257` duplicates `useFocusEffect`, `AppState`, and midnight timer subscriptions.
5. **Bundle Size Observation:** `npx expo export` produced `8.8MB` (Android) and `8.9MB` (iOS) Hermes `.hbc` bundles with 73 bundled assets. Unused `@tanstack/react-query` (`queryClient`) and `axios` (`apiClient`) remain in the bundle until backend integration begins.

---

## G. Android and iOS Readiness

Inspected `app.json` (`L1-48`), `package.json` (`L1-55`), and workspace root:

| Requirement | Android Status | iOS Status | Evidence |
|---|---|---|---|
| **Package / Bundle Identifier** | **Missing** | **Missing** | `app.json` omits `android.package` and the entire `ios` object (`ios.bundleIdentifier`). |
| **App Name, Slug, Version, Scheme** | **Configured** | **Configured** | `app.json:3-7`: `GrowMate`, `growmate-plant-care`, `version: "0.1.0"`, `scheme: "growmate"`. |
| **Version Code / Build Number** | **Missing** | **Missing** | No `android.versionCode` or `ios.buildNumber` in `app.json`. |
| **Icons & Splash Screen** | **Configured** | **Configured (partial)** | `app.json:8, 12-16, 30-42`: `icon`, Android adaptive & monochrome icons, `expo-splash-screen` dark/light config. |
| **Permissions & Usage Strings** | **Configured** | **Configured via plugin** | `app.json:11` blocks `READ_EXTERNAL_STORAGE`; `app.json:22-29` configures `expo-image-picker` camera & photo strings (`microphonePermission: false`). No `ios.infoPlist` overrides. |
| **Deep Linking & Universal Links** | **Partial (scheme only)** | **Partial (scheme only)** | `scheme: "growmate"` (`app.json:7`), no `android.intentFilters` or `ios.associatedDomains` for HTTPS links. |
| **Keyboard Avoidance** | **Incomplete** | **Configured** | `AppScreen.tsx:39` & `Overlay.tsx:91` set `behavior={undefined}` on Android; `app.json` lacks `android.softwareKeyboardLayoutMode`. |
| **EAS Build & Release Signing** | **Missing** | **Missing** | No `eas.json` in repo root; no `extra.eas.projectId` in `app.json`; no keystore/provisioning profiles configured. |
| **Store Assets & Legal Compliance** | **Incomplete** | **Incomplete** | Legal screens have `[INSERT ...]` placeholders; Play Store / App Store screenshots, store descriptions, Data Safety / Privacy Nutrition Label require backend/final legal review. |
| **Native Runtime Verification** | **NOT VERIFIED** | **NOT VERIFIED** | No Android emulator, iOS Simulator, or physical device tests executed in this environment. |

---

## H. Backend Integration Status

| Integration | Status | Code Evidence |
|---|---|---|
| **NestJS / REST API** | **Not Implemented** | `src/services/api-client.ts:5-9` (`apiClient`) and `src/constants/env.ts:6` (`EXPO_PUBLIC_API_BASE_URL`) exist, **0 endpoints called**. |
| **React Query Server State** | **Integration Boundary Only** | `QueryClientProvider` in `app/_layout.tsx:48`, `src/lib/query-client.ts:3`, **0 `useQuery`/`useMutation` calls**. |
| **API Auth / OTP / Password Reset** | **Not Implemented (Local Mock)** | `src/services/mock-auth-service.ts` uses local `AsyncStorage` and `DEV_AUTH_OTP = "230703"`. |
| **Google OAuth** | **UI + Boundary Only** | `src/features/authentication/google-auth.ts:14-40` returns an unconnected error. |
| **Garden & Journal Sync** | **Not Implemented (Local Only)** | `src/store/garden.ts` persists solely to `AsyncStorage`. |
| **Cloud Photo Storage** | **Not Implemented (Local Only)** | `plant-photo.ts` copies to `Paths.document/plant-photos/`; `plant-photo.web.ts` writes WebP data URIs to `AsyncStorage`. |
| **AI Plant ID & Disease Diagnosis** | **UI + Integration Boundary Only** | `src/features/plant-scanner/scanner-service.ts:74-88` returns `status: "unavailable"`. |
| **Push Notifications (`expo-notifications`)** | **Not Implemented** | Not in `package.json`; `NotificationsScreen` reads local `careScheduleTasks` and `usePreferences`. |
| **Analytics & Crash Reporting** | **Not Implemented** | No Sentry, Crashlytics, PostHog, or Amplitude; `RouteErrorBoundary` (`route-error-boundary.tsx:7`) discards `error`. |

---

## I. Dependency Health

### Command Results (Executed During Audit)
1. **`npm.cmd run typecheck` (`tsc --noEmit`)**: **PASSED** (exit code 0).
2. **`npx.cmd expo install --check`**: **EXITED 1** — 3 pre-existing patch version mismatches:
   - `expo@58.1.3` (expected `~58.1.4`)
   - `expo-router@58.1.0` (expected `~58.1.1`)
   - `react-native-worklets@0.13.0` (expected `0.13.3`)
3. **`npx.cmd expo-doctor`**: **19/20 checks passed**, 1 failed (`Check that packages match versions required by installed Expo SDK` — same 3 pre-existing patch mismatches).
4. **`npx.cmd expo export --platform android --platform ios`**: **PASSED** — iOS `8.9MB` HBC, Android `8.8MB` HBC, 73 assets exported to `dist/`.
5. **`npm.cmd audit`**: **7 moderate severity vulnerabilities** (all transitive, none critical/high):
   - `css-what` `2.0.0 - 8.0.0` (3 moderate advisories: GHSA-4x64-245j-54h4, GHSA-2xp8-p559-r942, GHSA-9j36-46c5-8qff; no upstream fix) via `css-select` -> `react-native-svg` -> `lucide-react-native`.
   - `minimatch` `7.0.0 - 11.0.7` (2 moderate advisories: GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4; `npm audit fix --force` warns of breaking downgrade to `expo@52.0.49`) via `@expo/fingerprint` -> `expo`.
6. **`patch-package` (`patches/react-native-css-interop+0.2.7.patch`)**: Automatically applied on `postinstall` (`package.json:12`) to prevent `ImageBackground` deprecation warnings on React Native 0.88. Needs re-verification if upgrading NativeWind/RN.

---

## J. Production Blockers (P0 & P1)

### P0 – Critical Release Blockers
1. **Replace Mock Auth with Backend Auth + `expo-secure-store`** (`mock-auth-service.ts`, `mock-auth-storage.ts`, `store/auth.ts`).
2. **Remove Hardcoded `DEV_AUTH_OTP = "230703"` and Demo Account Bypass** (`mock-auth-service.ts:14`, `mock-auth-storage.ts:34-45, 71-74`).
3. **Add `android.package`, `android.versionCode`, `ios.bundleIdentifier`, `ios.buildNumber`, and `eas.json`** (`app.json`, new `eas.json`).
4. **Replace Legal `[INSERT ...]` Placeholders & Complete Legal Review** (`privacy-policy.ts`, `terms-of-service.ts`, `LegalPageLayout.tsx`).
5. **Implement Backend Garden/Journal Sync & Cloud Media Storage** (`store/garden.ts`, `plant-photo.ts/.web.ts`, `api-client.ts`).
6. **Add Automated Test Suite & Perform Physical Android/iOS Native QA** (currently 0 test files; native runtime **NOT VERIFIED**).

### P1 – High Priority Pre-Beta Issues
7. **Fix Broken Home Quick Action `"Add a plant"`** (`HomeScreen.tsx:59-61, 86` -> `/add-plant` instead of `HomeDialog.tsx:17`).
8. **Fix Onboarding `Skip` Persistence Bug** (`OnboardingScreen.tsx:255` -> call `completeOnboarding()`).
9. **Fix Hardcoded `palettes.light` in Dark Mode** (`GardenScreen.tsx:156,184`, `GardenControls.tsx:77-78,127`, `DateAddedField.tsx:20-21,62`).
10. **Handle `HomeScreen` `loading`/`loadFailed`, Logout Cache Cleanup, and `dismissTo` Deep-Link Fallbacks** (`HomeScreen.tsx:27,42`, `store/auth.ts:197`, `PlantRoute.tsx:31`, `AddPlantScreen.tsx:135`, `LegalPageLayout.tsx:43`).
11. **Integrate Real AI Plant Scanner Provider (or Gate Behind Feature Flag)** (`scanner-service.ts`) & **Real `expo-notifications` Scheduling**.
12. **Integrate Crash Reporting (`Sentry` / Expo) in `RouteErrorBoundary`** (`route-error-boundary.tsx:7`).

---

## K. Recommended Remediation Roadmap

| Phase | Task | Priority | Complexity | Affected Files / Modules | Dependencies | Acceptance Criteria |
|---|---|---|---|---|---|---|
| **1. Security & Data Integrity** | Clear `useGardenStore`, `pendingScan`, `queryClient`, and `passwordResetCompleted` on logout/exit; add `try/catch` to auth screens | P0 | Small | `src/store/auth.ts`, `src/store/garden.ts`, `scanner-service.ts`, `RegisterScreen.tsx`, `VerifyEmailScreen.tsx`, `ResetPasswordScreen.tsx` | None | Logging out clears all prior user in-memory data; no unhandled rejections on auth screens. |
| **1. Security & Data Integrity** | Scope `defaultGardenView` & `notifications` per user (or reset cleanly) and fix web `AsyncStorage` quota risk by moving photos out of single JSON blob / IndexedDB | P1 | Medium | `src/store/preferences.ts`, `src/store/garden.ts`, `plant-photo.web.ts` | None | Multi-account switching keeps user preferences isolated; 20+ web journal photos do not hit `QuotaExceededError`. |
| **2. Core Bugs & Theme Fixes** | Route Home `"Add a plant"` QuickAction to `/add-plant`; persist Onboarding `Skip`; remove dead `HomeDialog` branches & unused `.js`/`.gitkeep` files | P1 | Small | `HomeScreen.tsx`, `HomeDialog.tsx`, `OnboardingScreen.tsx`, `src/features/authentication/*.js`, `src/features/*/.gitkeep` | None | Tapping `"Add a plant"` opens `/add-plant`; `"Skip"` skips onboarding on cold restart. |
| **2. Core Bugs & Theme Fixes** | Replace hardcoded `palettes.light` with semantic `colors.*`; fix `canGoBack()` fallbacks in `PlantRoute`, `AddPlantScreen`, `LegalPageLayout`; fix `RegisterScreen` submit chaining & strength meter | P1 | Small | `GardenScreen.tsx`, `GardenControls.tsx`, `DateAddedField.tsx`, `PlantRoute.tsx`, `AddPlantScreen.tsx`, `LegalPageLayout.tsx`, `RegisterScreen.tsx` | None | Dark Mode FAB/chips/calendar use dark tokens; deep links navigate back safely without stack errors. |
| **2. Core Bugs & Theme Fixes** | Fix `HomeScreen` `loading`/`loadFailed` handling, `completeTask` double-tap guard, `GardenPreview` card navigation, and `"fertilize"` care kind | P1 | Medium | `HomeScreen.tsx`, `GardenPreview.tsx`, `types.ts`, `plant-care.ts`, `care-schedule.ts` | None | Home shows loader/error cleanly, tapping preview opens `/plant/[id]`, rapid taps don't double-complete. |
| **3. Backend & API Integration** | Connect NestJS/REST auth (`/register`, `/login`, `/otp`, `/password`, `/oauth/google`) + `expo-secure-store` tokens; remove `mock-auth-*` & `DEV_AUTH_OTP` from production | P0 | Large | `src/services/api-client.ts`, `src/store/auth.ts`, `google-auth.ts`, `src/services/mock-auth-*` | Backend API | Real JWT auth, real email OTP, working Google OAuth, zero client-side password storage. |
| **3. Backend & API Integration** | Sync Garden plants, care history, Growth Journal, and cloud photo uploads via React Query + backend API | P0 | Large | `src/store/garden.ts`, `src/lib/query-client.ts`, `plant-photo.*` | Phase 3 Auth + Backend Storage | Multi-device sync works; photos upload to cloud bucket with signed/CDN URLs. |
| **4. AI Scanner & Notifications** | Connect Plant Scanner to Vision/AI ID & diagnosis backend (or hide behind feature flag if deferred) | P1 | Large | `src/features/plant-scanner/scanner-service.ts`, `ScanResultScreen.tsx` | Backend Vision API | Real identification, health status, and recommendations render or gracefully fail with retries. |
| **4. AI Scanner & Notifications** | Integrate `expo-notifications` for local care reminders + FCM/APNs push registration | P1 | Medium | `package.json`, `app.json`, `src/features/notifications/`, `ProfileScreen.tsx` | Native build / EAS | OS permission prompts work on tap; scheduled reminders fire on Android & iOS. |
| **5. Performance & Accessibility** | Virtualize Growth Journal, Care History, Care Schedule, and Notifications with `FlatList`; memoize `HomeScreen`/`CareScheduleScreen`; centralize `useReducedMotion` hook & fix `Overlay` reduced motion + Android `KeyboardAvoidingView` | P1 | Medium | `GrowthJournalScreen.tsx`, `CareHistoryScreen.tsx`, `CareScheduleScreen.tsx`, `NotificationsScreen.tsx`, `HomeScreen.tsx`, `Overlay.tsx`, `AppScreen.tsx` | None | Smooth scrolling with 100+ items; Android forms don't clip behind IME; reduced motion respected everywhere. |
| **6. Testing & Native Device QA** | Set up Jest + React Native Testing Library unit/integration tests; add crash reporting in `RouteErrorBoundary`; test on Android emulator, physical Android, iOS Simulator, and physical iPhone | P0 | Large | `package.json`, `route-error-boundary.tsx`, new `**/__tests__/**` | Native devices / simulators | Critical store/auth/care logic covered by automated tests; full manual QA checklist signed off on Android & iOS. |
| **7. Store Release Preparation** | Configure `android.package`, `android.versionCode`, `ios.bundleIdentifier`, `ios.buildNumber`, `eas.json`, signing credentials; finalize legal copy & store privacy forms; verify `expo install --check` | P0 | Medium | `app.json`, `eas.json`, `privacy-policy.ts`, `terms-of-service.ts` | Legal review + Apple/Google accounts | Signed AAB & IPA build cleanly via EAS and pass App Store / Play Console pre-submission checks. |

### Prioritized Manual QA Checklist (Currently **NOT VERIFIED**)
1. **Native Android & iOS Device Matrix:** Cold splash -> Onboarding (`Skip` & `Get Started`) -> Auth -> Home -> Garden -> Add/Edit/Delete Plant -> Camera & Gallery permissions (allow, deny once, deny permanently -> Open Settings) -> Android activity restoration (`getPendingResultAsync`) -> Growth Journal CRUD + photo delete -> Care Schedule + Care History -> Explore + Care Guide -> Scan -> Notifications -> Profile theme/logout -> Legal links.
2. **Keyboard & Safe Area Matrix:** Test soft keyboard over inputs on `Login`, `Register`, `AddPlant`, `GrowthJournal`, `EditProfileModal`, `ChangePasswordModal` on physical Android (gesture nav + 3-button nav) and iOS (Dynamic Island + home indicator).
3. **Responsive & Theme Matrix:** Verify `320dp`, `360dp`, `393dp`, `430dp` in Light, Dark, and System themes + OS `Reduce Motion` + Large Accessibility Font Scaling (`1.3x`–`1.5x`).

---

## L. Final Release Verdict

| Stage | Verdict | Justification |
|---|---|---|
| **Internal Testing Readiness** | **Ready with conditions** | TypeScript (`tsc --noEmit`) and Android/iOS bundle exports pass, and local-first screens work in-memory/AsyncStorage. Condition: fix Home `"Add a plant"` QuickAction (`HomeScreen.tsx:59-61`), Onboarding `Skip` (`OnboardingScreen.tsx:255`), and understand all auth/AI/push features are local mocks. |
| **Closed Beta Readiness** | **Not ready** | No remote backend or crash reporting (`RouteErrorBoundary` discards errors), no cloud sync (uninstall loses all user plants/photos), unverified native Android/iOS runtime behavior, and missing `android.package` / `ios.bundleIdentifier` / `eas.json` for EAS distribution. |
| **Open Beta Readiness** | **Not ready** | Critical mock-auth vulnerabilities (`DEV_AUTH_OTP = "230703"`, unencrypted `AsyncStorage` auth), zero automated test coverage, and unconnected AI Scanner & push notifications block public testing. |
| **Google Play Production Readiness** | **Not ready** | Blocked by missing `android.package`, `android.versionCode`, release signing / `eas.json`, backend auth/sync, draft `[INSERT ...]` legal placeholders, and **NOT VERIFIED** Android physical device QA. |
| **Apple App Store Production Readiness** | **Not ready** | Blocked by missing `ios` configuration (`bundleIdentifier`, `buildNumber`), missing EAS iOS build setup, unconnected auth/AI/push features (App Store guideline 4.2 / functional completeness risks if Scan/Google Sign-In appear stubbed), draft legal placeholders, and **NOT VERIFIED** iOS physical device QA. |
