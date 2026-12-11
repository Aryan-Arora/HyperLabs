interface ImportMetaEnv {
  /** Where the contact form posts. Unset until a form provider is chosen (see src/scripts/contact-form.ts). */
  readonly PUBLIC_CONTACT_ENDPOINT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
