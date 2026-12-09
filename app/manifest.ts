import type { MetadataRoute } from 'next';
import { PWA_MANIFEST_CONFIG } from '../src/lib/pwa';

export default function manifest(): MetadataRoute.Manifest {
  return PWA_MANIFEST_CONFIG;
}
