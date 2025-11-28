import Link from 'next/link';
import { getSortedBiasesData } from '../lib/biases';

export default function Home() {
  const allBiasesData = getSortedBiasesData();

  // Group by Category
  const biasesByCategory = allBiasesData.reduce((acc, bias) => {
    const category = bias.category || 'Uncategorized';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(bias);
    return acc;
  }, {});

  const categories = Object.keys(biasesByCategory).sort();

  return (
    <div className="container">
      <header className="site-header">
        <h1>Cognitive Biases</h1>
        <p>A comprehensive library of thinking errors and heuristics.</p>
      </header>

      <main>
        {categories.map((category) => (
          <section key={category} className="category-section">
            <h2>{category}</h2>
            <div className="grid">
              {biasesByCategory[category].map((bias) => (
                <Link href={`/${bias.id}`} key={bias.id} className="card">
                  <h3>{bias.title}</h3>
                  <p className="subtitle">{bias.subcategory}</p>
                  <p className="description">{bias.short_definition}</p>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </main>

      <footer className="site-footer">
        <p>Generated with AI. Verify with primary sources.</p>
      </footer>
    </div>
  );
}
