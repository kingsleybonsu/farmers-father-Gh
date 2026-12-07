import { Link } from 'react-router-dom';

function HomeHero({ isAuthenticated }) {
  const handleScrollToMarketplace = (e) => {
    e.preventDefault();
    const marketplaceEl = document.getElementById('marketplace');
    if (marketplaceEl) {
      marketplaceEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="hero-section">
      <div className="hero-copy">
        <p className="eyebrow">Fresh from Ghanaian farms</p>
        <h1>Buy straight from the farmer.</h1>
        <p>
          Browse farms near you, send an order request, and pay only when you see your produce.
        </p>
        <div className="hero-actions">
          {isAuthenticated ? (
            <Link className="primary-button hero-button" to="/dashboard">
              Go to Dashboard
            </Link>
          ) : (
            <Link className="primary-button hero-button" to="/register">
              Become a Farmer
            </Link>
          )}
          <a
            className="secondary-button hero-button"
            href="#marketplace"
            onClick={handleScrollToMarketplace}
          >
            View Available Produce
          </a>
        </div>
      </div> 
    </section>
  );
}

export default HomeHero;
