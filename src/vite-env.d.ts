/// <reference types="vite/client" />

/** The year the site was built, so server and browser render the same footer. */
declare const __BUILD_YEAR__: number;

interface ImportMetaEnv {
  /** Form service endpoint, e.g. https://api.web3forms.com/submit. Without it the contact form opens a mailto. */
  readonly VITE_FORM_ENDPOINT?: string;
  /** The form service's public access key. */
  readonly VITE_FORM_KEY?: string;
}
