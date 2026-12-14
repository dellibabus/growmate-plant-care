# GrowMate

GrowMate is a plant care assistant for Android and iOS. The startup route displays the branded splash after the saved appearance, session, and fonts are ready. A valid session opens Home. Signed-out users go to Login after completing onboarding on the final slide, or to onboarding if they have yet to complete it.

## Local development

Use Node.js 22.13+, 24.3+, or 26+ with npm.

```sh
npm ci
npm start
```

Scan the Metro QR code with a version of Expo Go that supports SDK 58. Use `npm run android` to open an Android emulator or `npm run ios` to open the iOS Simulator on macOS. Run `npm run web` for a local browser preview. On Windows PowerShell, use `npm.cmd` and `npx.cmd` if script execution is disabled.

## Configuration

Copy `.env.example` to `.env` when you have a backend URL. Set `EXPO_PUBLIC_API_BASE_URL` to its full HTTP or HTTPS URL. Expo exposes `EXPO_PUBLIC_` values to the application bundle. Keep credentials and other secrets out of these values.

Expo Router routes live in `app/`. Shared components, theme, state, and service clients live in `src/`. Feature directories under `src/features/` are ready for feature implementation. `src/lib/query-client.ts` owns the React Query client and `src/services/api-client.ts` owns the Axios client.

## Design system

GrowMate is the Plant Care Assistant. Its approved tagline is “Your Plants. Your Garden. Your Growth.” Use the Botanical Premium logo assets in `assets/branding/` and the Inter text styles in `src/theme/typography.ts`.

`src/theme/theme.ts` defines the typed Light and Dark themes. The Zustand store persists the preference with AsyncStorage, and System follows the device or browser appearance. Use `usePreferences.getState().setThemePreference("light")`, `"dark"`, or `"system"` to change it from application code. The root waits for the saved preference before rendering. `useResolvedTheme()` exposes the active tokens, and the theme provider applies the palette to Expo Router, NativeWind, and the status bar.

Use `textPrimary` or `textSecondary` for copy on the background and surface. Use `onPrimary` and `onAccent` for labels on those fills. Pair status indicators with visible labels using `successText`, `warningText`, or `errorText`. Use `border` for decorative separation and `borderStrong` when a boundary is needed to identify a control. Use surface and border contrast to distinguish layers in either theme, with a subtle or raised shadow where depth helps.

### Screen layout standards

- **Safe areas and status bar** — Use the existing `ScreenFrame` for content that owns its insets. Let a native header or bottom bar handle its respective inset when present. The root theme supplies status bar appearance.
- **Padding and scrolling** — Use `layout.screenPaddingHorizontal` (20) for standard content. Apply it to the scroll view’s `contentContainerStyle` on scrollable screens. Keep fixed actions outside the scroll view and give the final item enough space to clear any overlay.
- **Headers and bottom navigation** — Use the heading scale for titles and `layout.minTouchTarget` (48) for controls. Keep navigation labels visible, indicate selection with more than color, and reserve the bottom inset with the bar.
- **Keyboard-aware forms** — Keep the focused field and submit action visible. Use a scrolling form with `keyboardShouldPersistTaps="handled"`. Apply keyboard avoidance as needed and account for any fixed header in the vertical offset.
- **Responsive layout** — Use flexible widths, allow text to wrap and scale, and center forms within `layout.formMaxWidth`. Use `useWindowDimensions` when the available width changes the layout.

## Component library

Import the public components and prop types from `@/components`. The `ui`, `layout`, and `common` barrels are also available for focused imports. Keep screen and overlay state in the caller. Use the approved files in `assets/branding/` when a component needs GrowMate artwork.

- **Text and controls** — Use `AppText` and `AppHeading` with the Inter variants and semantic colors. Buttons accept `primary`, `secondary`, `outline`, and `ghost` variants. Give `AppIconButton` an accessibility label that describes the action. Keep `loading` true until an asynchronous action completes.
- **Forms** — Give each input a visible label or an accessibility label. Pass validation copy through `error` and helper copy through `message`. `AppSearchInput` uses a controlled `value` and `onChangeText`. It supplies a clear action when a value is present, or uses the provided `trailingAction`.
- **Screens and feedback** — Put a fixed `AppHeader` in the `AppScreen` `header` slot. Enable `scrollable` and `keyboardAware` for forms that need both. Use visible badge labels and descriptive loader labels so status is understandable without color alone.
- **Overlays** — `AppModal` and `AppBottomSheet` take controlled `visible` and `onClose` props. Provide a title or accessibility label. The close control, backdrop, and platform dismissal events call `onClose`. Set `closeOnBackdrop={false}` for forms that should stay open after an outside tap.

## Verification

```sh
npm run typecheck
npx expo install --check
npx expo-doctor
npx expo export --platform android --platform ios
```
