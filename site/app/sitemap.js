import { getSortedBiasesData } from '../lib/biases.js';
import { absoluteUrl } from '../lib/site.js';

export default function sitemap() {
  const biases = getSortedBiasesData();

  return [
    {
      url: absoluteUrl('/'),
      changeFrequency: 'weekly',
      priority: 1,
    },
    ...biases.map((bias) => ({
      url: absoluteUrl(`/${bias.id}`),
      changeFrequency: 'monthly',
      priority: 0.7,
    })),
  ];
}
