import { defineCliConfig } from 'sanity/cli'

export default defineCliConfig({
  deployment: { appId: 'cdrqw87bj5ctbysbccv35uaq' },
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID || '3lvb508e',
    dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  },
})
