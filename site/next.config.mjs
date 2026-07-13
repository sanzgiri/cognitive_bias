import path from 'node:path';
import { fileURLToPath } from 'node:url';

const siteRoot = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    root: siteRoot,
  },
  async redirects() {
    return [
      {
        source: '/benjamin_franklin_effect',
        destination: '/ben_franklin_effect',
        permanent: true,
      },
      {
        source: '/extrinsic_incentives_bias',
        destination: '/overjustification_effect',
        permanent: true,
      },
      {
        source: '/extrinsic_incentive_bias',
        destination: '/overjustification_effect',
        permanent: true,
      },
      {
        source: '/just_world_fallacy',
        destination: '/just_world_hypothesis',
        permanent: true,
      },
      {
        source: '/levels_of_processing_effect',
        destination: '/levels_of_processing',
        permanent: true,
      },
      {
        source: '/placement_bias',
        destination: '/serial_position_effect',
        permanent: true,
      },
      {
        source: '/travis_syndrome',
        destination: '/projection_bias',
        permanent: true,
      },
      {
        source: '/value_selection_bias',
        destination: '/confirmation_bias',
        permanent: true,
      },
      {
        source: '/base_rate_neglect',
        destination: '/base_rate_fallacy',
        permanent: true,
      },
      {
        source: '/hot_cold_empathy_gap',
        destination: '/empathy_gap',
        permanent: true,
      },
      {
        source: '/stereotype_bias',
        destination: '/stereotyping_bias',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
