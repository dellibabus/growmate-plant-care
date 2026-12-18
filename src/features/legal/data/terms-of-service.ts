import { LEGAL_LAST_UPDATED, type LegalDocument } from "@/features/legal/components/LegalPageLayout";

export const termsOfServiceDocument: LegalDocument = {
  title: "Terms of Service",
  subtitle: "A few simple guidelines for using GrowMate.",
  lastUpdated: LEGAL_LAST_UPDATED,
  intro:
    "Please read these Terms of Service carefully before using GrowMate, operated by [INSERT LEGAL ENTITY / OPERATOR NAME]. By creating an account or using the app, you agree to these terms.",
  siblingLink: {
    label: "Read Privacy Policy",
    href: "/legal/privacy",
  },
  sections: [
    {
      id: "acceptance",
      heading: "1. Acceptance of Terms",
      paragraphs: [
        "By accessing or using GrowMate, you agree to be bound by these Terms of Service and our Privacy Policy. If you do not agree with these terms, please discontinue use of the application.",
      ],
    },
    {
      id: "about",
      heading: "2. About GrowMate",
      paragraphs: [
        "GrowMate is a plant care and gardening assistance application that helps you catalog your plants, track care schedules, browse a local plant library, and keep a Growth Journal on your device.",
      ],
    },
    {
      id: "eligibility-accounts",
      heading: "3. Eligibility and Accounts",
      paragraphs: [
        "You are responsible for providing accurate information when creating a local account, keeping your login credentials secure, and for all activity performed under your account on your device.",
        "In this version, accounts and sessions are stored locally on your device. Third-party OAuth sign-in (such as Google Sign-In) and remote account recovery services are not currently connected.",
      ],
    },
    {
      id: "acceptable-use",
      heading: "4. Acceptable Use",
      paragraphs: [
        "When using GrowMate, you agree not to:",
      ],
      bullets: [
        "Misuse, reverse engineer, or attempt unauthorized access to any connected application systems.",
        "Disrupt or interfere with the normal operation or security of the application.",
        "Store or upload unlawful, infringing, or harmful content.",
        "Abuse future connected services, APIs, or features.",
      ],
    },
    {
      id: "user-content",
      heading: "5. User Content",
      paragraphs: [
        "You retain full ownership of the plant photos, plant names, notes, garden records, and Growth Journal entries you create or select in GrowMate.",
        "You grant GrowMate only the limited permission necessary to store, process, resize (on Web), and display that content locally on your device to provide app functionality.",
      ],
    },
    {
      id: "plant-care-disclaimer",
      heading: "6. Plant Care Information Disclaimer",
      paragraphs: [
        "All plant library descriptions, watering intervals, sunlight notes, soil guidance, fertilizing notes, and gardening tips in GrowMate are provided for general informational purposes only.",
      ],
      bullets: [
        "Actual plant care needs vary widely based on species, pot size, indoor/outdoor climate, season, humidity, and soil conditions.",
        "Always observe your actual plant and soil condition before watering, pruning, or repotting.",
        "GrowMate does not guarantee plant health, survival, or growth outcomes.",
        "Automated AI plant identification and disease diagnosis in Plant Scanner are not connected in this version unless a genuine analysis provider is later integrated.",
      ],
    },
    {
      id: "availability",
      heading: "7. Availability and Modifications",
      paragraphs: [
        "We may update, improve, modify, or temporarily suspend features of GrowMate at any time without prior notice.",
      ],
    },
    {
      id: "third-party-services",
      heading: "8. Third-Party Services",
      paragraphs: [
        "The current version of GrowMate operates locally and does not integrate active third-party cloud storage, OAuth providers, push notification services, or external AI plant analysis providers.",
        "If third-party services are integrated in future updates, their use may be subject to separate terms and privacy policies.",
      ],
    },
    {
      id: "liability",
      heading: "9. Limitation of Liability",
      paragraphs: [
        "To the extent permitted by applicable law, GrowMate is provided on an “as is” and “as available” basis without warranties of any kind. [INSERT LEGAL ENTITY / OPERATOR NAME] will not be liable for indirect or incidental losses, loss of locally stored data, or plant damage arising from use of the application.",
      ],
    },
    {
      id: "termination",
      heading: "10. Termination",
      paragraphs: [
        "You may stop using GrowMate at any time and remove locally stored data by deleting entries or uninstalling the application. We reserve the right to restrict or discontinue access to future connected features if these Terms are violated.",
      ],
    },
    {
      id: "changes",
      heading: "11. Changes to Terms",
      paragraphs: [
        "We may revise these Terms of Service from time to time as GrowMate evolves. Updated terms will be published in the application with a revised Last Updated date.",
      ],
    },
    {
      id: "contact",
      heading: "12. Contact Information",
      paragraphs: [
        "Operator: [INSERT LEGAL ENTITY / OPERATOR NAME]",
        "Support Contact: [INSERT OFFICIAL SUPPORT EMAIL]",
      ],
    },
    {
      id: "governing-law",
      heading: "13. Governing Law",
      paragraphs: [
        "These Terms of Service are governed by the laws of [INSERT APPLICABLE GOVERNING JURISDICTION AFTER LEGAL REVIEW], without regard to conflict-of-law principles.",
      ],
    },
  ],
};
