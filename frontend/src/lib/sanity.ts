/** Where the content lives. A public id, not a secret: the host needs no setting, and one it has still wins. */
export const SANITY = {
  projectId: import.meta.env.PUBLIC_SANITY_PROJECT_ID || '3lvb508e',
  dataset: import.meta.env.PUBLIC_SANITY_DATASET || 'production',
}
