
import { useEffect, useState } from "react";

import {
  LayoutDashboard,
  Gamepad2,
  ChartColumn,
  Trophy,
  Globe,
  Settings,
  Search,
  Bell,
  ArrowUpRight,
  TrendingUp,
  DollarSign,
  Users,
  Menu,
  RotateCcw,
  Database,
  X,
  SlidersHorizontal,
  BrainCircuit,
  Target,
  Activity,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import "./App.css";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

// ==========================================
// NAVIGATION
// ==========================================

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Games Explorer", icon: Gamepad2 },
  { name: "Sales Analysis", icon: ChartColumn },
  { name: "Top Games", icon: Trophy },
  { name: "Regional Analysis", icon: Globe },
  { name: "Advanced Analytics", icon: SlidersHorizontal },
  { name: "ML Prediction", icon: BrainCircuit },
];

// ==========================================
// HELPERS
// ==========================================

const formatNumber = (value) =>
  Number(value || 0).toLocaleString("en-IN");

const getArray = (data, keys = []) => {
  if (Array.isArray(data)) return data;

  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }

  return [];
};

// ==========================================
// GAMES EXPLORER
// ==========================================

function GamesExplorer() {
  const [games, setGames] = useState([]);
  const [platforms, setPlatforms] = useState([]);
  const [genres, setGenres] = useState([]);

  const [search, setSearch] = useState("");
  const [platform, setPlatform] = useState("");
  const [genre, setGenre] = useState("");
  const [sortBy, setSortBy] = useState("Global_Sales");

  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH FILTER OPTIONS

  useEffect(() => {
    const fetchFilters = async () => {
      try {
        const response = await fetch(`${API_URL}/api/filters`);

        if (!response.ok) {
          throw new Error("Unable to load filters.");
        }

        const data = await response.json();

        setPlatforms(data.platforms || []);
        setGenres(data.genres || []);
      } catch (err) {
        setError(err.message);
      }
    };

    fetchFilters();
  }, []);

  // FETCH GAMES

  useEffect(() => {
    const fetchGames = async () => {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams();

        if (search.trim()) {
          params.append("search", search.trim());
        }

        if (platform) {
          params.append("platform", platform);
        }

        if (genre) {
          params.append("genre", genre);
        }

        params.append("sort_by", sortBy);
        params.append("order", sortBy === "Name" ? "asc" : "desc");
        params.append("limit", "100");
        params.append("offset", "0");

        const response = await fetch(
          `${API_URL}/api/games?${params.toString()}`
        );

        if (!response.ok) {
          throw new Error("Unable to load games.");
        }

        const data = await response.json();

        setGames(data.games || []);
        setTotal(data.total || 0);
      } catch (err) {
        setError(err.message);
        setGames([]);
        setTotal(0);
      } finally {
        setLoading(false);
      }
    };

    const delay = setTimeout(fetchGames, 300);

    return () => clearTimeout(delay);
  }, [search, platform, genre, sortBy]);

  // RESET FILTERS

  const resetFilters = () => {
    setSearch("");
    setPlatform("");
    setGenre("");
    setSortBy("Global_Sales");
  };

  return (
    <div className="explorer">

      <div className="explorer-heading">
        <div>
          <span className="section-label">GAME DATABASE</span>
          <h1>Games Explorer</h1>
          <p>
            Search, filter and explore video game sales records.
          </p>
        </div>

        <div className="explorer-count">
          <strong>{formatNumber(total)}</strong>
          <span>Matching Games</span>
        </div>
      </div>

      {/* FILTERS */}

      <div className="explorer-filters">

        <div className="search-box">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search games..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {search && (
            <button
              className="clear-search"
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <select
          value={platform}
          onChange={(e) => setPlatform(e.target.value)}
        >
          <option value="">All Platforms</option>

          {platforms.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select
          value={genre}
          onChange={(e) => setGenre(e.target.value)}
        >
          <option value="">All Genres</option>

          {genres.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="Global_Sales">Highest Sales</option>
          <option value="Year">Release Year</option>
          <option value="Name">Game Name</option>
          <option value="Platform">Platform</option>
          <option value="Genre">Genre</option>
        </select>

        <button
          className="reset-button"
          onClick={resetFilters}
        >
          <RotateCcw size={15} /> Reset
        </button>

      </div>

      {/* GAME RECORDS */}

      <div className="panel explorer-table-panel">

        <div className="panel-header">
          <div>
            <h2>Game Records</h2>
            <p>Showing up to 100 matching records</p>
          </div>

          <span className="record-count">
            {formatNumber(total)} results
          </span>
        </div>

        {error && (
          <div className="error-message">{error}</div>
        )}

        {loading ? (
          <div className="loading-message">
            Loading games...
          </div>
        ) : games.length === 0 ? (
          <div className="loading-message">
            No games found. Try changing your filters.
          </div>
        ) : (
          <div className="table-container">

            <table>
              <thead>
                <tr>
                  <th>Game Name</th>
                  <th>Platform</th>
                  <th>Year</th>
                  <th>Genre</th>
                  <th>Publisher</th>
                  <th>Global Sales</th>
                </tr>
              </thead>

              <tbody>
                {games.map((game, index) => (
                  <tr
                    key={`${game.Name}-${game.Platform}-${index}`}
                  >
                    <td className="game-name">
                      {game.Name || "Unknown"}
                    </td>

                    <td>
                      <span className="platform-tag">
                        {game.Platform || "-"}
                      </span>
                    </td>

                    <td>{game.Year || "-"}</td>
                    <td>{game.Genre || "-"}</td>
                    <td>{game.Publisher || "Unknown"}</td>

                    <td className="sales-value">
                      {Number(
                        game.Global_Sales || 0
                      ).toFixed(2)}M
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

          </div>
        )}

      </div>
    </div>
  );
}

// ==========================================
// DASHBOARD
// ==========================================

function Dashboard({
  dashboardData,
  yearlySales,
  genreSales,
  topGamesData,
}) {
  const totalGames = dashboardData?.total_games || 0;
  const globalSales = dashboardData?.global_sales || 0;
  const publishers = dashboardData?.total_publishers || 0;
  const topGenre = dashboardData?.top_genre || "N/A";

  const years = yearlySales.years || [];
  const sales = yearlySales.sales || [];

  const maxYearSales = Math.max(...sales, 1);

  const totalGenreSales = genreSales.reduce(
    (sum, item) => sum + Number(item.sales || 0),
    0
  );

  const genreColors = [
    "#7775f7",
    "#26b8d5",
    "#f2a65a",
    "#e879a9",
    "#65c18c",
    "#d7c45b",
    "#a78bfa",
    "#f97373",
    "#38bdf8",
    "#fb923c",
    "#c084fc",
    "#94a3b8",
  ];

  let currentAngle = 0;

  const donutGradient = genreSales.length
    ? `conic-gradient(${genreSales
        .map((item, index) => {
          const percentage = totalGenreSales
            ? (Number(item.sales || 0) / totalGenreSales) * 100
            : 0;

          const start = currentAngle;
          currentAngle += percentage;

          return `${genreColors[index % genreColors.length]} ${start}% ${currentAngle}%`;
        })
        .join(", ")})`
    : "#29364d";

  return (
    <>

      {/* HEADER */}

      <div className="welcome-row">
        <div>
          <span className="section-label">OVERVIEW</span>
          <h1>Dashboard</h1>
          <p>
            Welcome to your Video Game Sales Intelligence Platform.
          </p>
        </div>

        <div className="dashboard-date">
          <Database size={16} />
          Dataset Connected
        </div>
      </div>

      {/* KPI CARDS */}

      <div className="stats-grid">

        <div className="stat-card">
          <div className="stat-top">
            <span>Total Games</span>

            <div className="stat-icon blue">
              <Gamepad2 size={20} />
            </div>
          </div>

          <h2>{formatNumber(totalGames)}</h2>

          <div className="stat-footer">
            <TrendingUp size={14} />
            Games in dataset
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Global Sales</span>

            <div className="stat-icon purple">
              <DollarSign size={20} />
            </div>
          </div>

          <h2>
            {Number(globalSales).toLocaleString("en-IN", {
              maximumFractionDigits: 2,
            })}M
          </h2>

          <div className="stat-footer">
            <TrendingUp size={14} />
            Million units sold
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Publishers</span>

            <div className="stat-icon cyan">
              <Users size={20} />
            </div>
          </div>

          <h2>{formatNumber(publishers)}</h2>

          <div className="stat-footer">
            <TrendingUp size={14} />
            Unique publishers
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Top Genre</span>

            <div className="stat-icon gray">
              <Trophy size={20} />
            </div>
          </div>

          <h2 className="genre-kpi">{topGenre}</h2>

          <div className="stat-footer">
            <TrendingUp size={14} />
            Highest sales genre
          </div>
        </div>

      </div>

      {/* DASHBOARD CHARTS */}

      <div className="analytics-grid">

        {/* YEARLY SALES */}

        <div className="panel sales-panel">

          <div className="panel-header">
            <div>
              <h2>Sales Overview</h2>
              <p>Global video game sales by year</p>
            </div>

            <span className="chart-tag">
              <TrendingUp size={14} />
              Yearly
            </span>
          </div>

          <div className="bar-chart">

            {years.map((year, index) => {
              const height =
                (Number(sales[index] || 0) / maxYearSales) * 100;

              return (
                <div className="bar-item" key={year}>

                  <div
                    className="bar"
                    style={{
                      height: `${Math.max(height, 2)}%`,
                    }}
                    title={`${year}: ${sales[index]}M`}
                  />

                  <span>{String(year).slice(-2)}</span>

                </div>
              );
            })}

          </div>

          <div className="chart-footer">
            <span>1980 – 2020</span>
            <span>Sales in million units</span>
          </div>

        </div>

        {/* GENRE SALES */}

        <div className="panel genre-panel">

          <div className="panel-header">
            <div>
              <h2>Sales by Genre</h2>
              <p>Genre-wise global sales distribution</p>
            </div>

            <span className="chart-tag">
              {genreSales.length} Genres
            </span>
          </div>

          <div className="donut-wrapper">

            <div
              className="donut"
              style={{ background: donutGradient }}
            >
              <div className="donut-center">
                <strong>{genreSales.length}</strong>
                <span>Genres</span>
              </div>
            </div>

          </div>

          <div className="genre-legend">

            {genreSales.map((item, index) => (
              <div className="legend-item" key={item.genre}>

                <span
                  className="legend-dot"
                  style={{
                    backgroundColor:
                      genreColors[index % genreColors.length],
                  }}
                />

                <span className="legend-name">
                  {item.genre}
                </span>

                <strong>
                  {Number(item.sales || 0).toFixed(1)}M
                </strong>

              </div>
            ))}

          </div>

        </div>

      </div>

      {/* TOP GAMES TABLE */}

      <div className="panel table-panel">

        <div className="panel-header">
          <div>
            <h2>Top Selling Games</h2>
            <p>Most successful games by global sales</p>
          </div>

          <span className="chart-tag">
            <Trophy size={14} />
            Top 10
          </span>
        </div>

        <div className="table-container">

          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Game Name</th>
                <th>Platform</th>
                <th>Genre</th>
                <th>Global Sales</th>
              </tr>
            </thead>

            <tbody>
              {topGamesData.map((game, index) => (
                <tr
                  key={`${game.Name}-${game.Platform}-${index}`}
                >
                  <td className="rank-number">
                    {index + 1}
                  </td>

                  <td className="game-name">
                    {game.Name}
                  </td>

                  <td>
                    <span className="platform-tag">
                      {game.Platform}
                    </span>
                  </td>

                  <td>{game.Genre}</td>

                  <td className="sales-value">
                    {Number(
                      game.Global_Sales || 0
                    ).toFixed(2)}M
                  </td>
                </tr>
              ))}

              {topGamesData.length === 0 && (
                <tr>
                  <td colSpan="5">
                    No game records available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

        </div>

      </div>

    </>
  );
}

// ==========================================
// REGIONAL ANALYSIS
// ==========================================

function RegionalAnalysis({ regionalSales }) {
  const colors = [
    "#7775f7",
    "#26b8d5",
    "#f2a65a",
    "#65c18c",
  ];

  const labels = regionalSales?.labels || [];
  const values = regionalSales?.values || [];

  const total = values.reduce(
    (sum, value) => sum + Number(value || 0),
    0
  );

  const highest = Math.max(
    ...values.map(Number),
    1
  );

  const percentages = values.map(
    (value) =>
      (Number(value || 0) / (total || 1)) * 100
  );

  // DONUT CHART GRADIENT

  let currentAngle = 0;

  const donutGradient = values.length
    ? `conic-gradient(${values
        .map((value, index) => {
          const percentage = percentages[index];

          const start = currentAngle;
          currentAngle += percentage;

          return `${colors[index % colors.length]} ${start}% ${currentAngle}%`;
        })
        .join(", ")})`
    : "#29364d";

  return (
    <div className="explorer regional-analysis">

      {/* PAGE HEADER */}

      <div className="welcome-row">
        <div>
          <span className="section-label">
            GLOBAL INSIGHTS
          </span>

          <h1>Regional Analysis</h1>

          <p>
            Compare video game sales across global regions.
          </p>
        </div>
      </div>

      {/* REGIONAL KPI CARDS */}

      <div className="stats-grid">

        {labels.map((region, index) => (
          <div className="stat-card" key={region}>

            <div className="stat-top">
              <span>{region}</span>

              <div
                className="stat-icon"
                style={{
                  background: colors[index % colors.length],
                }}
              >
                <Globe size={20} />
              </div>
            </div>

            <h2>
              {formatNumber(values[index])}M
            </h2>

            <div className="stat-footer">
              {percentages[index].toFixed(2)}%
              {" "}of total regional sales
            </div>

          </div>
        ))}

      </div>

      {/* REGIONAL CHARTS */}

      <div className="analytics-grid regional-grid">

        {/* REGIONAL SALES COMPARISON */}

        <div className="panel regional-sales-panel">

          <div className="panel-header">
            <div>
              <h2>Regional Sales Comparison</h2>
              <p>Global video game sales by region</p>
            </div>

            <span className="chart-tag">
              <TrendingUp size={14} />
              Regional
            </span>
          </div>

          {/* HORIZONTAL BAR CHART */}

          <div className="regional-horizontal-chart">

            {labels.map((region, index) => {
              const value = Number(values[index] || 0);

              const width =
                (value / highest) * 100;

              return (
                <div
                  className="regional-bar-row"
                  key={region}
                >

                  <div className="regional-bar-heading">

                    <strong>{region}</strong>

                    <span>
                      {value.toLocaleString("en-IN", {
                        maximumFractionDigits: 2,
                      })}M
                    </span>

                  </div>

                  <div className="regional-bar-track">

                    <div
                      className="regional-bar-fill"
                      style={{
                        width: `${width}%`,
                        background:
                          colors[index % colors.length],
                      }}
                    />

                  </div>

                  <span className="regional-bar-percentage">
                    {percentages[index].toFixed(2)}%
                    {" "}of regional sales
                  </span>

                </div>
              );
            })}

          </div>

          <div className="regional-chart-footer">
            <span>Regional comparison</span>
            <span>Sales in million units</span>
          </div>

        </div>

        {/* REGIONAL DISTRIBUTION */}

        <div className="panel genre-panel regional-distribution-panel">

          <div className="panel-header">
            <div>
              <h2>Regional Distribution</h2>
              <p>Percentage of total regional sales</p>
            </div>
          </div>

          <div className="donut-wrapper">

            <div
              className="donut"
              style={{
                background: donutGradient,
              }}
            >
              <div className="donut-center">
                <strong>
                  {total.toFixed(0)}M
                </strong>

                <span>Total Sales</span>
              </div>
            </div>

          </div>

          {/* REGIONAL LEGEND */}

          <div className="genre-legend">

            {labels.map((region, index) => (
              <div
                className="legend-item"
                key={region}
              >

                <span
                  className="legend-dot"
                  style={{
                    background:
                      colors[index % colors.length],
                  }}
                />

                <span className="legend-name">
                  {region}
                </span>

                <strong>
                  {percentages[index].toFixed(2)}%
                </strong>

              </div>
            ))}

          </div>

        </div>

      </div>

    </div>
  );
}

// ==========================================
// ADVANCED ANALYTICS
// ==========================================

function AdvancedAnalytics() {
  const [filters, setFilters] = useState({
    genres: [],
    platforms: [],
    years: [],
    min_year: null,
    max_year: null,
  });

  const [genre, setGenre] = useState("");
  const [platform, setPlatform] = useState("");
  const [yearStart, setYearStart] = useState("");
  const [yearEnd, setYearEnd] = useState("");
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchFilterOptions = async () => {
      try {
        const response = await fetch(`${API_URL}/api/analytics/filters`);
        if (!response.ok) throw new Error("Unable to load analytics filters.");

        const data = await response.json();
        setFilters(data);
        setYearStart(String(data.min_year ?? ""));
        setYearEnd(String(data.max_year ?? ""));
      } catch (err) {
        setError(err.message);
      }
    };

    fetchFilterOptions();
  }, []);

  useEffect(() => {
    if (!filters.years?.length) return;

    const controller = new AbortController();

    const fetchAnalytics = async () => {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams();
        if (genre) params.append("genre", genre);
        if (platform) params.append("platform", platform);
        if (yearStart) params.append("year_start", yearStart);
        if (yearEnd) params.append("year_end", yearEnd);

        const response = await fetch(
          `${API_URL}/api/advanced-analytics?${params.toString()}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          const result = await response.json().catch(() => ({}));
          throw new Error(result.detail || "Unable to load advanced analytics.");
        }

        setAnalytics(await response.json());
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message);
          setAnalytics(null);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    fetchAnalytics();
    return () => controller.abort();
  }, [genre, platform, yearStart, yearEnd, filters.years]);

  const resetFilters = () => {
    setGenre("");
    setPlatform("");
    setYearStart(String(filters.min_year ?? ""));
    setYearEnd(String(filters.max_year ?? ""));
  };

  const summary = analytics?.summary || {};
  const genreSales = analytics?.genre_sales || [];
  const platformSales = analytics?.platform_sales || [];
  const yearlySales = analytics?.yearly_sales || [];
  const topGames = analytics?.top_games || [];
  const regionalSales = analytics?.regional_sales || [];
  const insights = analytics?.insights || [];

  const maxGenre = Math.max(...genreSales.map((item) => Number(item.sales || 0)), 1);
  const maxPlatform = Math.max(...platformSales.map((item) => Number(item.sales || 0)), 1);
  const maxYear = Math.max(...yearlySales.map((item) => Number(item.sales || 0)), 1);
  const maxRegion = Math.max(...regionalSales.map((item) => Number(item.sales || 0)), 1);

  const renderBars = (items, maxValue, labelKey = "name") => (
    <div style={{ display: "grid", gap: "14px" }}>
      {items.map((item) => (
        <div key={`${item[labelKey]}`}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", marginBottom: "7px", fontSize: "13px" }}>
            <span style={{ color: "#cbd5e1" }}>{item[labelKey]}</span>
            <strong style={{ color: "#f8fafc", whiteSpace: "nowrap" }}>{Number(item.sales || 0).toFixed(2)}M</strong>
          </div>
          <div style={{ height: "8px", background: "#202b40", borderRadius: "20px", overflow: "hidden" }}>
            <div style={{ width: `${(Number(item.sales || 0) / maxValue) * 100}%`, height: "100%", background: "linear-gradient(90deg, #7775f7, #26b8d5)", borderRadius: "20px" }} />
          </div>
        </div>
      ))}
      {!items.length && <div className="loading-message">No chart data available.</div>}
    </div>
  );

  return (
    <div className="explorer advanced-analytics">
      <div className="welcome-row">
        <div>
          <span className="section-label">DATA INTELLIGENCE</span>
          <h1>Advanced Analytics</h1>
          <p>Explore game sales with interactive genre, platform and year filters.</p>
        </div>
        <span className="chart-tag"><SlidersHorizontal size={14} /> Interactive analysis</span>
      </div>

      <div className="panel" style={{ padding: "20px", marginBottom: "22px" }}>
        <div className="panel-header">
          <div>
            <h2>Analytics Filters</h2>
            <p>Choose the data you want to analyze</p>
          </div>
          <button className="reset-button" onClick={resetFilters}>
            <RotateCcw size={15} /> Reset filters
          </button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: "14px" }}>
          <label style={{ display: "grid", gap: "7px", color: "#aab6ca", fontSize: "13px" }}>
            Genre
            <select value={genre} onChange={(e) => setGenre(e.target.value)}>
              <option value="">All Genres</option>
              {filters.genres.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <label style={{ display: "grid", gap: "7px", color: "#aab6ca", fontSize: "13px" }}>
            Platform
            <select value={platform} onChange={(e) => setPlatform(e.target.value)}>
              <option value="">All Platforms</option>
              {filters.platforms.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <label style={{ display: "grid", gap: "7px", color: "#aab6ca", fontSize: "13px" }}>
            Start Year
            <select
              value={yearStart}
              onChange={(e) => {
                const nextYear = e.target.value;
                setYearStart(nextYear);
                if (yearEnd && Number(nextYear) > Number(yearEnd)) {
                  setYearEnd(nextYear);
                }
              }}
            >
              {filters.years.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <label style={{ display: "grid", gap: "7px", color: "#aab6ca", fontSize: "13px" }}>
            End Year
            <select value={yearEnd} onChange={(e) => setYearEnd(e.target.value)}>
              {filters.years.filter((item) => !yearStart || item >= Number(yearStart)).map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}
      {loading ? (
        <div className="loading-message">Updating advanced analytics...</div>
      ) : analytics ? (
        <>
          <div className="stats-grid">
            <div className="stat-card"><div className="stat-top"><span>Total Games</span><div className="stat-icon blue"><Gamepad2 size={20} /></div></div><h2>{formatNumber(summary.total_games)}</h2><div className="stat-footer">Games matching filters</div></div>
            <div className="stat-card"><div className="stat-top"><span>Global Sales</span><div className="stat-icon purple"><DollarSign size={20} /></div></div><h2>{Number(summary.global_sales || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}M</h2><div className="stat-footer">Million units sold</div></div>
            <div className="stat-card"><div className="stat-top"><span>Average Sales</span><div className="stat-icon cyan"><TrendingUp size={20} /></div></div><h2>{Number(summary.average_sales || 0).toFixed(2)}M</h2><div className="stat-footer">Average per game</div></div>
            <div className="stat-card"><div className="stat-top"><span>Publishers</span><div className="stat-icon gray"><Users size={20} /></div></div><h2>{formatNumber(summary.total_publishers)}</h2><div className="stat-footer">Unique publishers</div></div>
          </div>

          <div className="analytics-grid" style={{ marginTop: "22px" }}>
            <div className="panel" style={{ padding: "20px" }}>
              <div className="panel-header"><div><h2>Sales by Genre</h2><p>Global sales for each genre</p></div><span className="chart-tag">{genreSales.length} genres</span></div>
              {renderBars(genreSales, maxGenre)}
            </div>
            <div className="panel" style={{ padding: "20px" }}>
              <div className="panel-header"><div><h2>Sales by Platform</h2><p>Compare platform performance</p></div><span className="chart-tag">{platformSales.length} platforms</span></div>
              {renderBars(platformSales.slice(0, 12), maxPlatform)}
            </div>
          </div>

          <div className="panel" style={{ padding: "20px", marginTop: "22px" }}>
            <div className="panel-header"><div><h2>Yearly Sales Trend</h2><p>Global sales by release year</p></div><span className="chart-tag">{yearlySales.length} years</span></div>
            {renderBars(yearlySales, maxYear, "year")}
          </div>

          <div className="analytics-grid" style={{ marginTop: "22px" }}>
            <div className="panel" style={{ padding: "20px" }}>
              <div className="panel-header"><div><h2>Regional Sales</h2><p>Sales contribution by region</p></div></div>
              {renderBars(regionalSales, maxRegion)}
            </div>
            <div className="panel" style={{ padding: "20px" }}>
              <div className="panel-header"><div><h2>Automatic Insights</h2><p>Key findings from the selected data</p></div><span className="chart-tag">Generated insights</span></div>
              <div style={{ display: "grid", gap: "12px" }}>
                {insights.map((item, index) => (
                  <div key={index} style={{ display: "flex", gap: "10px", padding: "13px", borderRadius: "10px", background: "#111c30", color: "#dbe5f5", lineHeight: 1.5, fontSize: "13px" }}>
                    <TrendingUp size={17} color="#7775f7" style={{ flexShrink: 0, marginTop: "2px" }} />
                    {item}
                  </div>
                ))}
                {!insights.length && <div className="loading-message">No insights available for these filters.</div>}
              </div>
            </div>
          </div>

          <div className="panel table-panel" style={{ marginTop: "22px" }}>
            <div className="panel-header"><div><h2>Top 10 Games</h2><p>Highest-selling games in the filtered dataset</p></div><span className="chart-tag"><Trophy size={14} /> Top 10</span></div>
            <div className="table-container">
              <table>
                <thead><tr><th>#</th><th>Game Name</th><th>Platform</th><th>Genre</th><th>Global Sales</th></tr></thead>
                <tbody>
                  {topGames.map((game, index) => (
                    <tr key={`${game.name}-${game.platform}-${index}`}>
                      <td className="rank-number">{index + 1}</td>
                      <td className="game-name">{game.name}</td>
                      <td><span className="platform-tag">{game.platform}</span></td>
                      <td>{game.genre}</td>
                      <td className="sales-value">{Number(game.sales || 0).toFixed(2)}M</td>
                    </tr>
                  ))}
                  {!topGames.length && <tr><td colSpan="5">No games found for the selected filters.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}

// ==========================================
// MACHINE LEARNING PREDICTION
// ==========================================

function MLPrediction() {
  const [options, setOptions] = useState({
    platforms: [],
    genres: [],
    publishers: [],
    years: [],
  });
  const [modelInfo, setModelInfo] = useState(null);
  const [form, setForm] = useState({
    platform: "",
    genre: "",
    publisher: "",
    year: "",
  });
  const [prediction, setPrediction] = useState(null);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [predicting, setPredicting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadMLData = async () => {
      setLoadingOptions(true);
      setError("");

      try {
        const [optionsResponse, modelResponse] = await Promise.all([
          fetch(`${API_URL}/api/ml/options`),
          fetch(`${API_URL}/api/ml/model-info`),
        ]);

        if (!optionsResponse.ok || !modelResponse.ok) {
          throw new Error("Unable to load machine learning model information.");
        }

        const [optionsData, modelData] = await Promise.all([
          optionsResponse.json(),
          modelResponse.json(),
        ]);

        const nextOptions = {
          platforms: optionsData.platforms || [],
          genres: optionsData.genres || [],
          publishers: optionsData.publishers || [],
          years: (optionsData.years || []).map(Number).sort((a, b) => a - b),
        };

        setOptions(nextOptions);
        setModelInfo(modelData);

        setForm({
          platform: nextOptions.platforms.includes("PS4")
            ? "PS4"
            : nextOptions.platforms[0] || "",
          genre: nextOptions.genres.includes("Action")
            ? "Action"
            : nextOptions.genres[0] || "",
          publisher: nextOptions.publishers.includes("Ubisoft")
            ? "Ubisoft"
            : nextOptions.publishers[0] || "",
          year: String(
            nextOptions.years.includes(2015)
              ? 2015
              : nextOptions.years[nextOptions.years.length - 1] || ""
          ),
        });
      } catch (err) {
        setError(err.message || "Could not connect to the ML API.");
      } finally {
        setLoadingOptions(false);
      }
    };

    loadMLData();
  }, []);

  const updateField = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
    setPrediction(null);
  };

  const handlePredict = async (event) => {
    event.preventDefault();
    setPredicting(true);
    setError("");
    setPrediction(null);

    try {
      const response = await fetch(`${API_URL}/api/ml/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: form.platform,
          genre: form.genre,
          publisher: form.publisher,
          year: Number(form.year),
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.detail || "Prediction request failed.");
      }

      setPrediction(data);
    } catch (err) {
      setError(err.message || "Unable to generate prediction.");
    } finally {
      setPredicting(false);
    }
  };

  const metrics = modelInfo?.metrics || {};
  const isHighSales = prediction?.prediction === "High Sales";
  const fieldStyle = {
    width: "100%",
    minHeight: "46px",
    padding: "0 13px",
    borderRadius: "9px",
    border: "1px solid #2a3850",
    background: "#101a2d",
    color: "#e8ecf7",
    outline: "none",
    fontSize: "14px",
  };
  const labelStyle = {
    display: "block",
    color: "#aebbd0",
    fontSize: "12px",
    fontWeight: 600,
    marginBottom: "8px",
  };
  const metricCards = [
    { label: "Accuracy", value: metrics.accuracy, suffix: "%", icon: Target },
    { label: "Precision", value: metrics.precision, suffix: "%", icon: CheckCircle2 },
    { label: "Recall", value: metrics.recall, suffix: "%", icon: Activity },
    { label: "F1 Score", value: metrics.f1_score, suffix: "%", icon: TrendingUp },
  ];

  return (
    <div className="explorer ml-prediction">
      <div className="welcome-row">
        <div>
          <span className="section-label">ARTIFICIAL INTELLIGENCE</span>
          <h1>ML Sales Prediction</h1>
          <p>Estimate whether a game belongs to the high-sales or low-sales category.</p>
        </div>
        <span className="chart-tag"><BrainCircuit size={15} /> Machine Learning</span>
      </div>

      {error && (
        <div className="error-message" style={{ marginBottom: "18px" }}>
          <AlertCircle size={17} style={{ verticalAlign: "middle", marginRight: "8px" }} />
          {error}
        </div>
      )}

      {loadingOptions ? (
        <div className="panel loading-message" style={{ padding: "28px" }}>
          Loading ML model and prediction options...
        </div>
      ) : (
        <>
          <div className="stats-grid">
            {metricCards.map((item) => {
              const Icon = item.icon;
              return (
                <div className="stat-card" key={item.label}>
                  <div className="stat-top">
                    <span>{item.label}</span>
                    <div className="stat-icon purple"><Icon size={19} /></div>
                  </div>
                  <h2>{metrics[item.label.toLowerCase().replace(" ", "_")] ?? "—"}{item.suffix}</h2>
                  <div className="stat-footer">Model evaluation metric</div>
                </div>
              );
            })}
          </div>

          <div className="analytics-grid" style={{ marginTop: "22px", alignItems: "start" }}>
            <div className="panel" style={{ padding: "22px" }}>
              <div className="panel-header">
                <div>
                  <h2>Predict Game Sales Category</h2>
                  <p>Choose the game details below</p>
                </div>
                <span className="chart-tag"><Target size={14} /> Predict</span>
              </div>

              <form onSubmit={handlePredict} style={{ display: "grid", gap: "17px", marginTop: "20px" }}>
                <div>
                  <label style={labelStyle} htmlFor="ml-platform">Platform</label>
                  <select id="ml-platform" name="platform" value={form.platform} onChange={updateField} required style={fieldStyle}>
                    {options.platforms.map((item) => <option key={item} value={item}>{item}</option>)}
                  </select>
                </div>

                <div>
                  <label style={labelStyle} htmlFor="ml-genre">Genre</label>
                  <select id="ml-genre" name="genre" value={form.genre} onChange={updateField} required style={fieldStyle}>
                    {options.genres.map((item) => <option key={item} value={item}>{item}</option>)}
                  </select>
                </div>

                <div>
                  <label style={labelStyle} htmlFor="ml-publisher">Publisher</label>
                  <select id="ml-publisher" name="publisher" value={form.publisher} onChange={updateField} required style={fieldStyle}>
                    {options.publishers.map((item) => <option key={item} value={item}>{item}</option>)}
                  </select>
                </div>

                <div>
                  <label style={labelStyle} htmlFor="ml-year">Release Year</label>
                  <select id="ml-year" name="year" value={form.year} onChange={updateField} required style={fieldStyle}>
                    {options.years.map((item) => <option key={item} value={item}>{item}</option>)}
                  </select>
                </div>

                <button className="reset-button" type="submit" disabled={predicting || !form.platform || !form.genre || !form.publisher || !form.year}
                  style={{ minHeight: "46px", justifyContent: "center", background: "linear-gradient(90deg, #716cf5, #268bbd)", color: "white", border: 0, opacity: predicting ? 0.7 : 1 }}>
                  <BrainCircuit size={17} />
                  {predicting ? "Generating Prediction..." : "Predict Sales Category"}
                </button>
              </form>
            </div>

            <div className="panel" style={{ padding: "22px", minHeight: "390px" }}>
              <div className="panel-header">
                <div>
                  <h2>Prediction Result</h2>
                  <p>Model output for the selected game details</p>
                </div>
                <span className="chart-tag">{modelInfo?.model_name || "ML Model"}</span>
              </div>

              {!prediction ? (
                <div style={{ minHeight: "285px", display: "grid", placeItems: "center", textAlign: "center", color: "#8fa0ba", padding: "20px" }}>
                  <div>
                    <BrainCircuit size={42} color="#7775f7" style={{ marginBottom: "12px" }} />
                    <h3 style={{ color: "#dbe5f5", margin: "0 0 8px" }}>Ready to Predict</h3>
                    <p style={{ fontSize: "13px", lineHeight: 1.6, margin: 0 }}>Select the platform, genre, publisher and release year, then run the prediction.</p>
                  </div>
                </div>
              ) : (
                <div style={{ marginTop: "24px" }}>
                  <div style={{ padding: "22px", borderRadius: "13px", textAlign: "center", background: isHighSales ? "rgba(38, 185, 130, 0.10)" : "rgba(242, 166, 90, 0.10)", border: `1px solid ${isHighSales ? "rgba(38,185,130,.35)" : "rgba(242,166,90,.35)"}` }}>
                    <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", color: isHighSales ? "#4bd6a0" : "#f2b36e", fontSize: "13px", fontWeight: 700 }}>
                      <CheckCircle2 size={17} /> PREDICTION COMPLETE
                    </div>
                    <h2 style={{ fontSize: "30px", margin: "12px 0 5px", color: isHighSales ? "#4bd6a0" : "#f2b36e" }}>{prediction.prediction}</h2>
                    <p style={{ color: "#aebbd0", margin: 0, fontSize: "13px" }}>Estimated category from the trained model</p>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "12px", marginTop: "16px" }}>
                    <div style={{ background: "#111c30", padding: "15px", borderRadius: "10px" }}>
                      <span style={{ color: "#94a3b8", fontSize: "12px" }}>High-sales probability</span>
                      <h3 style={{ color: "#4bd6a0", margin: "7px 0 0", fontSize: "23px" }}>{Number(prediction.high_sales_probability || 0).toFixed(2)}%</h3>
                    </div>
                    <div style={{ background: "#111c30", padding: "15px", borderRadius: "10px" }}>
                      <span style={{ color: "#94a3b8", fontSize: "12px" }}>Low-sales probability</span>
                      <h3 style={{ color: "#f2b36e", margin: "7px 0 0", fontSize: "23px" }}>{Number(prediction.low_sales_probability || 0).toFixed(2)}%</h3>
                    </div>
                  </div>

                  <div style={{ marginTop: "16px", padding: "14px", borderRadius: "10px", background: "#111c30", color: "#b8c5d9", fontSize: "12px", lineHeight: 1.6 }}>
                    <strong style={{ color: "#e8ecf7" }}>Sales category threshold: </strong>
                    {prediction.sales_threshold ?? modelInfo?.sales_threshold} {prediction.sales_unit || modelInfo?.sales_unit || "million units"}
                    <br />
                    <strong style={{ color: "#e8ecf7" }}>Input: </strong>
                    {prediction.input?.platform}, {prediction.input?.genre}, {prediction.input?.publisher}, {prediction.input?.year}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="panel" style={{ padding: "20px", marginTop: "22px" }}>
            <div className="panel-header">
              <div>
                <h2>Model Information</h2>
                <p>Training and evaluation details</p>
              </div>
              <span className="chart-tag">{modelInfo?.model_name || "Decision Tree Classifier"}</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "14px", marginTop: "18px" }}>
              <div><span style={{ color: "#8fa0ba", fontSize: "12px" }}>Total records</span><h3 style={{ color: "#e8ecf7", margin: "6px 0" }}>{formatNumber(modelInfo?.total_records)}</h3></div>
              <div><span style={{ color: "#8fa0ba", fontSize: "12px" }}>Training records</span><h3 style={{ color: "#e8ecf7", margin: "6px 0" }}>{formatNumber(metrics.training_records)}</h3></div>
              <div><span style={{ color: "#8fa0ba", fontSize: "12px" }}>Testing records</span><h3 style={{ color: "#e8ecf7", margin: "6px 0" }}>{formatNumber(metrics.testing_records)}</h3></div>
              <div><span style={{ color: "#8fa0ba", fontSize: "12px" }}>Sales threshold</span><h3 style={{ color: "#e8ecf7", margin: "6px 0" }}>{modelInfo?.sales_threshold ?? "—"}M</h3></div>
            </div>
            <p style={{ color: "#8fa0ba", fontSize: "12px", lineHeight: 1.6, margin: "18px 0 0" }}>
              <strong style={{ color: "#cbd5e1" }}>Important:</strong> This is a model-based category estimate, not a guaranteed sales forecast. Probabilities represent the model's estimated class probabilities.
            </p>
          </div>
        </>
      )}
    </div>
  );
}

// ==========================================
// MAIN APP
// ==========================================

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [apiStatus, setApiStatus] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);

  const [yearlySales, setYearlySales] = useState({
    years: [],
    sales: [],
  });

  const [genreSales, setGenreSales] = useState([]);
  const [topGamesData, setTopGamesData] = useState([]);

  const [regionalSales, setRegionalSales] = useState({
    labels: [],
    values: [],
  });

  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");

  // ========================================
  // FETCH DASHBOARD DATA
  // ========================================

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      setApiError("");

      try {
        const [
          statusResponse,
          dashboardResponse,
          yearlyResponse,
          genreResponse,
          topGamesResponse,
          regionalResponse,
        ] = await Promise.all([
          fetch(`${API_URL}/api/status`),
          fetch(`${API_URL}/api/dashboard`),
          fetch(`${API_URL}/api/sales-by-year`),
          fetch(`${API_URL}/api/sales-by-genre`),
          fetch(`${API_URL}/api/top-games`),
          fetch(`${API_URL}/api/regional-sales`),
        ]);

        const responses = [
          statusResponse,
          dashboardResponse,
          yearlyResponse,
          genreResponse,
          topGamesResponse,
          regionalResponse,
        ];

        if (responses.some((response) => !response.ok)) {
          throw new Error(
            "One or more API requests failed."
          );
        }

        const [
          statusData,
          dashboardResult,
          yearlyResult,
          genreResult,
          topGamesResult,
          regionalResult,
        ] = await Promise.all(
          responses.map((response) => response.json())
        );

        setApiStatus(
          statusData.status === "connected"
        );

        setDashboardData(dashboardResult);

        // YEARLY SALES

        setYearlySales({
          years: yearlyResult.labels || [],
          sales: yearlyResult.values || [],
        });

        // GENRE SALES

        setGenreSales(
          (genreResult.labels || []).map(
            (label, index) => ({
              genre: label,
              sales: genreResult.values[index] || 0,
            })
          )
        );

        // TOP GAMES

        setTopGamesData(
          getArray(topGamesResult, ["games", "data"]).map(
            (game) => ({
              Name: game.name,
              Platform: game.platform,
              Genre: game.genre,
              Global_Sales: game.sales,
            })
          )
        );

        // REGIONAL SALES

        setRegionalSales({
          labels: regionalResult.labels || [],
          values: regionalResult.values || [],
        });

      } catch (error) {
        console.error("Dashboard API error:", error);

        setApiStatus(false);

        setApiError(
          "Unable to connect to the backend. Please check that the FastAPI server is running."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // ========================================
  // NAVIGATION
  // ========================================

  const handleNavigation = (event, pageName) => {
    event.preventDefault();

    setActivePage(pageName);
    setSidebarOpen(false);
  };

  const pageDescription = {
    Dashboard: "Your video game sales overview",
    "Games Explorer": "Explore and search the game database",
    "Sales Analysis": "Analyze video game sales trends",
    "Top Games": "Discover the highest-selling games",
    "Regional Analysis": "Explore sales across global regions",
    "Advanced Analytics": "Interactive analysis with filters and insights",
    "ML Prediction": "Predict high-sales or low-sales game categories",
  };

  // ========================================
  // MAIN UI
  // ========================================

  return (
    <div className="app">

      {/* SIDEBAR */}

      <aside
        className={`sidebar ${
          sidebarOpen ? "sidebar-open" : ""
        }`}
      >

        <div className="logo">

          <div className="logo-icon">
            <Gamepad2 size={25} />
          </div>

          <div>
            <h2>GameScope</h2>
            <span>ANALYTICS</span>
          </div>

        </div>

        <div className="sidebar-label">
          MAIN MENU
        </div>

        <nav className="navigation">

          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <a
                href="#"
                key={item.name}
                className={`nav-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={(event) =>
                  handleNavigation(event, item.name)
                }
              >

                <Icon size={19} />

                <span>{item.name}</span>

                {activePage === item.name && (
                  <ArrowUpRight
                    size={15}
                    className="nav-arrow"
                  />
                )}

              </a>
            );
          })}

        </nav>

        {/* SIDEBAR BOTTOM */}

        <div className="sidebar-bottom">

          <a
            href="#"
            className="nav-item"
            onClick={(event) => event.preventDefault()}
          >
            <Settings size={19} />
            <span>Settings</span>
          </a>

          <div className="sidebar-profile">

            <div className="profile-avatar">
              GS
            </div>

            <div>
              <strong>GameScope</strong>
              <span>Analytics Platform</span>
            </div>

          </div>

        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">

        {/* TOPBAR */}

        <header className="topbar">

          <div className="topbar-left">

            <button
              className="menu-button"
              onClick={() =>
                setSidebarOpen(!sidebarOpen)
              }
              aria-label="Toggle sidebar"
            >
              <Menu size={21} />
            </button>

            <div className="breadcrumb">
              <span>Workspace</span>
              <span>/</span>
              <strong>{activePage}</strong>
            </div>

          </div>

          <div className="header-actions">

            <div
              className={`api-status ${
                apiStatus ? "connected" : "disconnected"
              }`}
            >
              <span className="status-dot" />

              {apiStatus
                ? "API Connected"
                : "API Disconnected"}
            </div>

            <button
              className="notification-button"
              aria-label="Notifications"
            >
              <Bell size={19} />
            </button>

            <div className="header-avatar">
              GS
            </div>

          </div>

        </header>

        {/* PAGE CONTENT */}

        <section className="dashboard">

          {loading ? (

            <div className="loading-message">
              Loading dashboard data...
            </div>

          ) : apiError ? (

            <div className="error-message">

              <h2>Backend Connection Error</h2>
              <p>{apiError}</p>

              <button
                className="reset-button"
                onClick={() => window.location.reload()}
              >
                <RotateCcw size={15} />
                Retry Connection
              </button>

            </div>

          ) : activePage === "Dashboard" ? (

            <Dashboard
              dashboardData={dashboardData}
              yearlySales={yearlySales}
              genreSales={genreSales}
              topGamesData={topGamesData}
            />

          ) : activePage === "Games Explorer" ? (

            <GamesExplorer />

          ) : activePage === "Regional Analysis" ? (

            <RegionalAnalysis
              regionalSales={regionalSales}
            />

          ) : activePage === "Advanced Analytics" ? (

            <AdvancedAnalytics />

          ) : activePage === "ML Prediction" ? (

            <MLPrediction />

          ) : activePage === "Sales Analysis" ? (

            <>

              <div className="welcome-row">

                <div>
                  <span className="section-label">
                    ANALYTICS
                  </span>

                  <h1>Sales Analysis</h1>

                  <p>{pageDescription[activePage]}</p>
                </div>

              </div>

              <div className="panel sales-panel">

                <div className="panel-header">
                  <div>
                    <h2>Yearly Sales Data</h2>
                    <p>Global sales by release year</p>
                  </div>
                </div>

                <div className="bar-chart">

                  {yearlySales.years.map((year, index) => {
                    const maxSales = Math.max(
                      ...yearlySales.sales,
                      1
                    );

                    return (
                      <div
                        className="bar-item"
                        key={year}
                      >

                        <div
                          className="bar"
                          style={{
                            height: `${
                              Number(
                                yearlySales.sales[index] || 0
                              ) / maxSales * 100
                            }%`,
                          }}
                          title={`${year}: ${yearlySales.sales[index]}M`}
                        />

                        <span>
                          {String(year).slice(-2)}
                        </span>

                      </div>
                    );
                  })}

                </div>

                <div className="chart-footer">
                  <span>Yearly global sales</span>
                  <span>Million units</span>
                </div>

              </div>

            </>

          ) : (

            <>

              <div className="welcome-row">

                <div>
                  <span className="section-label">
                    RANKINGS
                  </span>

                  <h1>Top Games</h1>

                  <p>{pageDescription[activePage]}</p>
                </div>

              </div>

              <div className="panel table-panel">

                <div className="panel-header">
                  <div>
                    <h2>Top Selling Games</h2>
                    <p>Ranked by global sales</p>
                  </div>
                </div>

                <div className="table-container">

                  <table>
                    <thead>
                      <tr>
                        <th>Rank</th>
                        <th>Game Name</th>
                        <th>Platform</th>
                        <th>Genre</th>
                        <th>Global Sales</th>
                      </tr>
                    </thead>

                    <tbody>

                      {topGamesData.map((game, index) => (
                        <tr
                          key={`${game.Name}-${index}`}
                        >
                          <td className="rank-number">
                            {index + 1}
                          </td>

                          <td className="game-name">
                            {game.Name}
                          </td>

                          <td>{game.Platform}</td>
                          <td>{game.Genre}</td>

                          <td className="sales-value">
                            {Number(
                              game.Global_Sales || 0
                            ).toFixed(2)}M
                          </td>
                        </tr>
                      ))}

                    </tbody>
                  </table>

                </div>

              </div>

            </>

          )}

          {/* FOOTER */}

          <footer className="dashboard-footer">
            <span>© 2026 GameScope Analytics</span>

            <span>
              Video Game Sales Intelligence Platform
            </span>
          </footer>

        </section>

      </main>

    </div>
  );
}

export default App;
