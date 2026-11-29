// import { useEffect, useMemo, useState } from "react";
import { thumb } from "../img";
import ThemeToggle from "../components/ThemeToggle";
import { goBack } from "../nav";
// import { Link, useNavigate, useParams } from "react-router-dom";
// import { api } from "../api";
// import { haversineKm } from "../components/TheatreMap";

// export default function Movie() {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const [movie, setMovie] = useState();
//   const [shows, setShows] = useState([]);
//   const [selectedDate, setSelectedDate] = useState(null);
//   const [myLocation, setMyLocation] = useState(null);
//   const [locationError, setLocationError] = useState("");

//   useEffect(() => {
//     api.get("/movies/" + id).then((res) => {
//       setMovie(res.data);
//       if (!res.data.upcoming) {
//         api.get("/shows", { params: { movieId: id } }).then((showsRes) => {
//           setShows(showsRes.data);
//           if (showsRes.data.length) setSelectedDate(showsRes.data[0].show_date);
//         });
//       }
//     });
//   }, [id]);

//   // show_date is ISO (YYYY-MM-DD), so a plain string sort is already chronological -
//   // without this, dates appeared in whatever order they first showed up in the
//   // theatre-sorted shows list (effectively random), not today-then-tomorrow-etc.
//   const dates = useMemo(() => [...new Set(shows.map((s) => s.show_date))].sort(), [shows]);

//   function findMe() {
//     setLocationError("");
//     if (!navigator.geolocation) {
//       setLocationError("Your browser doesn't support location.");
//       return;
//     }
//     navigator.geolocation.getCurrentPosition(
//       (pos) => setMyLocation({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
//       () => setLocationError("Location permission denied — enable it to sort cinemas by distance.")
//     );
//   }

//   // Group the selected date's shows by theatre, then sort by real distance
//   // from the viewer's actual location once granted (nearest first, like BMS
//   // does for your selected area) - falls back to alphabetical until then.
//   const theatreGroups = useMemo(() => {
//     const forDate = shows.filter((s) => s.show_date === selectedDate);
//     const groups = [];
//     for (const show of forDate) {
//       let group = groups.find((g) => g.theatre_name === show.theatre_name);
//       if (!group) {
//         group = {
//           theatre_name: show.theatre_name,
//           theatre_address: show.theatre_address,
//           latitude: show.latitude,
//           longitude: show.longitude,
//           shows: [],
//         };
//         groups.push(group);
//       }
//       group.shows.push(show);
//     }
//     if (myLocation) {
//       for (const g of groups) {
//         g.distanceKm =
//           g.latitude != null ? haversineKm(myLocation.lat, myLocation.lon, +g.latitude, +g.longitude) : null;
//       }
//       groups.sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity));
//     } else {
//       groups.sort((a, b) => a.theatre_name.localeCompare(b.theatre_name));
//     }
//     return groups;
//   }, [shows, selectedDate, myLocation]);

//   if (!movie) return <p>Loading...</p>;

//   return (
//     <div className="movie-page">
//       <div className="details card">
//         <img src={movie.poster_url} alt={movie.title} />
//         <section>
//           <h1>{movie.title}</h1>
//           <p>{movie.description}</p>
//           <p>
//             {movie.language} · {movie.genre}
//             {!movie.upcoming && <> · {movie.duration_minutes} min · {movie.certificate} · ★ {movie.rating}</>}
//           </p>
//         </section>
//       </div>

//       {movie.upcoming ? (
//         <div className="card coming-soon-panel">
//           <h2>Coming Soon</h2>
//           <p>Booking opens closer to release. Check back soon for showtimes.</p>
//         </div>
//       ) : (
//         <>
//           {dates.length > 0 && (
//         <div className="date-strip">
//           {dates.map((d) => {
//             const todayIso = new Date().toISOString().slice(0, 10);
//             const tomorrowIso = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
//             const label =
//               d === todayIso
//                 ? "TODAY"
//                 : d === tomorrowIso
//                 ? "TMRW"
//                 : new Date(d).toLocaleDateString("en-IN", { weekday: "short" }).toUpperCase();
//             return (
//               <button
//                 key={d}
//                 className={"date-pill" + (d === selectedDate ? " active" : "")}
//                 onClick={() => setSelectedDate(d)}
//               >
//                 {label}
//                 <b>{new Date(d).getDate()}</b>
//                 {new Date(d).toLocaleDateString("en-IN", { month: "short" })}
//               </button>
//             );
//           })}
//         </div>
//       )}

//       <div className="cinemas-header">
//         <h2>Cinemas</h2>
//         {!myLocation && (
//           <button className="ghost" onClick={findMe}>
//             Sort by distance from me
//           </button>
//         )}
//       </div>
//       {locationError && <p className="error">{locationError}</p>}

//       {theatreGroups.length === 0 && <p>No shows scheduled for this date.</p>}
//       {theatreGroups.map((group) => (
//         <div className="theatre-block card" key={group.theatre_name}>
//           <div className="theatre-block-header">
//             <div>
//               <h3>{group.theatre_name}</h3>
//               {group.theatre_address && <p className="theatre-address">{group.theatre_address}</p>}
//             </div>
//             {group.distanceKm != null && (
//               <span className="distance-tag">{group.distanceKm.toFixed(1)} km away</span>
//             )}
//           </div>
//           <div className="time-slots">
//             {group.shows.map((show) => (
//               <button key={show.id} className="time-slot" onClick={() => navigate("/show/" + show.id)}>
//                 {show.start_time.slice(0, 5)}
//                 <small>₹{show.price}</small>
//               </button>
//             ))}
//           </div>
//         </div>
//       ))}
//         </>
//       )}
//     </div>
//   );
// }


import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { landPoster } from "../sharedPoster";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { api, currentUser } from "../api";
import { haversineKm } from "../geo";
import Reviews from "../components/Reviews";
import { isWatchlisted, syncWatchlist, toggleWatchlist } from "../watchlist";
import { getCity } from "../location";
import { IcSearch } from "../components/Icons";

// Sold-out (housefull) showtimes are hidden from the list. Set this to false to
// show them instead as greyed-out, unclickable "Housefull" slots.
const HIDE_HOUSEFULL = true;

// Favourite cinemas are remembered in this browser, separately per logged-in account (or guest).
function favKey() {
  const u = currentUser();
  return "bms_fav_cinemas_" + (u && u.email ? u.email : "guest");
}
function loadFavs() {
  try {
    const raw = JSON.parse(localStorage.getItem(favKey()));
    return Array.isArray(raw) ? raw : [];
  } catch (e) {
    return [];
  }
}

function HeartIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 21s-7.5-4.6-9.5-9.2C1.2 8.6 3 5 6.4 5c2 0 3.6 1.1 4.6 2.7h2C14 6.1 15.6 5 17.6 5 21 5 22.8 8.6 21.5 11.8 19.5 16.4 12 21 12 21z" />
    </svg>
  );
}

function castSlug(name) {
  return String(name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// One neutral "unknown person" icon for everyone (no photos available).
function CastAvatar({ photo }) {
  const [bad, setBad] = useState(false);
  if (photo && !bad) {
    return <img className="cast-avatar" src={photo} alt="" loading="lazy" onError={() => setBad(true)} />;
  }
  return (
    <div className="cast-avatar" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="currentColor">
        <circle cx="12" cy="8.2" r="4.2" />
        <path d="M3.5 21c0-4.7 3.8-7.6 8.5-7.6s8.5 2.9 8.5 7.6z" />
      </svg>
    </div>
  );
}

const CREW_RE = /director|producer|music|composer|writer|story|screenplay|dialogue|cinemat|editor|choreo|lyric|art |action|stunt|vfx|costume|banner|presents/i;
function isCrew(p) {
  return CREW_RE.test(String(p.role || ""));
}

// BMS style: ★ 8.2/10 and "1.2K Votes" (real votes from the Ratings & Reviews below).
function RatingPill({ movieId, fallback, total }) {
  const [summary, setSummary] = useState(null);
  useEffect(() => {
    api
      .get("/movies/" + movieId + "/reviews")
      .then((res) => setSummary(res.data))
      .catch(() => {});
  }, [movieId]);
  const realVotes = summary?.count || 0;
  const votes = Math.max(Number(total) || 0, realVotes);
  const score = realVotes > 0 ? Number(summary.average) : Number(fallback);
  if (!score) return null;
  return (
    <a className="rating-pill" href="#ratings">
      <span className="rp-star">★</span>
      <b>{score.toFixed(1)}/10</b>
      {votes > 0 && <span className="rp-votes">({fmtCount(votes)}{votes >= 1000 ? "+" : ""} {votes === 1 ? "Vote" : "Votes"})</span>}
      <svg className="rp-chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
    </a>
  );
}

// Tags: genres, language, certificate, duration (like the BMS pill row).
function movieTags(movie) {
  const tags = [];
  if (!movie.upcoming && movie.duration_minutes) {
    const h = Math.floor(movie.duration_minutes / 60);
    const m = movie.duration_minutes % 60;
    tags.push((h ? h + "h " : "") + (m ? m + "m" : "").trim());
  }
  String(movie.genre || "")
    .split(/[,/&]|\s+/)
    .map((g) => g.trim())
    .filter(Boolean)
    .forEach((g) => tags.push(g));
  if (movie.certificate) tags.push(movie.certificate);
  String(movie.language || "")
    .split(/[,/&]/)
    .map((l) => l.trim())
    .filter(Boolean)
    .forEach((l) => tags.push(l));
  return [...new Set(tags.map((t) => t.trim()).filter(Boolean))];
}

// Fixed full-width "Book tickets" bar at the bottom of the movie details page.
function StickyBook({ onClick }) {
  return (
    <div className="sticky-book">
      <button type="button" onClick={onClick}>
        Book tickets
      </button>
    </div>
  );
}

// Horizontal row of other movies (poster, title, rating) like BMS "You might also like".
// A Coming Soon movie that is inside the advance-booking window (it already has screens from its release date) is shown
// like a movie in cinemas, with its showtimes and the Book tickets button. The server flags it as advance_booking.
const adv = (m) => (m && m.advance_booking ? { ...m, upcoming: false, advance: true } : m);
function advanceLabel(d) {
  const [y, mo, da] = String(d || "").slice(0, 10).split("-").map(Number);
  if (!y) return "Releasing soon";
  const t = new Date();
  const days = Math.round((new Date(y, mo - 1, da) - new Date(t.getFullYear(), t.getMonth(), t.getDate())) / 86400000);
  if (days <= 0) return "Releases today";
  if (days === 1) return "Releases tomorrow";
  if (days <= 7) return "Releasing in " + days + " days";
  return "Releases " + da + " " + ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][mo - 1];
}

function MoreMovies({ currentId, upcoming }) {
  const [movies, setMovies] = useState([]);
  useEffect(() => {
    api
      .get("/movies")
      .then((res) => setMovies(res.data))
      .catch(() => {});
  }, []);
  const list = movies.filter((m) => String(m.id) !== String(currentId) && !!m.upcoming === !!upcoming).slice(0, 12);
  if (list.length === 0) return null;
  return (
    <div className="more-movies">
      <h2>{upcoming ? "More coming soon" : "You might also like"}</h2>
      <div className="more-row">
        {list.map((m) => (
          <Link className="more-card" to={"/movie/" + m.id} key={m.id}>
            <img src={thumb(m.poster_url)} alt={m.title} loading="lazy" />
            <b>{m.title}</b>
            {!m.upcoming && Number(m.rating) > 0 && <small>★ {m.rating}</small>}
          </Link>
        ))}
      </div>
    </div>
  );
}

// 1234 -> "1.2K", 12 -> "12"
function fmtCount(n) {
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "K";
  return String(n);
}

function castInitials(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
}

function parseCast(raw) {
  try {
    const list = JSON.parse(raw || "[]");
    return Array.isArray(list) ? list.filter((p) => p && p.name) : [];
  } catch {
    return [];
  }
}

// Show price is the starting price: ₹100 at single screens, ₹150 at multiplexes.
const PRICE_BANDS = [
  { key: "low", label: "₹100 (Single screens)", test: (p) => p <= 100 },
  { key: "mid", label: "₹150 (Multiplexes)", test: (p) => p > 100 },
];

const SORTS = [
  { key: "relevance", label: "Relevance", hint: "Best options for you first" },
  { key: "frequent", label: "Most visited / booked", hint: "Cinemas you visit and book most come first" },
  { key: "distance", label: "Distance", hint: "Show nearest first" },
];

// One line per cinema: the quietest and the fastest-filling show, from the server's crowd forecast.
function crowdTip(shows) {
  const f = shows.filter((x) => x.crowd && x.crowd.level !== "full");
  if (f.length < 2) return "";
  const quiet = f.reduce((a, b) => (b.crowd.projectedPercent < a.crowd.projectedPercent ? b : a));
  const busy = f.reduce((a, b) => (b.crowd.projectedPercent > a.crowd.projectedPercent ? b : a));
  if (busy.crowd.projectedPercent - quiet.crowd.projectedPercent < 15) return "";
  const out = [];
  if (quiet.crowd.level === "quiet" || quiet.crowd.level === "steady") out.push("Quietest: " + time12(quiet.start_time));
  if (busy.crowd.level === "rush" || busy.crowd.level === "busy") out.push("Fills fastest: " + time12(busy.start_time));
  return out.join(" · ");
}

// green = plenty of seats, yellow = filling fast (under half left), full = housefull.
// If the API doesn't send seat counts, every show is treated as green.
function availability(show) {
  const total = Number(show.total_seats);
  const left = Number(show.available_seats);
  if (!Number.isFinite(total) || !Number.isFinite(left) || total <= 0) return "ok";
  if (left <= 0) return "full";
  if (left / total < 0.5) return "fast";
  return "ok";
}

function SortIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3" />
    </svg>
  );
}

function FilterIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
      <circle cx="16" cy="7" r="2" />
      <circle cx="8" cy="17" r="2" />
    </svg>
  );
}

// Dates are worked out in India time (IST), not UTC: at 2:30 AM on 11 Oct IST it is still 10 Oct in UTC.
function istToday() {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const get = (type) => parts.find((x) => x.type === type).value;
  return get("year") + "-" + get("month") + "-" + get("day");
}
function addDaysIso(iso, n) {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
// Which date the showtimes open on: today if it has shows, otherwise tomorrow, otherwise the earliest date that has any.
// Never "whatever show came first in the list" - that landed on random days. The viewer only changes it by tapping a date.
function defaultShowDate(rows) {
  const dates = [...new Set((rows || []).map((x) => x.show_date))].sort();
  if (!dates.length) return null;
  const today = istToday();
  if (dates.includes(today)) return today;
  const tomorrow = addDaysIso(today, 1);
  if (dates.includes(tomorrow)) return tomorrow;
  return dates.find((d) => d > today) || dates[0];
}
// "2026-10-11" -> a Date that always reads as that calendar day (formatted with timeZone: "UTC")
function isoDay(iso) {
  return new Date(iso + "T00:00:00Z");
}

// Class prices for a theatre type. Mirrors Pricing.java: base ₹100 (single screen) / ₹150 (multiplex).
function classPriceList(theatreType) {
  const base = theatreType === "MULTIPLEX" ? 150 : 100;
  return [
    ["Recliner", base * 3],
    ["Balcony", base * 1.5],
    ["Second Class", base * 1.25],
    ["Dress Class", base],
  ];
}

function time12(t) {
  const [hh, mm] = String(t).split(":");
  const n = parseInt(hh, 10);
  return String(n % 12 || 12).padStart(2, "0") + ":" + mm + " " + (n < 12 ? "AM" : "PM");
}

function slotKind(t) {
  const n = parseInt(String(t).slice(0, 2), 10);
  if (n >= 22 || n < 4) return "late";
  if (n < 8) return "early";
  return "";
}

const MON3 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function relDate(d) {
  const [y, m, day] = String(d).slice(0, 10).split("-").map(Number);
  return day + " " + MON3[m - 1] + ", " + y;
}

// Cinema "logo": a coloured tile with the brand initials (we have no official logo images).
function logoStyle(name) {
  let hsh = 0;
  for (const ch of String(name)) hsh = (hsh * 31 + ch.charCodeAt(0)) % 360;
  return { background: "hsl(" + hsh + ",55%,94%)", color: "hsl(" + hsh + ",60%,35%)", borderColor: "hsl(" + hsh + ",45%,82%)" };
}
function logoText(name) {
  const w = String(name).replace(/[:\-].*$/, "").trim().split(/\s+/).filter(Boolean);
  return ((w[0]?.[0] || "") + (w[1]?.[0] || "")).toUpperCase();
}

// "Tell me when tickets cost X or less" for movies that are already showing. Saved on the account; the server notifies once.
function PriceAlert({ movieId }) {
  const [saved, setSaved] = useState(null); // null = loading, 0 = none, else the price
  const [busy, setBusy] = useState(false);
  const PRICES = [120, 150, 200, 250];
  useEffect(() => {
    let live = true;
    api.get("/price-alerts/" + movieId)
      .then((r) => live && setSaved(Number(r.data && r.data.max_price) || 0))
      .catch(() => live && setSaved(0));
    return () => {
      live = false;
    };
  }, [movieId]);
  const pick = async (p) => {
    setBusy(true);
    try {
      await api.put("/price-alerts/" + movieId, { max_price: p });
      setSaved(p);
    } catch {
      /* leave as is; the buttons stay usable */
    }
    setBusy(false);
  };
  const clear = async () => {
    setBusy(true);
    try {
      await api.delete("/price-alerts/" + movieId);
      setSaved(0);
    } catch {
      /* keep the alert if removing failed */
    }
    setBusy(false);
  };
  if (saved === null) return null;
  return (
    <div className="pa-card">
      <div className="pa-top">
        <b>🔔 Price alert</b>
        {saved ? <button type="button" className="pa-clear" disabled={busy} onClick={clear}>Remove</button> : null}
      </div>
      <p>{saved ? "We will notify you when tickets cost ₹" + saved + " or less." : "Get notified when tickets for this movie cost less than:"}</p>
      <div className="pa-chips">
        {PRICES.map((p) => (
          <button type="button" key={p} disabled={busy} className={saved === p ? "on" : ""} onClick={() => pick(p)}>
            ₹{p}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Movie() {
  const { id } = useParams();
  // Opening a movie always starts at the top (trailer banner first), even when the list you came from was scrolled down.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [movie, setMovie] = useState();
  const heroRef = useRef(null);
  const [trailerOpen, setTrailerOpen] = useState(false);
  // Parallax: the hero picture drifts slower than the page as you scroll.
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const el = heroRef.current;
        if (el) el.style.setProperty("--py", Math.min(60, Math.max(0, window.scrollY) * 0.3).toFixed(1));
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); if (raf) cancelAnimationFrame(raf); };
  }, []);
  const [shows, setShows] = useState([]);
  const [showsLoaded, setShowsLoaded] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [myLocation, setMyLocation] = useState(null);
  const [locationError, setLocationError] = useState("");
  const [sortBy, setSortBy] = useState("relevance");
  const [sheet, setSheet] = useState(null); // "sort" | "filter" | "cinema" | null
  const [infoGroup, setInfoGroup] = useState(null); // theatre shown in the cinema details sheet
  const [priceBands, setPriceBands] = useState([]);
  const [language, setLanguage] = useState(null);
  const [formats, setFormats] = useState([]); // "2D" / "3D"
  const [langFilter, setLangFilter] = useState([]); // languages of the shows
  const [favs, setFavs] = useState(loadFavs);
  const [favOnly, setFavOnly] = useState(false);
  const [visited, setVisited] = useState([]);
  const [booked, setBooked] = useState({}); // cinema name -> number of confirmed bookings by this viewer
  const [shareMsg, setShareMsg] = useState("");
  const [interested, setInterested] = useState(false);
  const [offers, setOffers] = useState([]);
  const [cineQuery, setCineQuery] = useState("");
  const [cineSearch, setCineSearch] = useState(false);
  const [hintOff, setHintOff] = useState(false);
  const [readMore, setReadMore] = useState(false);
  useEffect(() => {
    api.get("/coupons").then((res) => setOffers(res.data)).catch(() => {});
  }, []);

  // Is this coming-soon movie already on the viewer's watchlist?
  useEffect(() => {
    if (movie) {
      setInterested(isWatchlisted(movie.id));
      syncWatchlist().then(() => setInterested(isWatchlisted(movie.id)));
    }
  }, [movie]);

  useEffect(() => {
    // Show the last saved copy of this movie and its showtimes straight away; the fresh copy replaces it below.
    try {
      const m0 = adv(JSON.parse(localStorage.getItem("bms_swr_/movies/" + id) || "null"));
      if (m0 && String(m0.id) === String(id)) {
        setMovie(m0);
        if (!m0.upcoming) {
          const s0 = JSON.parse(localStorage.getItem("bms_swr_/shows/" + id + "/" + getCity()) || "null");
          if (Array.isArray(s0) && s0.length) {
            setShows(s0);
            setShowsLoaded(true);
            setSelectedDate((cur) => cur || defaultShowDate(s0));
          }
        }
      }
    } catch {}
    api.get("/movies/" + id).then((res) => {
      try {
        localStorage.setItem("bms_swr_/movies/" + id, JSON.stringify(res.data));
      } catch {}
      const d0 = adv(res.data);
      setMovie(d0);
      try {
        const d = res.data;
        const rec = JSON.parse(localStorage.getItem("bms_recent_movies") || "[]").filter((x) => x.id !== d.id);
        rec.unshift({ id: d.id, title: d.title, poster_url: d.poster_url, rating: d.rating, votes: d.votes, upcoming: d.upcoming, release_date: d.release_date, language: d.language, genre: d.genre });
        localStorage.setItem("bms_recent_movies", JSON.stringify(rec.slice(0, 10)));
      } catch {}
      if (!d0.upcoming) {
        try {
          localStorage.setItem("bms_last_movie", JSON.stringify({ id: res.data.id, title: res.data.title, poster_url: res.data.poster_url, rating: res.data.rating, genre: res.data.genre }));
        } catch {}
      }
      if (!d0.upcoming) {
        api.get("/shows", { params: { movieId: id, city: getCity() } }).then((showsRes) => {
          try {
            localStorage.setItem("bms_swr_/shows/" + id + "/" + getCity(), JSON.stringify(showsRes.data));
          } catch {}
          setShows(showsRes.data);
          setShowsLoaded(true);
          // Keep the date the viewer already picked while the fresh list arrives.
          if (showsRes.data.length)
            setSelectedDate((cur) => (cur && showsRes.data.some((x) => x.show_date === cur) ? cur : defaultShowDate(showsRes.data)));
        });
      }
    });
  }, [id]);

  // "Visited" = cinemas where the logged-in user has a confirmed booking whose show has already started.
  useEffect(() => {
    if (!currentUser()) return;
    api
      .get("/bookings/me")
      .then((res) => {
        // Show times are India time (IST), so compare against the real instant, not the phone's own clock.
        const now = Date.now();
        const names = res.data
          .filter((b) => {
            if (b.status !== "CONFIRMED") return false;
            const startsAt = Date.parse(String(b.show_date).slice(0, 10) + "T" + String(b.start_time).slice(0, 5) + ":00+05:30");
            return startsAt < now;
          })
          .map((b) => b.theatre_name);
        setVisited([...new Set(names)]);
        const counts = {};
        for (const b of res.data) if (b.status === "CONFIRMED") counts[b.theatre_name] = (counts[b.theatre_name] || 0) + 1;
        setBooked(counts);
      })
      .catch(() => {});
  }, []);

  function toggleFav(name) {
    setFavs((current) => {
      const next = current.includes(name) ? current.filter((n) => n !== name) : [...current, name];
      try {
        localStorage.setItem(favKey(), JSON.stringify(next));
      } catch (e) {
        // storage unavailable - favourites just last for this visit
      }
      return next;
    });
  }

  // Share: opens the device share sheet when available (phones), otherwise copies the link.
  async function shareMovie() {
    const url = window.location.href;
    const title = movie ? movie.title : "BookMyShow";
    try {
      if (navigator.share) {
        await navigator.share({ title, text: title + " - book tickets on BookMyShow", url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setShareMsg("Link copied!");
      setTimeout(() => setShareMsg(""), 2000);
    } catch (e) {
      if (e && e.name === "AbortError") return; // the user just closed the share sheet
      window.prompt("Copy this link to share:", url);
    }
  }

  // show_date is ISO (YYYY-MM-DD), so a plain string sort is already chronological -
  // without this, dates appeared in whatever order they first showed up in the
  // theatre-sorted shows list (effectively random), not today-then-tomorrow-etc.
  const dates = useMemo(() => [...new Set(shows.map((s) => s.show_date))].sort(), [shows]);

  function findMe(onDone) {
    setLocationError("");
    if (!navigator.geolocation) {
      setLocationError("Your browser doesn't support location.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setMyLocation({ lat: pos.coords.latitude, lon: pos.coords.longitude });
        if (onDone) onDone();
      },
      () => setLocationError("Location permission denied — enable it to sort cinemas by distance.")
    );
  }

  function chooseSort(key) {
    if (key === "distance" && !myLocation) {
      // Needs the viewer's real location first; only switch once it's granted.
      findMe(() => {
        setSortBy("distance");
        setSheet(null);
      });
      return;
    }
    setSortBy(key);
    setSheet(null);
  }

  function toggleBand(key) {
    setPriceBands((current) => (current.includes(key) ? current.filter((k) => k !== key) : [...current, key]));
  }

  // Group the selected date's shows by theatre. Relevance (default): theatres with
  // the most bookable showtimes first, then cheapest, then name. Distance: nearest
  // first using the viewer's real location, once granted.
  const theatreGroups = useMemo(() => {
    const bands = PRICE_BANDS.filter((b) => priceBands.includes(b.key));
    const forDate = shows.filter((s) => {
      if (s.show_date !== selectedDate) return false;
      if (HIDE_HOUSEFULL && availability(s) === "full") return false;
      if (bands.length && !bands.some((b) => b.test(Number(s.price)))) return false;
      if (formats.length && !formats.includes(s.format || "2D")) return false;
      if (langFilter.length && !langFilter.includes(s.language || movie?.language)) return false;
      return true;
    });
    const groups = [];
    for (const show of forDate) {
      let group = groups.find((g) => g.theatre_name === show.theatre_name);
      if (!group) {
        group = {
          theatre_name: show.theatre_name,
          theatre_address: show.theatre_address,
          theatre_type: show.theatre_type,
          latitude: show.latitude,
          longitude: show.longitude,
          shows: [],
        };
        groups.push(group);
      }
      group.shows.push(show);
    }
    if (myLocation) {
      for (const g of groups) {
        g.distanceKm =
          g.latitude != null ? haversineKm(myLocation.lat, myLocation.lon, +g.latitude, +g.longitude) : null;
      }
    }
    if (sortBy === "distance" && myLocation) {
      groups.sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity));
    } else {
      const minPrice = (g) => Math.min(...g.shows.map((s) => Number(s.price)));
      const bk = (g) => booked[g.theatre_name] || 0;
      const fav = (g) => Number(favs.includes(g.theatre_name));
      // Frequently booked: your most-used cinemas first. Relevant: liked cinemas, then the ones you use, then the busiest.
      groups.sort(
        (a, b) =>
          (sortBy === "frequent" ? bk(b) - bk(a) : 0) ||
          fav(b) - fav(a) ||
          bk(b) - bk(a) ||
          b.shows.length - a.shows.length ||
          minPrice(a) - minPrice(b) ||
          a.theatre_name.localeCompare(b.theatre_name)
      );
    }
    return favOnly ? groups.filter((g) => favs.includes(g.theatre_name)) : groups;
  }, [shows, selectedDate, myLocation, sortBy, priceBands, favs, favOnly, formats, langFilter, movie, booked]);

  if (!movie)
    return (
      <div className="movie-page" aria-busy="true" aria-label="Loading movie">
        <div className="sk sk-hero" />
        <div className="sk" style={{ height: 26, width: "58%", margin: "0 0 12px" }} />
        <div className="sk" style={{ height: 14, width: "40%", margin: "0 0 22px" }} />
        <div className="sk" style={{ height: 14, width: "92%", margin: "0 0 8px" }} />
        <div className="sk" style={{ height: 14, width: "84%" }} />
      </div>
    );

  const todayIso = istToday();
  const tomorrowIso = addDaysIso(todayIso, 1);
  const hasShowsForDate = shows.some((s) => s.show_date === selectedDate);
  const languages = movie.language
    ? String(movie.language)
        .split(/[,/&]/)
        .map((l) => l.trim())
        .filter(Boolean)
    : [];
  const activeLanguage = language || languages[0];
  const showLanguages = [...new Set([...shows.map((s) => s.language).filter(Boolean), ...languages])];

  function chipDate(d) {
    const day = isoDay(d);
    if (d === todayIso) return "Today, " + day.getUTCDate() + " " + day.toLocaleDateString("en-IN", { month: "short", timeZone: "UTC" });
    if (d === tomorrowIso) return "Tomorrow, " + day.getUTCDate() + " " + day.toLocaleDateString("en-IN", { month: "short", timeZone: "UTC" });
    return day.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
  }

  // Price alert and "I'm interested": coming-soon movies keep them up top; for movies in cinemas they sit after the offers,
  // as in the real app (rating, tags, story, trending, offers, then the extras).
  const extrasBlock = (
    <>
      {!movie.upcoming && !movie.advance && currentUser() && <PriceAlert movieId={movie.id} />}
        {(movie.upcoming || Number(movie.interested_base) > 0) && (
          <div className="interest-card">
            <span className="ic-thumb">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="#1ea83c"><path d="M2 21h4V9H2v12zm20-11c0-1.1-.9-2-2-2h-6.3l1-4.6.03-.3c0-.4-.2-.8-.4-1.1L13.2 1 6.6 7.6C6.2 8 6 8.5 6 9v10c0 1.1.9 2 2 2h9c.8 0 1.5-.5 1.8-1.2l3-7c.1-.2.2-.5.2-.8v-2z" /></svg>
            </span>
            <div className="ic-text">
              <b>{interested ? <><strong>You</strong> and </> : null}{fmtCount(Number(movie.interested_base) || 0)}+ are interested</b>
              <small>{interested ? "Movie added to your Wishlist in your Profile" : movie.upcoming ? "Tap to get notified when bookings open" : "Tap to add this movie to your Wishlist"}</small>
            </div>
            <button type="button" onClick={() => setInterested(toggleWatchlist(movie))}>
              {interested ? "Undo" : "I'm interested"}
            </button>
          </div>
        )}
    </>
  );

  const booking = !movie.upcoming && searchParams.get("book") === "1";
  const formatOptions = [...new Set(shows.map((x) => x.format || "2D"))].sort();
  const handleBook = () => {
    const langs = new Set(shows.map((x) => x.language || movie.language));
    if (formatOptions.length === 1 && langs.size <= 1) {
      // Only one language and format (e.g. Telugu 2D): go straight to the showtimes.
      setFormats(formatOptions);
      setLangFilter([]);
      openBooking();
    } else if (formatOptions.length > 0) setSheet("lf");
    else openBooking();
  };
  const openBooking = () => {
    setSearchParams({ book: "1" });
    window.scrollTo(0, 0);
  };

  return (
    <div className="movie-page">
      {booking ? (
        <div className="book-head">
          <button type="button" className="book-back" onClick={() => goBack(navigate)} aria-label="Back">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <div className="bh-text">
            <b>{movie.title}</b>
            {movie.duration_minutes ? <small>Movie runtime: {Math.floor(movie.duration_minutes / 60)}h {movie.duration_minutes % 60}m</small> : null}
          </div>
          <ThemeToggle inline />
          {shows.length > 0 && (
            <>
              <button type="button" className="book-back bh-icon" onClick={() => setCineSearch((x) => !x)} aria-label="Search cinemas">
                <IcSearch width={22} height={22} />
              </button>
              <button type="button" className="book-back bh-icon" onClick={() => setSheet("filter")} aria-label="Filters">
                <FilterIcon />
              </button>
            </>
          )}
        </div>
      ) : (
      <>
      <div className="mv-bar">
        <button type="button" onClick={() => goBack(navigate)} aria-label="Back">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <h1>{movie.title}</h1>
        <ThemeToggle inline />
        <button type="button" onClick={shareMovie} aria-label="Share">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <path d="M8.600 13.500l6.800 4M15.400 6.500l-6.800 4" />
          </svg>
        </button>
      </div>
      {shareMsg && <p className="share-msg mv-share-msg">{shareMsg}</p>}

      <div className="mv-hero" ref={heroRef}>
        <img className="mv-hero-bg" aria-hidden="true" alt="" src={thumb(movie.poster_url, "w185")} />
        <img className="mv-poster" decoding="async" fetchpriority="high" src={thumb(movie.poster_url)} alt={movie.title} ref={(el) => el && landPoster(movie.id, el)} />
        {movie.trailer_key ? (
          <button type="button" className="mv-trailer" onClick={() => setTrailerOpen(true)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z" />
          </svg>
          Trailer
          </button>
        ) : (
        <a
          className="mv-trailer"
          href={"https://www.youtube.com/results?search_query=" + encodeURIComponent(movie.title + " official trailer")}
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z" />
          </svg>
          Trailer
        </a>
        )}
        <span className="mv-strip">{movie.upcoming ? "Coming soon" : movie.advance ? advanceLabel(movie.release_date) : "In cinemas"}</span>
      </div>
      {trailerOpen && movie.trailer_key && (
        <div className="trailer-overlay" onClick={() => setTrailerOpen(false)}>
          <div className="trailer-box" onClick={(e) => e.stopPropagation()}>
            <iframe
              src={"https://www.youtube-nocookie.com/embed/" + movie.trailer_key + "?autoplay=1&rel=0&playsinline=1"}
              title={movie.title + " trailer"}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
            />
            <button type="button" onClick={() => setTrailerOpen(false)}>Close</button>
          </div>
        </div>
      )}

      <div className="mv-info">
        {!movie.upcoming && !movie.advance && <RatingPill movieId={id} fallback={movie.rating} total={movie.votes} />}
        <p className="mv-meta">
          {[
            // runtime is shown on the booking page header ("Movie runtime"); the real app's details line has genre, certificate, date
            String(movie.genre || "").replace(/[/]/g, ", "),
            movie.certificate,
            movie.release_date ? relDate(movie.release_date) : null,
          ]
            .filter(Boolean)
            .join(" \u2002•\u2002 ")}
        </p>
        <div className="mv-tags">
          {(() => {
            const plus = (arr) => (arr.length > 3 ? arr.slice(0, 3).join(", ") + ", +" + (arr.length - 3) : arr.join(", "));
            const fm = [...new Set(shows.map((x) => x.format || "2D"))].sort();
            const lg = [
              ...new Set([
                ...String(movie.language || "")
                  .split(/[,/&]/)
                  .map((l) => l.trim().toUpperCase())
                  .filter(Boolean),
                ...shows.map((x) => String(x.language || "").toUpperCase()).filter(Boolean),
              ]),
            ];
            return (
              <>
                {fm.length > 0 && <span>{plus(fm)}</span>}
                {lg.length > 0 && <span>{plus(lg)}</span>}
                {(() => {
                  let mine = 0;
                  try {
                    mine = JSON.parse(localStorage.getItem("bms_my_ratings") || "{}")[String(movie.id)] || 0;
                  } catch (e) {
                    mine = 0;
                  }
                  return mine ? <span className="mv-mine">★ You rated {mine}/5</span> : null;
                })()}
              </>
            );
          })()}
        </div>
        <p className={"mv-desc" + (readMore ? " open" : "")}>
          {movie.description}
          {!readMore && String(movie.description || "").length > 110 && (
            <button type="button" className="mv-more" onClick={() => setReadMore(true)}>
              ...Read more
            </button>
          )}
        </p>
        {movie.upcoming && extrasBlock}
      </div>

      {!movie.upcoming && !movie.advance && (
        <div className="trending-bar">
          <span className="tb-tag">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 17l6-6 4 4 8-8" />
              <path d="M15 7h6v6" />
            </svg>
            Trending
          </span>
          <span className="tb-text">
            {Math.max(Number(movie.tickets_last_day) || 0, Number(movie.tickets_last_hour) || 0) > 0 ? (
              <>
                <b>{(() => { const n = Math.max(Number(movie.tickets_last_day) || 0, Number(movie.tickets_last_hour) || 0); return n >= 10000 ? (n / 1000).toFixed(2).replace(/\.?0+$/, "") + "K" : fmtCount(n); })()}</b><span className="tb-long"> tickets booked in last 24 hours</span><span className="tb-short"> tickets booked today</span>
              </>
            ) : (
              <>Bookings are open. Grab your seats!</>
            )}
          </span>
        </div>
      )}

      {!movie.upcoming && offers.length > 0 && (
        <div className="mv-offers">
          <h2>Top offers for you</h2>
          <div className="mv-offer-row">
            {offers.map((o) => (
              <Link to="/offers" className="mv-offer" key={o.code}>
                <i>%</i>
                <span>
                  <b>{o.description}</b>
                  <small title={"Use code " + o.code}>Use code <u>{o.code}</u> · tap for details</small>
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {!movie.upcoming && <div className="mv-extras">{extrasBlock}</div>}

      {[["Cast", parseCast(movie.cast_crew).filter((p) => !isCrew(p))], ["Crew", parseCast(movie.cast_crew).filter(isCrew)]].map(
        ([label, list]) =>
          list.length > 0 && (
            <div className="cast-block" key={label}>
              <h2>{label}</h2>
              <div className="cast-row">
                {list.map((p) => (
                  <div className="cast-item" key={p.name + p.role}>
                    <CastAvatar photo={p.photo} />
                    <b>{p.name}</b>
                    <small>{p.role}</small>
                  </div>
                ))}
              </div>
            </div>
          )
      )}

      </>
      )}

      {movie.upcoming ? (
        <>
          <MoreMovies currentId={id} upcoming={true} />
        </>
      ) : (
        <>
          {booking && (<>
          {dates.length > 0 && (
        <div className="date-strip">
          {dates.map((d) => {
            const label = isoDay(d).toLocaleDateString("en-IN", { weekday: "short", timeZone: "UTC" }).toUpperCase();
            return (
              <button
                key={d}
                className={"date-pill" + (d === selectedDate ? " active" : "")}
                onClick={() => setSelectedDate(d)}
              >
                {label}
                <b>{isoDay(d).getUTCDate()}</b>
                {isoDay(d).toLocaleDateString("en-IN", { month: "short", timeZone: "UTC" })}
              </button>
            );
          })}
        </div>
      )}

      {shows.length > 0 && (
      <>
      {cineSearch && (
        <div className="cine-search">
          <IcSearch width={18} height={18} />
          <input autoFocus placeholder="Search for cinema" value={cineQuery} onChange={(e) => setCineQuery(e.target.value)} />
        </div>
      )}
      <div className="cinemas-header" id="showtimes" />
      <div className="lf-row">
        <span>
          {movie.language}
          {formats.length > 0 ? "  •  " + formats.join(", ") : ""}
        </span>
        <button type="button" onClick={() => setSheet("lf")}>
          Change ›
        </button>
      </div>

      <div className="mv-toolbar">
        <button className="mv-tool" onClick={() => setSheet("sort")}>
          <SortIcon />
          <span>Sort by</span>
          <i className="chev">⌄</i>
        </button>
        <span className="mv-sep" />
        <button className={"mv-tool" + (formats.length ? " on" : "")} onClick={() => setSheet("filter")}>
          <span>Special Formats</span>
          <i className="chev">⌄</i>
        </button>
        <button className={"mv-tool" + (priceBands.length ? " on" : "")} onClick={() => setSheet("filter")}>
          <span>Price</span>
          <i className="chev">⌄</i>
        </button>
        <button className={"mv-tool" + (favOnly ? " on" : "")} onClick={() => setFavOnly((x) => !x)}>
          <span>Favourites</span>
        </button>
        <button
          className={"mv-tool" + (sortBy === "frequent" ? " on" : "")}
          onClick={() => {
            setFavOnly(false);
            setSortBy((cur) => (cur === "frequent" ? "relevance" : "frequent"));
          }}
        >
          <span>Most Visited</span>
        </button>
      </div>

      {(() => {
        const active = favOnly ? "liked" : sortBy === "frequent" ? "frequent" : sortBy === "distance" ? "nearest" : "relevant";
        const tabs = [
          { key: "relevant", label: "Relevant", go: () => { setFavOnly(false); setSortBy("relevance"); } },
          { key: "frequent", label: "Frequently booked", go: () => { setFavOnly(false); setSortBy("frequent"); } },
          { key: "liked", label: "♥ Liked" + (favs.length ? " (" + favs.length + ")" : ""), go: () => setFavOnly(true) },
          { key: "nearest", label: "Nearest", go: () => { setFavOnly(false); chooseSort("distance"); } },
        ];
        const hasHistory = Object.keys(booked).length > 0;
        return (
          <>
            <div className="cin-tabs" role="tablist">
              {tabs.map((t) => (
                <button key={t.key} type="button" role="tab" aria-selected={active === t.key} className={active === t.key ? "on" : ""} onClick={t.go}>
                  {t.label}
                </button>
              ))}
            </div>
            {active === "frequent" && !hasHistory && (
              <p className="cin-tab-hint">Book a few tickets and the cinemas you use most will show up here first.</p>
            )}
            {active === "liked" && favs.length === 0 && <p className="cin-tab-hint">Tap the ♡ on a cinema to keep it in this tab.</p>}
          </>
        );
      })()}

      </>
      )}

      {locationError && sheet === null && <p className="error">{locationError}</p>}

      {showsLoaded && shows.length === 0 && (
        <div className="no-cinemas">
          <b>No cinemas in {getCity()} yet</b>
          <span>Shows for this movie aren't available in your city right now.</span>
          <Link to="/city">Change city</Link>
        </div>
      )}

      {shows.length > 0 && theatreGroups.length === 0 && (
        <p>
          {hasShowsForDate ? "No shows match your filters." : "No shows scheduled for this date."}
          {hasShowsForDate && (priceBands.length > 0 || formats.length > 0 || langFilter.length > 0 || favOnly) && (
            <>
              {" "}
              <button
                className="ghost mv-inline"
                onClick={() => {
                  setPriceBands([]);
                  setFormats([]);
                  setLangFilter([]);
                  setFavOnly(false);
                }}
              >
                Clear filters
              </button>
            </>
          )}
        </p>
      )}
      {theatreGroups.filter((g) => !cineQuery.trim() || g.theatre_name.toLowerCase().includes(cineQuery.trim().toLowerCase())).map((group) => (
        <div className="theatre-block card" key={group.theatre_name}>
          <div className="theatre-block-header">
            <span className="th-logo" style={logoStyle(group.theatre_name)}>{logoText(group.theatre_name)}</span>
            <div className="th-main">
              <h3>
                {group.theatre_name}
                <button
                  type="button"
                  className="info-btn"
                  aria-label={"About " + group.theatre_name}
                  title="Cinema details"
                  onClick={() => {
                    setInfoGroup(group);
                    setSheet("cinema");
                  }}
                >
                  i
                </button>
                {visited.includes(group.theatre_name) && <span className="visited-tag">Visited</span>}
                {(booked[group.theatre_name] || 0) >= 2 && <span className="freq-tag">Frequently booked</span>}
              </h3>
              {group.shows[0]?.cancellable === false ? (
                <p className="th-cancel no">Non-cancellable</p>
              ) : (
                <p className="th-cancel">Cancellation available</p>
              )}
              {group.theatre_address && <p className="theatre-address">{group.theatre_address}</p>}
            </div>
            <div className="theatre-block-side">
              {group.distanceKm != null && (
                <span className="distance-tag">{group.distanceKm.toFixed(1)} km away</span>
              )}
              <button
                className={"fav-btn" + (favs.includes(group.theatre_name) ? " on" : "")}
                onClick={() => toggleFav(group.theatre_name)}
                aria-label={favs.includes(group.theatre_name) ? "Remove from favourites" : "Add to favourites"}
                title={favs.includes(group.theatre_name) ? "Remove from favourites" : "Add to favourites"}
              >
                <HeartIcon />
              </button>
            </div>
          </div>
          {crowdTip(group.shows) && <p className="crowd-tip">{crowdTip(group.shows)}</p>}
          <div className="time-slots">
            {group.shows.map((show) => {
              const av = availability(show);
              return (
                <button
                  key={show.id}
                  className={"time-slot " + av}
                  disabled={av === "full"}
                  title={show.crowd ? show.crowd.label + ". " + show.crowd.tip : av === "full" ? "Housefull" : av === "fast" ? "Filling fast" : "Available"}
                  onClick={() => navigate("/show/" + show.id)}
                >
                  {time12(show.start_time)}
                  <small>{av === "full" ? "Housefull" : show.format || "2D"}</small>
                  {show.crowd && av !== "full" && (
                    <span className={"crowd-bar " + show.crowd.level} aria-label={show.crowd.label}>
                      <i style={{ width: Math.max(8, Math.min(100, show.crowd.projectedPercent)) + "%" }} />
                    </span>
                  )}
                  {slotKind(show.start_time) && <i className={"slot-badge " + slotKind(show.start_time)}>{slotKind(show.start_time) === "late" ? "☾" : "☀"}</i>}
                </button>
              );
            })}
          </div>
        </div>
      ))}

        </>)}
        {!booking && (<>
        {!movie.advance && <div id="ratings"><Reviews movieId={id} /></div>}
        <MoreMovies currentId={id} upcoming={false} />
        <StickyBook onClick={handleBook} />
        </>)}
        </>
      )}

      {booking && !hintOff && theatreGroups.some((g) => g.shows.some((x) => slotKind(x.start_time))) && (
        <div className="slot-hint">
          <span><i className="slot-badge late">☾</i> Late night shows</span>
          <span><i className="slot-badge early">☀</i> Early morning shows</span>
          <button type="button" onClick={() => setHintOff(true)} aria-label="Close">×</button>
        </div>
      )}

      {sheet === "cinema" && infoGroup && (
        <div className="sheet-backdrop" onClick={() => setSheet(null)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-head">
              <h3>{infoGroup.theatre_name}</h3>
            </div>
            <div className="ci-tags">
              <span>{infoGroup.theatre_type === "MULTIPLEX" ? "Multiplex" : "Single screen"}</span>
              <span>10 rows × 15 seats</span>
              {infoGroup.distanceKm != null && <span>{infoGroup.distanceKm.toFixed(1)} km away</span>}
            </div>
            {infoGroup.theatre_address && <p className="ci-address">{infoGroup.theatre_address}</p>}
            {infoGroup.latitude != null && (
              <a
                className="ci-directions"
                href={"https://www.google.com/maps/dir/?api=1&destination=" + infoGroup.latitude + "," + infoGroup.longitude}
                target="_blank"
                rel="noopener noreferrer"
              >
                Get directions
              </a>
            )}
            <h4 className="sheet-label">Ticket prices</h4>
            <div className="ci-prices">
              {classPriceList(infoGroup.theatre_type).map(([name, price]) => (
                <div key={name}>
                  <span>{name}</span>
                  <b>₹{price}</b>
                </div>
              ))}
            </div>
            <h4 className="sheet-label">Good to know</h4>
            <ul className="ci-notes">
              <li>Seats are held for 10 minutes while you pay.</li>
              <li>Bookings can be cancelled from My Bookings.</li>
              <li>Up to 10 tickets per booking.</li>
            </ul>
            <button className="sheet-done" onClick={() => setSheet(null)}>
              Close
            </button>
          </div>
        </div>
      )}

      {sheet === "lf" && (
        <div className="sheet-backdrop" onClick={() => setSheet(null)}>
          <div className="sheet lf-sheet" onClick={(e) => e.stopPropagation()}>
            <i className="grab" />
            <small className="lf-movie">{movie.title}</small>
            <h3 className="lf-title">Select language and format</h3>
            {(() => {
              const byLang = showLanguages
                .map((l) => ({
                  l,
                  fs: [...new Set(shows.filter((x) => (x.language || movie.language) === l).map((x) => x.format || "2D"))].sort(),
                }))
                .filter((x) => x.fs.length > 0);
              const rows = byLang.length > 1 ? byLang : [{ l: String(movie.language || ""), fs: formatOptions }];
              const many = byLang.length > 1;
              return (
                <>
                  {rows.map(({ l, fs }) => (
                    <div key={l}>
                      <div className="lf-lang">{l.toUpperCase()}</div>
                      <div className="lf-chips">
                        {fs.map((f) => (
                          <button
                            type="button"
                            key={l + f}
                            onClick={() => {
                              setFormats([f]);
                              setLangFilter(many ? [l] : []);
                              setSheet(null);
                              openBooking();
                            }}
                          >
                            {f}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                  {(formatOptions.length > 1 || many) && (
                    <div className="lf-chips">
                      <button
                        type="button"
                        onClick={() => {
                          setFormats([]);
                          setLangFilter([]);
                          setSheet(null);
                          openBooking();
                        }}
                      >
                        Select all
                      </button>
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        </div>
      )}

      {sheet === "sort" && (
        <div className="sheet-backdrop" onClick={() => setSheet(null)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-head">
              <h3>Sort by</h3>
            </div>
            {SORTS.map((o) => (
              <button key={o.key} className="sort-option" onClick={() => chooseSort(o.key)}>
                <span>
                  <b>{o.label}</b>
                  <small>{o.hint}</small>
                </span>
                <i className={"radio" + (sortBy === o.key ? " on" : "")} />
              </button>
            ))}
            {locationError && <p className="error">{locationError}</p>}
          </div>
        </div>
      )}

      {sheet === "filter" && (
        <div className="sheet-backdrop" onClick={() => setSheet(null)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-head">
              <h3>Filters</h3>
              <button
                className="sheet-clear"
                onClick={() => {
                  setPriceBands([]);
                  setFormats([]);
                  setLangFilter([]);
                  setFavOnly(false);
                }}
              >
                Clear all
              </button>
            </div>

            <h4 className="sheet-label">Price range</h4>
            <div className="chip-row">
              {PRICE_BANDS.map((b) => (
                <button
                  key={b.key}
                  className={"chip" + (priceBands.includes(b.key) ? " active" : "")}
                  onClick={() => toggleBand(b.key)}
                >
                  {b.label}
                </button>
              ))}
            </div>

            <h4 className="sheet-label">Cinemas</h4>
            <div className="chip-row">
              <button className={"chip" + (favOnly ? " active" : "")} onClick={() => setFavOnly((v) => !v)}>
                ♥ Favourites only ({favs.length})
              </button>
            </div>

            <h4 className="sheet-label">Date</h4>
            <div className="chip-row">
              {dates.map((d) => (
                <button
                  key={d}
                  className={"chip" + (d === selectedDate ? " active" : "")}
                  onClick={() => setSelectedDate(d)}
                >
                  {chipDate(d)}
                </button>
              ))}
            </div>

            <h4 className="sheet-label">Language</h4>
            <div className="chip-row">
              {showLanguages.map((l) => (
                <button
                  key={l}
                  className={"chip" + (langFilter.includes(l) ? " active" : "")}
                  onClick={() => setLangFilter((cur) => (cur.includes(l) ? cur.filter((x) => x !== l) : [...cur, l]))}
                >
                  {l}
                </button>
              ))}
            </div>

            <h4 className="sheet-label">Format</h4>
            <div className="chip-row">
              {(formatOptions.length ? formatOptions : ["2D", "3D"]).map((f) => (
                <button
                  key={f}
                  className={"chip" + (formats.includes(f) ? " active" : "")}
                  onClick={() => setFormats((cur) => (cur.includes(f) ? cur.filter((x) => x !== f) : [...cur, f]))}
                >
                  {f}
                </button>
              ))}
            </div>

            <button className="sheet-done" onClick={() => setSheet(null)}>
              Show {theatreGroups.length} {theatreGroups.length === 1 ? "cinema" : "cinemas"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}