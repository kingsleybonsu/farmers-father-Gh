import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import api from '../api/axios.js';
import { getUserFriendlyErrorMessage } from '../api/errorMessage.js';
import { useCart } from '../context/CartContext.jsx';
import {
  FaArrowLeft,
  FaCircleInfo,
  FaMinus,
  FaPerson,
  FaPersonDress,
  FaPlus,
  FaTractor,
  FaWheatAwn,
} from 'react-icons/fa6';

const avatarStyles = {
  male: { icon: FaPerson },
  female: { icon: FaPersonDress },
  neutral: { icon: FaWheatAwn },
  farm: { icon: FaTractor },
};

const produceStatusLabels = {
  available: 'Available',
  sold_out: 'Sold out',
  coming_soon: 'Coming soon',
};

function FarmerProduceItem({ item, farmerId, farmName, highlightedProduceId }) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const confirmationTimer = useRef(null);
  const { addItem } = useCart();
  const status = item.status || 'available';
  const stock = Math.max(0, Math.floor(Number(item.quantity) || 0));
  const unavailable = status === 'sold_out' || status === 'coming_soon' || stock < 1;
  const buttonLabel = status === 'sold_out'
    ? 'Sold out'
    : status === 'coming_soon'
      ? 'Coming soon'
      : 'Add to cart';

  useEffect(() => () => window.clearTimeout(confirmationTimer.current), []);

  useEffect(() => {
    setQuantity((current) => Math.min(Math.max(1, current), Math.max(1, stock)));
  }, [stock]);

  const handleAddToCart = () => {
    addItem({
      produceId: item._id,
      name: item.name,
      unit: item.unit || 'unit',
      unitPrice: Number(item.price),
      maxQuantity: stock,
      imageUrl: item.imageUrl || '',
      farmerId,
      farmName,
    }, quantity);
    setAdded(true);
    window.clearTimeout(confirmationTimer.current);
    confirmationTimer.current = window.setTimeout(() => setAdded(false), 1500);
  };

  return (
    <article
      id={`farmer-produce-${item._id}`}
      className={`farmer-produce-item${status === 'sold_out' ? ' sold-out' : ''}${highlightedProduceId === item._id ? ' marketplace-target-highlight' : ''}`}
    >
      <div className="marketplace-produce-image">
        <span className="marketplace-image-fallback" aria-hidden="true"><FaWheatAwn aria-hidden="true" /></span>
        {item.imageUrl && (
          <img
            src={item.imageUrl}
            alt={item.name}
            loading="lazy"
            onError={(event) => event.currentTarget.remove()}
          />
        )}
      </div>
      <div className="farmer-product-name-block">
        <span className="farmer-produce-category">{item.category}</span>
        <h3>{item.name}</h3>
        <span className="farmer-produce-location">{item.location}</span>
      </div>
      <div className="farmer-produce-meta">
        <span className={`produce-status-badge ${status}`}>{produceStatusLabels[status] || produceStatusLabels.available}</span>
        <span>{item.quantity} {item.unit || 'unit'} available</span>
        <strong>₵{Number(item.price).toFixed(2)} per {item.unit || 'unit'}</strong>
      </div>
      <div className="cart-add-controls">
        <div className="quantity-stepper" aria-label={`Quantity for ${item.name}`}>
          <button type="button" aria-label={`Decrease ${item.name} quantity`} onClick={() => setQuantity((current) => Math.max(1, current - 1))} disabled={unavailable || quantity <= 1}><FaMinus aria-hidden="true" /></button>
          <span aria-live="polite">{quantity}</span>
          <button type="button" aria-label={`Increase ${item.name} quantity`} onClick={() => setQuantity((current) => Math.min(stock, current + 1))} disabled={unavailable || quantity >= stock}><FaPlus aria-hidden="true" /></button>
        </div>
        <button className="add-to-cart-button" type="button" onClick={handleAddToCart} disabled={unavailable}>
          {added ? 'Added to cart' : unavailable ? buttonLabel : 'Add to cart'}
        </button>
      </div>
    </article>
  );
}

function FarmerPage() {
  const { farmerId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [farmer, setFarmer] = useState(null);
  const [produce, setProduce] = useState([]);
  const [totalProduce, setTotalProduce] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [highlightedProduceId, setHighlightedProduceId] = useState('');
  const [loadedFarmerId, setLoadedFarmerId] = useState('');
  const requestId = useRef(0);
  const handledListingQueryRequests = useRef(new Set());
  const listingsRef = useRef({ produce, page, hasMore });
  const loadingRef = useRef(loading);
  listingsRef.current = { produce, page, hasMore };
  loadingRef.current = loading;
  const targetProduceId = searchParams.get('produce');
  const categoryParam = searchParams.get('category') || '';
  const categoryFilter = categoryParam.trim().toLowerCase();

  useEffect(() => {
    const controller = new AbortController();
    const currentRequest = ++requestId.current;
    setLoading(true);
    setError('');

    api.get(`/produce/farmers/${farmerId}`, {
      params: { page: 1 },
      signal: controller.signal,
    }).then((response) => {
      if (currentRequest !== requestId.current) return;
      setFarmer(response.data.farmer);
      setProduce(response.data.produce);
      setTotalProduce(response.data.totalProduce);
      setPage(1);
      setHasMore(response.data.hasMore);
      setLoadedFarmerId(farmerId);
    }).catch((err) => {
      if (err.name !== 'CanceledError' && currentRequest === requestId.current) {
        setError(getUserFriendlyErrorMessage(err, 'Unable to load this farmer.'));
      }
    }).finally(() => {
      if (currentRequest === requestId.current) setLoading(false);
    });

    return () => controller.abort();
  }, [farmerId]);

  const loadMore = async () => {
    const currentRequest = ++requestId.current;
    setLoading(true);
    setError('');
    try {
      const response = await api.get(`/produce/farmers/${farmerId}`, {
        params: { page: page + 1 },
      });
      if (currentRequest === requestId.current) {
        setProduce((current) => [...current, ...response.data.produce]);
        setTotalProduce(response.data.totalProduce);
        setPage(response.data.page);
        setHasMore(response.data.hasMore);
      }
    } catch (err) {
      if (currentRequest === requestId.current) {
        setError(getUserFriendlyErrorMessage(err, 'Unable to load more produce. Please try again.'));
      }
    } finally {
      if (currentRequest === requestId.current) setLoading(false);
    }
  };

  useEffect(() => {
    const hasCategoryFilter = Boolean(categoryFilter);
    if (
      (!targetProduceId && !hasCategoryFilter) ||
      !farmer ||
      loadedFarmerId !== farmerId ||
      loadingRef.current
    ) return undefined;

    const requestKey = `${farmerId}:${targetProduceId || ''}:${categoryFilter}`;
    if (handledListingQueryRequests.current.has(requestKey)) return undefined;

    let cancelled = false;
    const controller = new AbortController();
    let loadedProduce = listingsRef.current.produce;
    let currentPage = listingsRef.current.page;
    let morePages = listingsRef.current.hasMore;

    const matchesCategory = (item) => (
      typeof item.category === 'string' &&
      item.category.trim().toLowerCase() === categoryFilter
    );

    const clearQueryParameters = (removeCategory) => {
      const nextParams = new URLSearchParams(searchParams);
      let changed = false;
      if (targetProduceId) {
        nextParams.delete('produce');
        changed = true;
      }
      if (removeCategory) {
        nextParams.delete('category');
        changed = true;
      }
      if (changed) setSearchParams(nextParams, { replace: true });
    };

    const findRequestedListings = async () => {
      let targetItem = loadedProduce.find(
        (item) => item._id === targetProduceId,
      );
      let categoryItem = hasCategoryFilter
        ? loadedProduce.find(matchesCategory)
        : null;
      const targetIsOutsideCategory = () => (
        hasCategoryFilter &&
        targetItem &&
        !matchesCategory(targetItem)
      );

      while (
        ((!targetItem && targetProduceId) ||
          (hasCategoryFilter && !categoryItem && !targetIsOutsideCategory())) &&
        morePages &&
        !cancelled
      ) {
        setLoading(true);
        const response = await api.get(`/produce/farmers/${farmerId}`, {
          params: { page: currentPage + 1 },
          signal: controller.signal,
        });
        if (cancelled) return;

        loadedProduce = [...loadedProduce, ...response.data.produce];
        currentPage = response.data.page;
        morePages = response.data.hasMore;
        setProduce(loadedProduce);
        setTotalProduce(response.data.totalProduce);
        setPage(currentPage);
        setHasMore(morePages);
        targetItem = loadedProduce.find(
          (item) => item._id === targetProduceId,
        );
        if (hasCategoryFilter) {
          categoryItem = loadedProduce.find(matchesCategory);
        }
      }

      if (cancelled) return;
      if (targetItem) {
        setHighlightedProduceId(targetProduceId);
      }
      const removeCategory = hasCategoryFilter && (
        !categoryItem || targetIsOutsideCategory()
      );
      handledListingQueryRequests.current.add(requestKey);
      setLoading(false);
      clearQueryParameters(removeCategory);
    };

    findRequestedListings().catch((err) => {
      if (!cancelled) {
        handledListingQueryRequests.current.add(requestKey);
        setError(getUserFriendlyErrorMessage(
          err,
          targetProduceId
            ? 'Unable to load this produce item.'
            : 'Unable to load produce. Please try again.',
        ));
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [
    targetProduceId,
    categoryFilter,
    farmerId,
    farmer,
    loadedFarmerId,
    searchParams,
    setSearchParams,
  ]);

  useEffect(() => {
    if (!highlightedProduceId) return undefined;

    const frameId = window.requestAnimationFrame(() => {
      document
        .getElementById(`farmer-produce-${highlightedProduceId}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    const timeoutId = window.setTimeout(
      () => setHighlightedProduceId(''),
      2000,
    );

    return () => {
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(timeoutId);
    };
  }, [highlightedProduceId]);

  const filteredProduce = categoryFilter
    ? produce.filter((item) => (
      typeof item.category === 'string' &&
      item.category.trim().toLowerCase() === categoryFilter
    ))
    : produce;
  const targetItem = targetProduceId
    ? produce.find((item) => item._id === targetProduceId)
    : null;
  const targetOutsideCategory = Boolean(
    categoryFilter &&
    targetItem &&
    targetItem.category?.trim().toLowerCase() !== categoryFilter
  );
  const categoryFilterIgnored = Boolean(
    categoryFilter &&
    (targetOutsideCategory || (!loading && !hasMore && !filteredProduce.length))
  );
  const applyCategoryFilter = Boolean(categoryFilter && !categoryFilterIgnored);
  const visibleProduce = applyCategoryFilter ? filteredProduce : produce;
  const showCategoryFilter = applyCategoryFilter && filteredProduce.length > 0;
  const displayedCategory = filteredProduce[0]?.category || categoryParam.trim();

  const showAllProduce = () => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('category');
    setSearchParams(nextParams, { replace: true });
  };

  const avatar = avatarStyles[farmer?.avatarStyle] || avatarStyles.neutral;
  const AvatarIcon = avatar.icon;

  return (
    <section className="page-card farmer-detail-page">
      <Link className="farmer-back-link" to="/"><FaArrowLeft aria-hidden="true" /> Marketplace</Link>
      {error && <div className="form-error">{error}</div>}
      {loading && !farmer ? (
        <p className="empty-state">Loading farmer...</p>
      ) : farmer ? (
        <>
          <header className="farmer-detail-header">
            <div className="farmer-profile-avatar">
              <AvatarIcon aria-hidden="true" />
            </div>
            <div>
              <p className="eyebrow">Farmer profile</p>
              <h1>{farmer.name}</h1>
              <p>{farmer.farmName}</p>
            </div>
          </header>
          <aside className="safety-notice" role="note">
            <span className="safety-notice-icon" aria-hidden="true"><FaCircleInfo aria-hidden="true" /></span>
            <p>Safety tip: Never pay before you see the produce. Pay on delivery or on pickup. Farmers Father will never ask you to pay through a link or a phone call.</p>
          </aside>
          <div className="farmer-detail-listings-heading">
            <h2>Available produce</h2>
            <span>{visibleProduce.length} of {totalProduce} shown</span>
          </div>
          {showCategoryFilter && (
            <div className="farmer-category-filter-bar">
              <span>Showing {displayedCategory} only</span>
              <span aria-hidden="true">·</span>
              <button type="button" onClick={showAllProduce}>
                Show all {totalProduce} products
              </button>
            </div>
          )}
          {visibleProduce.length ? (
            <div className="farmer-detail-produce-list">
              {visibleProduce.map((item) => (
                <FarmerProduceItem
                  key={item._id}
                  item={item}
                  farmerId={farmerId}
                  farmName={farmer.farmName}
                  highlightedProduceId={highlightedProduceId}
                />
              ))}
            </div>
          ) : applyCategoryFilter && (loading || hasMore) ? (
            <p className="empty-state">Loading {displayedCategory} produce...</p>
          ) : applyCategoryFilter ? (
            <p className="empty-state">No {displayedCategory} produce listings found.</p>
          ) : (
            <p className="empty-state">This farmer has no active produce listings.</p>
          )}
          {hasMore && (
            <button className="load-more-button" type="button" onClick={loadMore} disabled={loading}>
              {loading ? 'Loading...' : 'Load more produce'}
            </button>
          )}
        </>
      ) : null}
    </section>
  );
}

export default FarmerPage;