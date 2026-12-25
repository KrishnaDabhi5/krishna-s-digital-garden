export type SocialLabel = "LinkedIn" | "GitHub" | "X" | "Medium";

export type Site = {
  url: string;
  name: string;
  homeTitle: string;
  email: string;
  resumeUrl: string;
  /** The free AI audit: every primary button opens this booking page. */
  auditUrl: string;
  /** Web3Forms delivers contact-form messages to the inbox. Its access key is public by design (meant for client code). */
  form: { endpoint: string; key: string };
  socials: { label: SocialLabel; href: string }[];
};

/** Site-wide facts. The email lives here and nowhere else. */
export const site: Site = {
  url: "https://krishnadabhi.vercel.app",
  name: "Krishna Dabhi",
  homeTitle: "Krishna Dabhi — AI engineer & consultant for small businesses",
  email: "krishnadabhi59@gmail.com",
  auditUrl: "https://calendly.com/krishnadabhi59/30min",
  form: { endpoint: "https://api.web3forms.com/submit", key: "48d09fc4-77d2-4a4c-8d76-f697f4a40747" },
  /** Served from public/; replace that file to update the résumé. */
  resumeUrl: "/krishna-dabhi-resume.pdf",
  socials: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/krishna-dabhi-b35259251/" },
    { label: "GitHub", href: "https://github.com/krishnadabhi5" },
    { label: "X", href: "https://x.com/KrishnaDabhi59" },
    { label: "Medium", href: "https://medium.com/@krishnadabhi59" },
  ],
};
