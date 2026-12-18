# GrowMate – Complete Application Screen & Feature Gap Analysis

**Project:** `D:/Delli/growmate-plant-care`  
**Audit Date:** 2026-12-18  
**Scope:** Full-application audit after completion of **Screen 16 – Profile & Settings** (analysis-only; no code modified).

---

## A. Executive Summary

GrowMate is an **Expo SDK 58 / React Native 0.88 / Expo Router** plant care assistant with **16 implemented routes** covering startup/onboarding, local authentication, home dashboard, personal garden CRUD, care scheduling, and profile/settings.

- **Overall Status:** Strong local-first MVP foundation for **Authentication (mock)**, **My Garden**, **Add/Edit Plant**, **Plant Details**, **Care Schedule**, and **Profile & Settings**.
- **Key Gaps Blocking Production:**
  1. **No real backend or API integration:** `src/services/api-client.ts` (`apiClient`) and `src/lib/query-client.ts` (`queryClient`) are configured, but **0 features** call a backend API. Auth, garden data, and preferences live in `AsyncStorage` and in-memory `Map`s (`DEV_AUTH_OTP = "230703"`).
  2. **Stubbed Core Product Pillars:** **Plant Scanner / Intelligence** (`src/features/plant-scanner/`), **Explore / Plant Library** (`src/features/explore/`), **Growth Journal** (`src/features/journal/`), and **Care History** are `.gitkeep` stubs or `"future update"` modal placeholders.
  3. **No Real Notification Infrastructure:** `expo-notifications` is not installed; notification toggles in `/profile` only persist local preferences, and the Home bell icon opens a placeholder modal.
  4. **Google Sign-In Stubbed:** `signInWithGoogleBoundary` (`src/features/authentication/google-auth.ts`) is an unconnected boundary returning an error.
  5. **Minor Navigation & UI Bugs:** Home's Quick Action `"Add a plant"` opens a `"future update"` placeholder modal instead of `/add-plant`; Onboarding `Skip` does not persist completion; `RegisterScreen` Terms/Privacy text is non-interactive; a few Dark Mode controls hardcode `palettes.light` tokens.

---

## Phase 1 – Complete Screen Inventory

### Implemented & Missing Screens

| Screen ID | Screen Name | Route | Status | UI Status | Functionality | Data Source | Dependencies |
|---:|---|---|---|---|---|---|---|
| 1 | Splash | `/` (`app/index.tsx`) | Complete | Implemented | Working | Local storage (`growmate-onboarding-completed`) + `useAuthStore` | `hydratePreferences`, `hydrateAuth`, `findOnboardingEntry` |
| 2 | Onboarding | `/onboarding` (`app/onboarding.tsx`) | Partial | Implemented | Partial (`Skip` doesn't persist) | Static (`onboarding-data.ts`) + Local storage (`onboarding-storage.ts`) | `onboarding-storage` |
| 3 | Login | `/login` (`app/login.tsx`) | Partial | Implemented | Partial (Google Sign-In stubbed) | Local storage (`growmate-mock-auth`) | `useAuthStore`, `mockAuthService`, `google-auth` |
| 4 | Register | `/register` (`app/register.tsx`) | Partial | Implemented | Partial (Terms/Privacy links dead; Google stubbed) | In-memory `pendingRegistrations` | `useAuthStore`, `validation.ts` |
| 5 | Verify Email (OTP) | `/verify-email` (`app/verify-email.tsx`) | Partial | Implemented | Partial (hardcoded `DEV_AUTH_OTP`) | In-memory `pendingRegistrations` -> `AsyncStorage` | `useAuthStore`, `mockAuthService` |
| 6 | Forgot Password | `/forgot-password` (`app/forgot-password.tsx`) | Partial | Implemented | Partial (no real email delivery) | In-memory `pendingPasswordResets` | `useAuthStore`, `mockAuthService` |
| 7 | Reset Password OTP | `/reset-password-otp` (`app/reset-password-otp.tsx`) | Partial | Implemented | Partial (hardcoded `DEV_AUTH_OTP`) | In-memory `pendingPasswordResets` | `useAuthStore`, `mockAuthService` |
| 8 | Reset Password | `/reset-password` (`app/reset-password.tsx`) | Complete | Implemented | Working (mock storage) | `AsyncStorage` (`growmate-mock-auth`) | `useAuthStore`, `mock-auth-storage` |
| 9 | Password Reset Success | `/password-reset-success` (`app/password-reset-success.tsx`) | Complete | Implemented | Working | `useAuthStore` (`passwordResetCompleted`) | `useAuthStore` |
| 10 | Home Dashboard | `/home` (`app/home.tsx`) | Partial | Implemented | Partial (QuickAction `Add` & `Notifications` are placeholders; static tip) | Local storage (`growmate-garden:${userId}`) + Static mock (`home-mock-data.ts`) | `useGardenCollection`, `completeGardenCare` |
| 11 | My Garden | `/garden` (`app/garden.tsx`) | Complete | Implemented | Working | Local storage (`growmate-garden:${userId}`) + Seed mock (`garden-mock-data.ts`) | `useGardenCollection`, `usePreferences` |
| 12 | Add Plant | `/add-plant` (`app/add-plant.tsx`) | Complete | Implemented | Working | Local storage (`growmate-garden:${userId}`) + `expo-image-picker` / `expo-file-system` | `addGardenPlant`, `plant-photo` |
| 13 | Edit Plant | `/plant/[id]/edit` (`app/plant/[id]/edit.tsx`) | Complete | Implemented | Working | Local storage (`growmate-garden:${userId}`) | `PlantRoute`, `AddPlantScreen`, `editGardenPlant` |
| 14 | Plant Details | `/plant/[id]` (`app/plant/[id]/index.tsx`) | Partial | Implemented | Partial (`Care History` & `Growth Journal` are placeholders) | Local storage (`growmate-garden:${userId}`) | `PlantRoute`, `completeGardenCare`, `deleteGardenPlant` |
| 15 | Care Schedule | `/care-schedule` (`app/care-schedule.tsx`) | Complete | Implemented | Working (local schedule) | Local storage (`growmate-garden:${userId}`) + `care-schedule.ts` | `useGardenCollection`, `completeGardenCare` |
| 16 | Profile & Settings | `/profile` (`app/profile.tsx`) | Complete | Implemented | Working (notifications are prefs-only) | `AsyncStorage` (`growmate-mock-auth`, `growmate-preferences`) | `useAuthStore`, `usePreferences`, `expo-constants` |
| 17 | Plant Scanner | *(None — `.gitkeep` in `src/features/plant-scanner/`)* | Missing | Missing | Not working (`HomeUtilityDialog` placeholder) | None | Camera/Image Picker + Plant ID/Diagnosis API |
| 18 | Explore / Plant Library | *(None — `.gitkeep` in `src/features/explore/`)* | Missing | Missing | Not working (`HomeUtilityDialog` placeholder) | None | Plant catalog / articles API or curated dataset |
| 19 | Growth Journal | *(None — `.gitkeep` in `src/features/journal/`)* | Missing | Missing | Not working (`PlantDetailsScreen` placeholder) | None | Per-plant photo/note timeline storage |
| 20 | Care History | *(None)* | Missing | Missing | Not working (`PlantDetailsScreen` placeholder; data exists in `care.history`) | `plant.care.history` in `garden.ts` | `useGardenCollection` |
| 21 | Notifications Center | *(None)* | Missing | Missing | Not working (`HomeUtilityDialog` placeholder) | None | `expo-notifications` + reminder scheduling |

*(Note: `src/features/care-schedule/.gitkeep` and `src/features/plant-details/.gitkeep` are unused legacy stub directories; their actual implementations live in `src/features/garden/screens/CareScheduleScreen.tsx` and `src/features/garden/screens/PlantDetailsScreen.tsx`.)*

---

## Phase 2 – Feature Inventory

### 1. Authentication
| Feature | Status | Current Functionality | Data Source | Dependencies | Additional Work Required |
|---|---|---|---|---|---|
| **Splash** | Implemented | Theme-aware emblem, 1500 ms progress animation, reduced-motion support, routes to `/home`, `/login`, or `/onboarding`. | `AsyncStorage` + `useAuthStore` | `hydrateAuth`, `hydratePreferences`, `onboarding-storage` | None for local flow. |
| **Onboarding** | Implemented (Partial) | 3-slide animated pager with interactive dots; `Get Started` persists completion. | Static (`onboarding-data.ts`) + `AsyncStorage` | `react-native-reanimated` | Persist completion on `Skip` as well (`OnboardingScreen.tsx` line 255). |
| **Registration** | Implemented (Mock) | Full name, email, password, confirm password, terms checkbox; registers pending user in memory. | In-memory `pendingRegistrations` | `validation.ts`, `mockAuthService` | Connect to real `/auth/register` API; wire Terms & Privacy links; add `PasswordStrengthMeter`. |
| **Login** | Implemented (Mock) | Email/password sign-in against `AsyncStorage` accounts (including seeded `demo@growmate.app`). | `AsyncStorage` (`growmate-mock-auth`) | `mockAuthService`, `useAuthStore` | Connect to real `/auth/login` API + token storage (`expo-secure-store`). |
| **Google OAuth** | **Missing (Stubbed)** | `signInWithGoogleBoundary` returns configuration/unconnected error. | Env vars (`EXPO_PUBLIC_GOOGLE_*_CLIENT_ID`) | `google-auth.ts` | Integrate `expo-auth-session` / native Google Sign-In + backend token exchange. |
| **Email OTP Verification** | Implemented (Mock) | 6-digit OTP grid + 30s resend timer; verifies against `DEV_AUTH_OTP = "230703"`. | In-memory `pendingRegistrations` | `OtpInputGrid`, `mockAuthService` | Real email/SMS OTP dispatch & verification endpoint. |
| **Forgot Password / Reset** | Implemented (Mock) | Neutral email request, OTP verification (`230703`), password strength meter, PBKDF2 hash update. | In-memory `pendingPasswordResets` -> `AsyncStorage` | `mockAuthService`, `useAuthStore` | Real backend reset token flow; clear `passwordResetCompleted` on unmount/navigation. |
| **Session Persistence & Logout** | Implemented (Local) | Restores `sessionUserId` on launch; `logout()` clears `sessionUserId` and pending maps. | `AsyncStorage` (`growmate-mock-auth`) | `hydrateAuth`, `useAuthStore` | Replace `sessionUserId` with JWT/refresh-token handling via `expo-secure-store`. |

### 2. Garden Management
| Feature | Status | Current Functionality | Data Source | Dependencies | Additional Work Required |
|---|---|---|---|---|---|
| **My Garden** | Implemented | 2-column grid & 1-column list views, live summary counts, plant count badge, FAB + header Add button. | `AsyncStorage` (`growmate-garden:${userId}`) + 10 seed plants | `useGardenCollection`, `usePreferences` | Sync `view` state if `defaultGardenView` changes while mounted; sync with backend API. |
| **Add / Edit Plant** | Implemented | Name, botanical name, category, location, watering frequency, sunlight, date added (calendar modal), photo. | `AsyncStorage` + local file system / web data URI | `AddPlantScreen`, `src/store/garden.ts` | Backend sync for multi-device access. |
| **Delete Plant** | Implemented | Bottom sheet menu -> confirmation modal; deletes addition or marks seed ID deleted + cleans up photo. | `AsyncStorage` (`deletedSeedIds` / `additions`) | `deleteGardenPlant`, `removePlantPhoto` | Backend DELETE endpoint. |
| **Plant Photo Management** | Implemented | Camera/Gallery via `expo-image-picker`; native copies to `Paths.document/plant-photos/`; web resizes to `1024px` WebP data URI. | Device filesystem (native) / Inline base64 (web) | `plant-photo.ts`, `plant-photo.web.ts` | Cloud object storage (S3/GCS/Supabase) upload for cross-device sync. |
| **Categories, Search & Filters** | Implemented | Filter chips (`All`, `Indoor`, `Outdoor`, `Succulents`, `Herbs`) + multi-term search on name, botanical name, category. | In-memory filtering of `useGardenCollection` | `GardenControls` | None for local scale; server-side search only if catalog grows. |

### 3. Plant Care
| Feature | Status | Current Functionality | Data Source | Dependencies | Additional Work Required |
|---|---|---|---|---|---|
| **Care Schedule** | Implemented | Weekly strip + calendar modal, summary cards (Due Today / Overdue / Completed), plant & task-type filters. | `useGardenCollection` + `care-schedule.ts` | `CareWeekSelector`, `completeGardenCare` | Add fertilizing/repotting task types if needed; clarify `CareSummary` scope vs selected day. |
| **Watering & Soil Reminders** | Implemented (Local) | Calculates next due dates from `wateringIntervals` (1/2/4/7 days) or seed `nextAfterCompletion`. | `plant-care.ts` + `AsyncStorage` | `completeGardenCare` | Custom intervals for `"Custom / Not sure"` (currently falls back to 3 days/defaults). |
| **Fertilizing** | **Missing** | `careKinds` only supports `"water" | "soil" | "general"` (`src/features/garden/types.ts`). | None | Add `"fertilize"` care kind & schedule interval. |
| **Sunlight Recommendations** | Implemented (Basic) | Stores `sunlightPreferences` (`Low light`, `Indirect sunlight`, `Partial sunlight`, `Direct sunlight`) on plant. | `AsyncStorage` | `AddPlantScreen`, `PlantDetailsScreen` | Care tips / species-specific light guidance. |
| **Care History** | **Partial** | `completeGardenCare` appends previous tasks to `plant.care.history`, and `CareScheduleScreen` shows completed items per day, **but** `PlantDetailsScreen`'s `"Care History"` button opens a `"future update"` placeholder modal. | `AsyncStorage` (`plant.care.history`) | `src/store/garden.ts` | Build dedicated Care History view/modal reading `plant.care.history`. |
| **Completion Tracking** | Implemented | One-tap completion on Home (`TodayCare`), Plant Details, and Care Schedule; updates `next` task & `history`. | `AsyncStorage` (`growmate-garden:${userId}`) | `completeGardenCare` | Backend sync. |

### 4. Plant Intelligence
| Feature | Status | Current Functionality | Data Source | Dependencies | Additional Work Required |
|---|---|---|---|---|---|
| **Plant ID (Camera/Image)** | **Missing** | `QuickActions` & Tab Bar `"Scan"` open `HomeUtilityDialog` placeholder; `src/features/plant-scanner/` has only `.gitkeep`. | None | Camera + Vision/ML API | Build Scanner screen, camera/picker flow, and plant ID service. |
| **Plant Information / Disease / Health / Treatment** | **Missing** | Only manual `"healthy" | "attention"` status derived from overdue care. No diagnosis or treatment engine. | None | Plant knowledge base / AI vision API | Build Scan Result & Diagnosis screens with treatment steps. |

### 5. Growth Tracking
| Feature | Status | Current Functionality | Data Source | Dependencies | Additional Work Required |
|---|---|---|---|---|---|
| **Growth Journal / Timeline / Before-After Photos / History** | **Missing** | `src/features/journal/` has only `.gitkeep`; `PlantDetailsScreen` `"Growth Journal"` button opens a `"future update"` modal. | None | Per-plant journal entries + photo storage | Design journal schema, photo timeline UI, and entry creation flow. |

### 6. Explore
| Feature | Status | Current Functionality | Data Source | Dependencies | Additional Work Required |
|---|---|---|---|---|---|
| **Plant Discovery / Articles / Tips / Categories / Search** | **Missing** | `QuickActions` & Tab Bar `"Explore"` open `HomeUtilityDialog` placeholder; `src/features/explore/` has only `.gitkeep`. Home shows 1 static `gardeningTip`. | Static (`gardeningTip` in `home-mock-data.ts`) | Plant database / CMS API | Build Explore screen, search, category browsing, and plant care guide detail view. |

### 7. Notifications
| Feature | Status | Current Functionality | Data Source | Dependencies | Additional Work Required |
|---|---|---|---|---|---|
| **Notification Preferences** | Implemented (Prefs Only) | `/profile` persists `wateringReminders`, `plantCareReminders`, `generalNotifications` with explicit local-only disclosure. | `AsyncStorage` (`growmate-preferences`) | `usePreferences` | Connect toggles to actual `expo-notifications` channel/scheduler permissions. |
| **Watering / Care Push & Local Scheduling** | **Missing** | `expo-notifications` is not installed; Home bell button opens `HomeUtilityDialog` placeholder. | None | `expo-notifications`, OS permissions | Install `expo-notifications`, request permissions, schedule local/push triggers from `careScheduleTasks`. |

### 8. Profile & Settings
| Feature | Status | Current Functionality | Data Source | Dependencies | Additional Work Required |
|---|---|---|---|---|---|
| **Profile Management** | Implemented | Displays real `user.name`, `user.email`, `Verified` badge, `AppAvatar` initials; `Edit Profile` updates `name`. | `AsyncStorage` (`growmate-mock-auth`) | `useAuthStore.updateProfile` | Add profile photo upload if user avatars are desired; sync with backend. |
| **Theme Settings** | Implemented | `Light` / `Dark` / `System` selector applies immediately and persists. | `AsyncStorage` (`growmate-preferences`) | `usePreferences`, `ThemeProvider` | None. |
| **Account Settings** | Implemented | Account Information modal + Change Password modal (`matchesPassword` + `createPasswordVerifier`). | `AsyncStorage` (`growmate-mock-auth`) | `useAuthStore.changePassword` | Connect to backend account/password endpoints. |
| **Privacy & Terms** | **Missing** | No Privacy Policy or Terms routes exist; `RegisterScreen` shows non-clickable styled text. | None | Legal copy / routes or external URLs | Add Privacy Policy & Terms screens or hosted links; link from `RegisterScreen` and `ProfileScreen`. |
| **About** | Implemented | `About GrowMate` modal displays app name, tagline, and version (`v0.1.0`) from `expo-constants`. | `app.json` via `expo-constants` | `Constants.expoConfig?.version` | None. |
| **Logout** | Implemented | Confirmation modal -> `useAuthStore.logout()` -> `router.replace("/login")`. | `AsyncStorage` (`growmate-mock-auth`) | `useAuthStore` | Revoke backend/push tokens on logout when backend exists. |

---

## Phase 3 – Navigation Audit

### Verified Flows
| Flow | Implementation | Status |
|---|---|---|
| **Home -> Garden** | `HomeTabBar` (`destination === "garden"`) and `GardenPreview` (`onViewAll`) -> `router.navigate("/garden")` | Working |
| **Home -> Care Schedule** | `TodayCare` (`onViewAll`) -> `router.push("/care-schedule")` | Working |
| **Garden -> Add Plant** | `GardenScreen` FAB (`openAdd`) & header button -> `router.push("/add-plant")` | Working |
| **Garden -> Plant Details** | `GardenScreen` (`openPlant`) -> `router.push({ pathname: "/plant/[id]", params: { id: plant.id } })` | Working |
| **Plant Details -> Edit Plant** | `PlantDetailsScreen` (`edit()`) -> `router.push({ pathname: "/plant/[id]/edit", params: { id: plant.id } })` | Working |
| **Plant Details -> Care Schedule** | `PlantDetailsScreen` (`View Care Schedule`) -> `router.push({ pathname: "/care-schedule", params: { plantId: plant.id } })` | Working |
| **Profile Navigation** | `HomeTabBar` (`"profile"`) on Home, Garden, and Profile -> `router.navigate("/profile")`; Profile -> Home (`dismissTo("/home")`) / Garden (`navigate("/garden")`) | Working |
| **Login / Register / OTP / Reset** | Full auth stack with `<Redirect>` guards on `/login`, `/register`, `/verify-email`, `/forgot-password`, `/reset-password-otp`, `/reset-password`, `/password-reset-success` | Working |
| **Logout & Session Restoration** | `ProfileScreen` -> `LogoutConfirmModal` -> `logout()` -> `router.replace("/login")`; cold start `/` -> `hydrateAuth()` -> `/home` | Working |

### Navigation Issues Found
1. **Broken Quick Action on Home (`HomeScreen.tsx` line 79):** `QuickActions` passes `"add"` to `onAction={setDialog}`, which opens `HomeUtilityDialog` (`"Adding plants will be available in a future update."`) instead of navigating to `/add-plant` (even though `/add-plant` is fully implemented and `GardenScreen.tsx` line 93–94 navigates to `/add-plant` for `"add"`).
2. **Placeholder Tab & Header Destinations:** `Home -> Scan`, `Home -> Explore`, `Garden -> Scan`, `Garden -> Explore`, `Profile -> Scan`, `Profile -> Explore`, and `Home -> Notifications (bell)` all open `HomeUtilityDialog` placeholders because those screens do not exist yet.
3. **Placeholder Buttons on `PlantDetailsScreen`:** `"Care History"` and `"Growth Journal"` open `"future update"` modals.
4. **Non-interactive Legal Links on `RegisterScreen` (`RegisterScreen.tsx` lines 231–241):** `"Terms of Service"` and `"Privacy Policy"` are styled as links (`colors.primary`) inside the checkbox row but only toggle the checkbox.
5. **Onboarding `Skip` Persistence Gap (`OnboardingScreen.tsx` line 255):** `Skip` calls `router.replace("/login")` without `saveOnboardingCompletion()`, causing cold-start `/` to send unauthenticated users back to `/onboarding`.
6. **Stale `passwordResetCompleted` Flag (`useAuthStore`):** Not cleared when leaving `/password-reset-success`, so navigating back to `/reset-password` before logging in redirects back to `/password-reset-success`.
7. **Duplicate/Unused Legacy Stubs:** `src/features/care-schedule/.gitkeep` and `src/features/plant-details/.gitkeep` exist alongside the actual screens in `src/features/garden/screens/`. Also, `src/features/authentication/` contains compiled `.js` files (`google-auth.js`, `types.js`, `validation.js`) next to `.ts` files.

---

## Phase 4 – Data & Backend Readiness

### Data Classification
| Feature / Store | Classification | Details |
|---|---|---|
| `apiClient` (`src/services/api-client.ts`) & `queryClient` (`src/lib/query-client.ts`) | **Unused Infrastructure** | Configured (`EXPO_PUBLIC_API_BASE_URL`), but no endpoints are called anywhere. |
| **Auth & User Accounts** (`mock-auth-service.ts`, `mock-auth-storage.ts`, `useAuthStore`) | **Persisted Local Data + In-Memory Maps** | Accounts & `sessionUserId` persisted in `AsyncStorage` (`growmate-mock-auth`); pending OTPs in `Map`s with hardcoded `DEV_AUTH_OTP = "230703"`. |
| **Google Auth** (`google-auth.ts`) | **UI Placeholder / Stub** | No OAuth token exchange. |
| **Garden & Care Tasks** (`src/store/garden.ts`) | **Persisted Local Data + Static Seed Data** | Merged with 10 static `mockGardenPlants` and persisted per user in `AsyncStorage` (`growmate-garden:${userId}`). |
| **Plant Photos** (`plant-photo.ts`, `plant-photo.web.ts`) | **Persisted Local Data** | Native copies to `Paths.document/plant-photos/`; Web stores resized WebP data URIs in `AsyncStorage`. |
| **Theme, Garden View & Notification Prefs** (`src/store/preferences.ts`) | **Persisted Local Data** | Stored in `AsyncStorage` (`growmate-preferences`). |
| **Onboarding Completion** (`onboarding-storage.ts`) | **Persisted Local Data** | Stored in `AsyncStorage` (`growmate-onboarding-completed`). |
| **Home Tip & Hero Image** (`home-mock-data.ts`) | **Static Mock Data** | Hardcoded `gardeningTip` and `overviewImage`. |
| **Scan, Explore, Growth Journal, Push Notifications** | **UI Placeholder Only** | No data layer or persistence. |

### Security & Backend Requirements
> **Important:** Local mock authentication is **not production-grade security**. While PBKDF2-SHA256 (`600_000` iterations) is used for non-demo local accounts, `demo@growmate.app` uses a public SHA-256 hash (`publicDemoPasswordHash`), OTPs are hardcoded (`"230703"`), pending registration passwords sit in memory, and `AsyncStorage` is unencrypted.

To reach production readiness, GrowMate requires:
1. **Auth & Session API:** Real registration, email/SMS OTP delivery, login, OAuth token exchange (Google), password reset, and `expo-secure-store` token persistence.
2. **Garden & Care Sync API:** Remote database for plants, care schedules, completion history, and multi-device sync.
3. **Media Storage:** Cloud bucket upload (e.g., S3/GCS/Supabase) for plant photos and user avatars instead of local file paths / base64 in `AsyncStorage`.
4. **Plant Intelligence & Content APIs:** Vision/ML plant identification & disease diagnosis service, plus a curated/CMS-backed Explore plant catalog and care guides.
5. **Notification Infrastructure:** `expo-notifications` local scheduling + optional FCM/APNs push service.

---

## Phase 5 – UI/UX Quality Audit

Based on code inspection and existing screenshots in `docs/screenshots/screen-11/` through `screen-15/`:

- **Responsive Widths (320, 360, 393, 430dp):**
  - Existing screenshots for Home (`home-light-320.png`..`home-dark-430.png`), Garden (`garden-light-grid-320.png`..`garden-dark-grid-393.png`), Add Plant, Plant Details, and Care Schedule show clean alignment, readable Inter typography, and no horizontal overflow or bottom-nav overlap.
  - **Minor 320dp observation:** On `garden-light-grid-320.png`, the horizontal category filter row clips `"Succulents"` at the right edge (scrollable, but no visual scroll fade).
- **Dark Mode Issues (Hardcoded `palettes.light` Tokens):**
  - `src/features/garden/screens/GardenScreen.tsx`: Floating `+` FAB (`styles.add`) hardcodes `palettes.light.primary` and `palettes.light.onPrimary` instead of `colors.primary` / `colors.onPrimary`.
  - `src/features/garden/components/GardenControls.tsx`: Selected category chip hardcodes `palettes.light.primary` and `palettes.light.onPrimary`.
  - `src/features/garden/components/DateAddedField.tsx`: Calendar `selectedFill`, `selectedText`, and `todayDot` hardcode `palettes.light.*`.
- **State & UX Consistency:**
  - `GardenScreen.tsx` initializes `view` with `useState(defaultGardenView)`; if a user changes `Default garden view` on `/profile` and returns to an already-mounted `/garden` tab, `GardenScreen` keeps its prior local `view` state until remounted.
  - `HomeScreen.tsx` `unread` notification badge is `useState(true)` and resets to unread on remount.
  - `CareScheduleScreen.tsx`: `CareSummary` displays totals across all days (`groupCareTasks(filtered)`), while the list below displays only `selectedDay` (`tasksForDay(...)`), and seed overdue items without a date display `"Due date unavailable"` (`care-schedule-light.png`).
  - `HomeSection.tsx` line 27 has a commented-out `<ChevronRight />` icon in `"View all"`.
- **Safe Area, Keyboard & Accessibility:**
  - `AppScreen` / `ScreenFrame`, `HomeScreen`, `GardenScreen`, `AddPlantScreen`, and `ProfileScreen` properly separate top/side safe areas from bottom navigation insets, enforce `layout.minTouchTarget` (48dp), use `keyboardShouldPersistTaps="handled"`, and support `useReducedMotion()` / `AccessibilityInfo.isReduceMotionEnabled()`.
  - **Untested on Browser/Native for Screen 16:** Live visual verification and Light/Dark screenshots of `/profile` were blocked because Chrome DevTools remote debugging was not active.

---

## Phase 6 – Missing Screen Discovery

Based on existing stubs (`src/features/*`) and active UI placeholders (`HomeUtilityDialog`, `PlantDetailsScreen`):

1. **Plant Scanner & Diagnosis (`/scan`) — Priority: P1**
   - **Why Needed / Problem Solved:** `"Scan"` is one of the 5 primary bottom navigation tabs and a Home Quick Action; currently opens a dead-end modal.
   - **Main Functionality:** Camera/gallery capture, plant species identification, health/disease analysis, treatment recommendations, and one-tap `"Add to My Garden"`.
   - **Dependencies:** `expo-image-picker` / camera, Plant ID & diagnosis API.
2. **Explore / Plant Library & Care Guide (`/explore` + `/explore/[slug]`) — Priority: P1**
   - **Why Needed / Problem Solved:** `"Explore"` is one of the 5 primary bottom navigation tabs and a Home Quick Action; currently opens a dead-end modal.
   - **Main Functionality:** Searchable plant catalog by category/light/watering difficulty, care guides, and `"Add to My Garden"` prefill.
   - **Dependencies:** Curated plant dataset or backend CMS API.
3. **Care History (`/plant/[id]/history` or modal/sheet) — Priority: P1**
   - **Why Needed / Problem Solved:** `PlantDetailsScreen` has a `"Care History"` button that opens a placeholder modal, even though `plant.care.history` is already recorded in `src/store/garden.ts`.
   - **Main Functionality:** Chronological log of completed watering, soil checks, and general care per plant.
   - **Dependencies:** `useGardenCollection` (already available locally).
4. **Growth Journal (`/plant/[id]/journal`) — Priority: P2**
   - **Why Needed / Problem Solved:** `src/features/journal/` is stubbed and `PlantDetailsScreen` has a `"Growth Journal"` placeholder button.
   - **Main Functionality:** Timestamped growth notes, progress photos, and before/after comparison timeline per plant.
   - **Dependencies:** Journal store/API + `plant-photo` storage.
5. **Notifications Center (`/notifications`) — Priority: P2**
   - **Why Needed / Problem Solved:** Home header has a bell icon with an unread dot that currently opens a placeholder modal.
   - **Main Functionality:** Feed of overdue/due-today reminders, notification permission prompt, and mark-all-read state.
   - **Dependencies:** `expo-notifications`, `careScheduleTasks`, `usePreferences`.
6. **Legal / Privacy & Terms (`/legal/privacy`, `/legal/terms`) — Priority: P0 (Store Requirement)**
   - **Why Needed / Problem Solved:** Required for App Store / Play Store submission and referenced on `RegisterScreen`.
   - **Main Functionality:** Readable Privacy Policy and Terms of Service content (or verified external links).
   - **Dependencies:** Legal copy.

*(Subscription / Premium is **not** recommended at this stage; no monetization scope or paywall dependencies exist in the codebase.)*

---

## Phase 7 – Final Report & Roadmap

### B. Completed Screens
- **Splash** (`/`), **Reset Password** (`/reset-password`), **Password Reset Success** (`/password-reset-success`), **My Garden** (`/garden`), **Add Plant** (`/add-plant`), **Edit Plant** (`/plant/[id]/edit`), **Care Schedule** (`/care-schedule`), **Profile & Settings** (`/profile`).

### C. Partially Completed Screens
- **Onboarding** (`/onboarding`) — `Skip` does not persist completion.
- **Login** (`/login`), **Register** (`/register`), **Verify Email** (`/verify-email`), **Forgot Password** (`/forgot-password`), **Reset Password OTP** (`/reset-password-otp`) — local mock auth only; Google Sign-In stubbed; `RegisterScreen` Terms/Privacy non-interactive.
- **Home** (`/home`) — Quick Action `"Add a plant"` opens placeholder instead of `/add-plant`; `"Notifications"` is a placeholder; tip is static.
- **Plant Details** (`/plant/[id]`) — `"Care History"` and `"Growth Journal"` buttons open placeholder modals.

### D. Missing Screens
- **Plant Scanner / Diagnosis**, **Explore / Plant Library**, **Care History**, **Growth Journal**, **Notifications Center**, and **Privacy Policy / Terms of Service**.

### E. Missing Features
- Backend API integration & `expo-secure-store` auth tokens; Google OAuth; real email/SMS OTP; push/local notifications (`expo-notifications`); plant species ID & disease diagnosis; growth journal timeline; fertilizing care kind; cloud photo storage.

### F. Backend Requirements
- Auth endpoints (`/register`, `/login`, `/otp/verify`, `/password/reset`, `/oauth/google`), Garden & Care CRUD sync, Cloud media upload, Plant Knowledge/AI Vision API, and Push Notification tokens.

### G. Navigation Issues
- Fix Home `QuickActions` `"add"` -> `router.push("/add-plant")`.
- Persist onboarding completion on `Skip`.
- Wire `RegisterScreen` Terms & Privacy links.
- Clear `passwordResetCompleted` on exit from `/password-reset-success`.
- Remove unused `.gitkeep` stub directories (`src/features/care-schedule`, `src/features/plant-details`) and stray `.js` files in `src/features/authentication/`.

### H. UI/UX Issues
- Replace hardcoded `palettes.light` tokens in `GardenScreen.tsx`, `GardenControls.tsx`, and `DateAddedField.tsx` with `useResolvedTheme().colors`.
- Sync `GardenScreen` `view` state when `defaultGardenView` preference changes.
- Add `PasswordStrengthMeter` and `onSubmitEditing` to `RegisterScreen`.
- Capture and visually verify Light/Dark screenshots of Screen 16 (`/profile`).

### I. Recommended Development Roadmap

| Priority | Task | Complexity |
|---|---|---|
| **P0 – Critical** | Fix Home `QuickActions` `"Add a plant"` -> `/add-plant` & Onboarding `Skip` persistence | Small |
| **P0 – Critical** | Add Privacy Policy & Terms of Service screens/links (store & `RegisterScreen` compliance) | Small |
| **P0 – Critical** | Replace mock auth (`mockAuthService`, `DEV_AUTH_OTP`) with real backend API + `expo-secure-store` | Large |
| **P0 – Critical** | Add backend Garden, Care & Cloud Photo sync (multi-device persistence) | Large |
| **P1 – High** | Implement Care History view using existing `plant.care.history` data | Small |
| **P1 – High** | Implement Explore / Plant Library & Care Guide (`/explore`) | Medium |
| **P1 – High** | Implement Plant Scanner & Diagnosis (`/scan`) | Large |
| **P1 – High** | Integrate `expo-notifications` for real watering/care reminders + Notifications Center | Medium |
| **P1 – High** | Fix hardcoded `palettes.light` dark-mode tokens in Garden & DateAddedField | Small |
| **P2 – Medium** | Implement Growth Journal timeline & before/after photos (`/plant/[id]/journal`) | Medium |
| **P2 – Medium** | Connect Google Sign-In (`google-auth.ts`) to OAuth provider + backend | Medium |
| **P2 – Medium** | Add `"fertilize"` care kind & custom watering interval picker | Small |
| **P3 – Optional** | Clean up unused `.gitkeep` stubs & compiled `.js` artifacts in `src/features/authentication/` | Small |

### J. Production Readiness Assessment

- **Verified Facts:**
  - `npm.cmd run typecheck` (`tsc --noEmit`) passed with exit code 0 after Screen 16.
  - `npx.cmd expo export --platform android --platform ios` succeeded, producing both iOS and Android Hermes bundles in `dist/`.
  - `npx.cmd expo-doctor` passed 19/20 checks (1 pre-existing patch mismatch warning on `expo`, `expo-router`, `react-native-worklets`).
  - `app.json` configures Android adaptive icons, `BLOCKED_PERMISSIONS` (`READ_EXTERNAL_STORAGE`), `expo-image-picker` permissions, and `expo-splash-screen`.
- **Untested / Assumptions:**
  - **Native Android & iOS runtime testing** (device/emulator camera, gallery permissions, splash transition, hardware back button) has **not** been executed in this audit; web bundle/screenshots cannot substitute for native verification.
  - **Screen 16 (`/profile`) browser screenshots** were not captured because Chrome DevTools remote debugging was unavailable.
  - **Play Store / App Store Readiness:** **Not ready for production release.** Missing real backend auth/persistence, privacy policy/terms routes, `android.package` / `ios.bundleIdentifier` in `app.json`, and completion of the stubbed Scan/Explore/Notification features.
