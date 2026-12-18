import { LEGAL_LAST_UPDATED, type LegalDocument } from "@/features/legal/components/LegalPageLayout";

export const privacyPolicyDocument: LegalDocument = {
  title: "Privacy Policy",
  subtitle: "Your privacy matters to us.",
  lastUpdated: LEGAL_LAST_UPDATED,
  intro:
    "This Privacy Policy explains how GrowMate (“we”, “us”, or “[INSERT LEGAL ENTITY / OPERATOR NAME]”) handles information when you use the GrowMate mobile and web application.",
  siblingLink: {
    label: "Read Terms of Service",
    href: "/legal/terms",
  },
  sections: [
    {
      id: "introduction",
      heading: "1. Introduction",
      paragraphs: [
        "GrowMate is a plant care and garden management assistant designed to help you organize your plants, follow care schedules, and record growth observations.",
        "In the current version of the application, GrowMate operates locally on your device without transmitting your personal garden records or photos to a remote backend server.",
      ],
    },
    {
      id: "information-we-collect",
      heading: "2. Information We Collect",
      paragraphs: [
        "Information you enter directly into the app includes:",
      ],
      bullets: [
        "Account details: Display name, email address, and password created or entered during local registration, login, verification, and profile editing.",
        "Garden and plant records: Plant common and scientific names, categories, indoor/outdoor location, watering frequency, sunlight preference, and date added.",
        "Care schedules and history: Completed watering, soil check, and general care activity records.",
        "Growth Journal entries: Entry titles, observation notes, entry dates, and optional attached photos.",
        "App preferences: Theme choice (Light, Dark, or System), default garden view (Grid or List), notification preference toggles, and read/dismissed notification states.",
      ],
    },
    {
      id: "automatic-info",
      heading: "Automatically Handled Local Data",
      paragraphs: [
        "To keep the app working smoothly on your device, GrowMate locally records operational state such as your active local session identifier, entry timestamps (createdAt / updatedAt), onboarding completion state, and your device’s light/dark appearance mode when System theme is selected.",
        "GrowMate does not currently include third-party advertising SDKs or behavioral analytics trackers.",
      ],
    },
    {
      id: "camera-photos",
      heading: "3. Camera and Photo Library Permissions",
      paragraphs: [
        "GrowMate requests access to your device camera or photo library only when you explicitly tap a camera or gallery action in Add/Edit Plant, Growth Journal, or Plant Scanner. Permissions are never requested on initial screen launch.",
      ],
      bullets: [
        "Camera access lets you capture a new photo of a plant or growth milestone.",
        "Photo library access lets you select an existing plant image from your device.",
        "On Android and iOS, selected photos for My Garden and Growth Journal are copied into the app’s local document directory (`plant-photos`). On Web, selected photos are resized in the browser and saved locally as data URIs.",
        "Selected photos are used only to display your plants and journal entries locally or preview them in Plant Scanner. Photos are not uploaded to cloud storage.",
      ],
    },
    {
      id: "how-we-use",
      heading: "4. How We Use Information",
      paragraphs: [
        "Information stored by GrowMate is used strictly to provide core app features on your device:",
      ],
      bullets: [
        "Displaying and managing your personal plant collection.",
        "Calculating upcoming or overdue care tasks and recording care history.",
        "Displaying your Growth Journal timeline and plant photos.",
        "Saving your theme, default garden view, and notification preferences.",
        "Supporting plant photo selection and preview in Plant Scanner. Automated AI plant identification and disease diagnosis are not connected in this version.",
      ],
    },
    {
      id: "storage-retention",
      heading: "5. Data Storage and Retention",
      paragraphs: [
        "Your account records, user-scoped Garden data, Growth Journal entries, and preferences are stored locally on your device via AsyncStorage and local app file storage.",
        "Because there is no remote backend or cloud synchronization in this version, data is not backed up to external servers or synced across multiple devices. Clearing app data or uninstalling GrowMate deletes your locally stored records and photos.",
      ],
    },
    {
      id: "data-sharing",
      heading: "6. Data Sharing",
      paragraphs: [
        "GrowMate does not sell your personal information and does not currently share your account, plant, or photo data with third-party data processors, advertisers, or external AI services.",
        "Google Sign-In is not connected in this version, and no external API requests are sent during normal app usage.",
      ],
    },
    {
      id: "notifications",
      heading: "7. Notifications",
      paragraphs: [
        "The Notifications Center displays local, in-app alerts derived from your Care Schedule and Garden status, and your notification toggles save device preferences locally.",
        "Real device push notifications and background OS reminder scheduling are not connected in this version.",
      ],
    },
    {
      id: "security",
      heading: "8. Data Security",
      paragraphs: [
        "Local account passwords created or updated in GrowMate are stored as salted cryptographic hashes rather than plain text inside device AsyncStorage. However, local device storage is not end-to-end encrypted, and no security system or device storage mechanism can be guaranteed completely immune to unauthorized access.",
        "Please protect access to your physical device and avoid reusing sensitive passwords across unrelated services.",
      ],
    },
    {
      id: "privacy-rights",
      heading: "9. Your Privacy Rights",
      paragraphs: [
        "Depending on where you live, you may have rights regarding access, correction, or deletion of personal information. Within GrowMate, you can edit your display name in Profile, edit or remove plants and Growth Journal entries, or clear local app data on your device.",
        "Because this version operates locally without a remote account server, there is no automated server-side account deletion endpoint. For privacy questions or assistance, contact [INSERT OFFICIAL PRIVACY CONTACT EMAIL].",
      ],
    },
    {
      id: "childrens-privacy",
      heading: "10. Children’s Privacy",
      paragraphs: [
        "GrowMate is intended for a general gardening audience and is not directed at young children. Because this build operates locally on the user’s device, we do not knowingly collect personal information from children on remote servers.",
        "If a parent or guardian believes personal information has been stored inappropriately or has questions about children’s privacy, please contact [INSERT OFFICIAL PRIVACY CONTACT EMAIL].",
      ],
    },
    {
      id: "changes",
      heading: "11. Changes to This Policy",
      paragraphs: [
        "We may update this Privacy Policy from time to time—especially if backend synchronization, cloud photo storage, OAuth sign-in, analytics, AI plant analysis, or push notifications are introduced. The latest version and its effective date will be published inside the app.",
      ],
    },
    {
      id: "contact",
      heading: "12. Contact Us",
      paragraphs: [
        "Operator: [INSERT LEGAL ENTITY / OPERATOR NAME]",
        "Privacy Contact: [INSERT OFFICIAL PRIVACY CONTACT EMAIL]",
      ],
    },
  ],
};
