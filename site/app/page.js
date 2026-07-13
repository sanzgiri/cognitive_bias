import { Suspense } from 'react';
import Link from 'next/link';
import { getSortedBiasesData } from '../lib/biases';
import { CREATOR_NAME, CREATOR_URL } from '../lib/site';
import BiasExplorer from './BiasExplorer';

export default function Home() {
  const allBiasesData = getSortedBiasesData();
  const categoryCount = new Set(allBiasesData.map((bias) => bias.category)).size;

  return (
    <div className="container">
      <header className="site-header">
        <p className="eyebrow">A field guide to how minds mislead themselves</p>
        <h1>Cognitive Bias Encyclopedia</h1>
        <p>
          Explore {allBiasesData.length} recurring patterns in judgment, memory,
          attention, decisions, and social reasoning across {categoryCount} categories.
        </p>
      </header>

      <main>
        <Suspense fallback={<p>Loading the bias index…</p>}>
          <BiasExplorer biases={allBiasesData} />
        </Suspense>
      </main>

      <footer className="site-footer">
        <p>AI-assisted educational content. Verify consequential claims with primary sources.</p>
        <p>
          Created by <Link href={CREATOR_URL}>{CREATOR_NAME}</Link> and maintained as an open-source project.
        </p>
      </footer>
    </div>
  );
}
