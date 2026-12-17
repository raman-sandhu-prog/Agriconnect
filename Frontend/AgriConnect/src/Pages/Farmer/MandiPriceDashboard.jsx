
import { useMemo, useState } from "react";
import {
  FaSearch,
  FaMapMarkerAlt,
  FaSeedling,
  FaChartLine,
  FaSyncAlt,
  FaInfoCircle,
} from "react-icons/fa";
import "./MandiPriceDashboard.css";

// DEMO DATA ONLY — replace with live government data in the next step.
const demoPrices = [
  {
    id: 1,
    crop: "Wheat",
    variety: "Other",
    state: "Haryana",
    district: "Jind",
    mandi: "Jind",
    minPrice: 2200,
    maxPrice: 2450,
    modalPrice: 2350,
    date: "2026-10-28",
  },
  {
    id: 2,
    crop: "Wheat",
    variety: "Other",
    state: "Haryana",
    district: "Karnal",
    mandi: "Karnal",
    minPrice: 2250,
    maxPrice: 2500,
    modalPrice: 2400,
    date: "2026-10-28",
  },
  {
    id: 3,
    crop: "Mustard",
    variety: "Other",
    state: "Haryana",
    district: "Hisar",
    mandi: "Hisar",
    minPrice: 5400,
    maxPrice: 6100,
    modalPrice: 5800,
    date: "2026-10-28",
  },
  {
    id: 4,
    crop: "Rice",
    variety: "Common",
    state: "Haryana",
    district: "Karnal",
    mandi: "Taraori",
    minPrice: 2300,
    maxPrice: 2800,
    modalPrice: 2600,
    date: "2026-10-28",
  },
  {
    id: 5,
    crop: "Cotton",
    variety: "Other",
    state: "Haryana",
    district: "Sirsa",
    mandi: "Sirsa",
    minPrice: 6500,
    maxPrice: 7200,
    modalPrice: 6900,
    date: "2026-10-28",
  },
  {
    id: 6,
    crop: "Potato",
    variety: "Other",
    state: "Punjab",
    district: "Ludhiana",
    mandi: "Ludhiana",
    minPrice: 1000,
    maxPrice: 1600,
    modalPrice: 1300,
    date: "2026-10-28",
  },
  {
    id: 7,
    crop: "Tomato",
    variety: "Other",
    state: "Punjab",
    district: "Patiala",
    mandi: "Patiala",
    minPrice: 1200,
    maxPrice: 2200,
    modalPrice: 1800,
    date: "2026-10-28",
  },
  {
    id: 8,
    crop: "Mustard",
    variety: "Other",
    state: "Rajasthan",
    district: "Jaipur",
    mandi: "Jaipur",
    minPrice: 5500,
    maxPrice: 6200,
    modalPrice: 5900,
    date: "2026-10-28",
  },
];

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(price);

export default function MandiPriceDashboard() {
  const [search, setSearch] = useState("");
  const [selectedCrop, setSelectedCrop] = useState("All");
  const [selectedState, setSelectedState] = useState("All");
  const [selectedDistrict, setSelectedDistrict] = useState("All");

  const [sortOrder, setSortOrder] = useState("high");
  const [refreshKey, setRefreshKey] = useState(0);

  const crops = useMemo(
    () => [...new Set(demoPrices.map((item) => item.crop))].sort(),
    []
  );

  const states = useMemo(
    () => [...new Set(demoPrices.map((item) => item.state))].sort(),
    []
  );

  const districts = useMemo(
    () =>
      selectedState === "All"
        ? [...new Set(demoPrices.map((item) => item.district))].sort()
        : [
            ...new Set(
              demoPrices
                .filter((item) => item.state === selectedState)
                .map((item) => item.district)
            ),
          ].sort(),
    [selectedState]
  );

  const filteredPrices = useMemo(() => {
    const query = search.trim().toLowerCase();

    return demoPrices
      .filter((item) => {
        const matchesSearch =
          !query ||
          item.crop.toLowerCase().includes(query) ||
          item.mandi.toLowerCase().includes(query) ||
          item.district.toLowerCase().includes(query);

        const matchesCrop =
          selectedCrop === "All" || item.crop === selectedCrop;

        const matchesState =
          selectedState === "All" || item.state === selectedState;

        const matchesDistrict =
          selectedDistrict === "All" ||
          item.district === selectedDistrict;

        return (
          matchesSearch &&
          matchesCrop &&
          matchesState &&
          matchesDistrict
        );
      })
      .sort((a, b) =>
        sortOrder === "high"
          ? b.modalPrice - a.modalPrice
          : a.modalPrice - b.modalPrice
      );
  }, [
    search,
    selectedCrop,
    selectedState,
    selectedDistrict,
    sortOrder,
    refreshKey,
  ]);

  const highestPrice = filteredPrices.reduce(
    (highest, item) => Math.max(highest, item.modalPrice),
    0
  );

  const averagePrice = filteredPrices.length
    ? Math.round(
        filteredPrices.reduce(
          (total, item) => total + item.modalPrice,
          0
        ) / filteredPrices.length
      )
    : 0;

  const resetFilters = () => {
    setSearch("");
    setSelectedCrop("All");
    setSelectedState("All");
    setSelectedDistrict("All");
    setSortOrder("high");
  };

  const handleStateChange = (event) => {
    setSelectedState(event.target.value);
    setSelectedDistrict("All");
  };

  return (
    <div className="mandi-page">
      <main className="mandi-main">
        <section className="mandi-hero">
          <div className="mandi-hero-icon">
            <FaSeedling />
          </div>

          <div className="mandi-hero-copy">
            <span className="mandi-eyebrow">
              AGRICULTURAL MARKET INTELLIGENCE
            </span>

            <h1>Mandi Price Dashboard</h1>

            <p>
              Explore sample crop prices and compare markets
              before deciding where to sell your produce.
            </p>
          </div>

          <div className="mandi-demo-badge">
            DEMO DATA
          </div>
        </section>

        <div className="mandi-demo-notice">
          <FaInfoCircle />
          <p>
            <strong>Demonstration only:</strong> These are illustrative
            sample prices, not verified market quotations. Live
            government prices will be connected in the next step.
          </p>
        </div>

        <section className="mandi-stats">
          <article className="mandi-stat-card">
            <div className="mandi-stat-icon">
              <FaSeedling />
            </div>
            <div>
              <p>Markets listed</p>
              <h2>{filteredPrices.length}</h2>
              <span>Matching your filters</span>
            </div>
          </article>

          <article className="mandi-stat-card">
            <div className="mandi-stat-icon">
              <FaChartLine />
            </div>
            <div>
              <p>Highest modal price</p>
              <h2>₹{formatPrice(highestPrice)}</h2>
              <span>Per quintal · Demo</span>
            </div>
          </article>

          <article className="mandi-stat-card">
            <div className="mandi-stat-icon">
              <FaMapMarkerAlt />
            </div>
            <div>
              <p>Average modal price</p>
              <h2>₹{formatPrice(averagePrice)}</h2>
              <span>Per quintal · Demo</span>
            </div>
          </article>
        </section>

        <section className="mandi-panel">
          <div className="mandi-panel-heading">
            <div>
              <h2>Find the right market</h2>
              <p>Search crops and narrow down available markets.</p>
            </div>

            <button
              type="button"
              className="mandi-refresh-btn"
              onClick={() => setRefreshKey((value) => value + 1)}
              title="Refresh the displayed results"
            >
              <FaSyncAlt /> Refresh
            </button>
          </div>

          <div className="mandi-filters">
            <div className="mandi-search-box">
              <FaSearch />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search crop, mandi or district..."
                aria-label="Search crop, mandi or district"
              />
            </div>

            <select
              value={selectedCrop}
              onChange={(event) => setSelectedCrop(event.target.value)}
              aria-label="Filter by crop"
            >
              <option value="All">All crops</option>
              {crops.map((crop) => (
                <option key={crop} value={crop}>
                  {crop}
                </option>
              ))}
            </select>

            <select
              value={selectedState}
              onChange={handleStateChange}
              aria-label="Filter by state"
            >
              <option value="All">All states</option>
              {states.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>

            <select
              value={selectedDistrict}
              onChange={(event) =>
                setSelectedDistrict(event.target.value)
              }
              aria-label="Filter by district"
            >
              <option value="All">All districts</option>
              {districts.map((district) => (
                <option key={district} value={district}>
                  {district}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="mandi-clear-btn"
              onClick={resetFilters}
            >
              Clear filters
            </button>
          </div>
        </section>

        <section className="mandi-panel mandi-table-panel">
          <div className="mandi-panel-heading mandi-table-heading">
            <div>
              <h2>Market price comparison</h2>
              <p>
                Prices shown in Indian rupees (₹) per quintal.
              </p>
            </div>

            <label className="mandi-sort">
              Sort modal price
              <select
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
              >
                <option value="high">Highest first</option>
                <option value="low">Lowest first</option>
              </select>
            </label>
          </div>

          <div className="mandi-table-wrap">
            <table className="mandi-table">
              <thead>
                <tr>
                  <th>Crop</th>
                  <th>Market</th>
                  <th>Min price</th>
                  <th>Max price</th>
                  <th>Modal price</th>
                  <th>Price date</th>
                </tr>
              </thead>

              <tbody>
                {filteredPrices.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="mandi-crop-name">
                        <FaSeedling />
                        <div>
                          <strong>{item.crop}</strong>
                          <span>{item.variety}</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <strong>{item.mandi}</strong>
                      <span className="mandi-location">
                        <FaMapMarkerAlt />
                        {item.district}, {item.state}
                      </span>
                    </td>

                    <td>₹{formatPrice(item.minPrice)}</td>
                    <td>₹{formatPrice(item.maxPrice)}</td>

                    <td>
                      <span className="mandi-modal-price">
                        ₹{formatPrice(item.modalPrice)}
                      </span>
                    </td>

                    <td>{item.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredPrices.length === 0 && (
              <div className="mandi-empty">
                <FaSearch />
                <h3>No matching markets found</h3>
                <p>Try another crop or clear some filters.</p>
                <button
                  type="button"
                  className="mandi-clear-btn"
                  onClick={resetFilters}
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>

          <div className="mandi-table-footer">
            <span>
              Showing {filteredPrices.length} sample records
            </span>
            <span>Demo values · Not live market prices</span>
          </div>
        </section>

        <section className="mandi-tips">
          <div className="mandi-tips-icon">
            <FaInfoCircle />
          </div>
          <div>
            <h2>Understand mandi prices</h2>
            <p>
              Minimum and maximum prices indicate the observed price
              range. The modal price is the price reported most often
              in the market. Actual offers can vary with quality,
              variety, demand, transport costs and market fees.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
