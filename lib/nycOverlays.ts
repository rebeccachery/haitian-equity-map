import type { Feature, FeatureCollection } from "geojson";
import { rowsToPointFeatureCollection } from "@/lib/geo";

const BASE_URL = "https://data.cityofnewyork.us/resource";

const LIBRARIES_DATASET_ID = "feuq-due4";

type SocrataLibraryRow = {
  the_geom?: {
    type: "Point";
    coordinates: [number, number];
  };
  name?: string;
  streetname?: string;
  housenum?: string;
  city?: string;
  zip?: string;
  system?: string;
  borocode?: string;
  url?: string;
};

export async function fetchNycLibraries(): Promise<FeatureCollection> {
  const url = `${BASE_URL}/${LIBRARIES_DATASET_ID}.json?$limit=500`;

  const token = process.env.NEXT_PUBLIC_NYC_SODA_APP_TOKEN;
  const headers: Record<string, string> = {};
  if (token) headers["X-App-Token"] = token;

  const res = await fetch(url, { headers, next: { revalidate: 3600 } });
  if (!res.ok) {
    throw new Error(`NYC Open Data returned status ${res.status}`);
  }

  const rows = (await res.json()) as SocrataLibraryRow[];
  const features: Feature[] = [];

  for (const row of rows) {
    if (row.the_geom?.coordinates) {
      features.push({
        type: "Feature",
        geometry: {
          type: "Point",
          coordinates: row.the_geom.coordinates,
        },
        properties: {
          name: row.name || "Unknown Library Branch",
          streetAddress: `${row.housenum || ""} ${row.streetname || ""}`.trim(),
          city: row.city || "",
          zip: row.zip || "",
          system: row.system || "Public Library",
          boroCode: row.borocode || "",
          url: row.url || "",
        },
      });
    }
  }

  return { type: "FeatureCollection", features };
}

const SCHOOLS_DATASET_ID = "vw9i-7mzq";

/** NYC DOE's single-letter borough code, as published on the schools dataset's `boro` field. */
const NYC_BORO_CODE_NAME: Record<string, string> = {
  M: "Manhattan",
  K: "Brooklyn",
  Q: "Queens",
  X: "Bronx",
  R: "Staten Island",
};

const SCHOOL_QUALITY_DATASET_ID = "dnpx-dfnc";

/**
 * metric_variable_name -> the school attrs key it becomes. Named "..._current" (not suffixed with
 * the school_year, which moves every year) to keep a stable key for find_places' metrics/sortBy;
 * the actual year is on SchoolQuality.year and surfaced in an assumption, not in the key name.
 */
const SCHOOL_QUALITY_METRICS = {
  grad_pct_4_all: "graduation_rate_current",
  attendance_hs_all: "attendance_rate_current",
} as const;

export const SCHOOL_QUALITY_ATTR_KEYS = Object.values(SCHOOL_QUALITY_METRICS);

export type SchoolQuality = { dbn: string; attrs: Record<string, number>; year: number };

/**
 * Current per-school performance (NYC DOE School Quality Reports), to supplement the location
 * dataset's own 2018-19 figures. High-school-only metrics (NYC DOE doesn't score elementary/middle
 * schools on graduation rate), keyed by DBN so a school carries both vintages rather than losing
 * the older one.
 */
export async function fetchNycSchoolQuality(): Promise<SchoolQuality[]> {
  const token = process.env.NEXT_PUBLIC_NYC_SODA_APP_TOKEN;
  const headers: Record<string, string> = {};
  if (token) headers["X-App-Token"] = token;
  const get = async (query: string) => {
    const res = await fetch(`${BASE_URL}/${SCHOOL_QUALITY_DATASET_ID}.json?${query}`, {
      headers,
      next: { revalidate: 86400 },
    });
    if (!res.ok) throw new Error(`NYC Open Data returned status ${res.status}`);
    return res.json();
  };

  const [latest] = (await get("$select=max(school_year) as y")) as { y: string }[];
  const year = Number(latest?.y);
  if (!Number.isFinite(year)) throw new Error("Could not determine the latest School Quality Reports year.");

  const metricNames = Object.keys(SCHOOL_QUALITY_METRICS);
  const rows = (await get(
    `$select=dbn,metric_variable_name,metric_value&$where=school_year=${year} AND metric_variable_name in(${metricNames
      .map((m) => `'${m}'`)
      .join(",")})&$limit=50000`
  )) as { dbn: string; metric_variable_name: keyof typeof SCHOOL_QUALITY_METRICS; metric_value: string }[];

  const byDbn = new Map<string, SchoolQuality>();
  for (const row of rows) {
    const value = Number(row.metric_value);
    if (!Number.isFinite(value)) continue;
    const key = SCHOOL_QUALITY_METRICS[row.metric_variable_name];
    const entry = byDbn.get(row.dbn) ?? { dbn: row.dbn, attrs: {}, year };
    entry.attrs[key] = value;
    byDbn.set(row.dbn, entry);
  }
  return [...byDbn.values()];
}

export async function fetchNycSchools() {
  const fields = [
    "dbn",
    "school_name",
    "latitude",
    "longitude",
    "graduation_rate",
    "attendance_rate",
    "pct_stu_safe",
    "college_career_rate",
    "ell_programs",
    "overview_paragraph",
    "neighborhood",
    "primary_address_line_1",
    "city",
    "zip",
    "boro",
  ].join(",");

  const url = `${BASE_URL}/${SCHOOLS_DATASET_ID}.json?$limit=1000&$select=${fields}&$where=latitude IS NOT NULL AND longitude IS NOT NULL`;

  const token = process.env.NEXT_PUBLIC_NYC_SODA_APP_TOKEN;
  const headers: Record<string, string> = {};
  if (token) headers["X-App-Token"] = token;

  const res = await fetch(url, { headers, next: { revalidate: 3600 } });
  if (!res.ok) {
    throw new Error(`NYC Open Data returned status ${res.status}`);
  }

  const rows = (await res.json()) as Record<string, unknown>[];
  for (const row of rows) {
    // build.ts falls back to this field (as a borough name) when a school's point lands outside
    // every mapped ZIP polygon, e.g. the Harbor School on Governors Island - raw data has "M", not
    // "Manhattan". Translate it here so that fallback never leaks the one-letter DOE code.
    const code = typeof row.boro === "string" ? row.boro.toUpperCase() : undefined;
    if (code && NYC_BORO_CODE_NAME[code]) row.boro = NYC_BORO_CODE_NAME[code];
  }
  return rowsToPointFeatureCollection(rows, {
    latitudeKey: "latitude",
    longitudeKey: "longitude",
  });
}

const NTA_DATASET_ID = "9nt8-h7nd";

/** 2020 Neighborhood Tabulation Areas, e.g. "Flatbush" or "East Flatbush-Erasmus". */
export async function fetchNycNeighborhoods(): Promise<FeatureCollection> {
  const url = `${BASE_URL}/${NTA_DATASET_ID}.geojson?$limit=300`;

  const token = process.env.NEXT_PUBLIC_NYC_SODA_APP_TOKEN;
  const headers: Record<string, string> = {};
  if (token) headers["X-App-Token"] = token;

  const res = await fetch(url, { headers, next: { revalidate: 86400 } });
  if (!res.ok) {
    throw new Error(`NYC Open Data returned status ${res.status}`);
  }
  return res.json();
}

const PROGRAMS_DATASET_ID = "ebkm-iyma";

/**
 * DYCD program areas that are after-school, tutoring, or literacy support for this map's purpose.
 * Excludes e.g. summer jobs (SYEP), discretionary council funding, and workforce/homeless services,
 * which DYCD also funds but aren't educational support.
 */
const PROGRAM_AREAS = ["Compass", "Beacon", "Cornerstone", "Literacy and Immigrant Services"];

export async function fetchNycPrograms(): Promise<FeatureCollection> {
  const fields = [
    "program_site_name",
    "program_area",
    "provider",
    "age_range",
    "borough",
    "street_address",
    "city",
    "zipcode",
    "latitude",
    "longitude",
  ].join(",");
  const where = [
    "latitude IS NOT NULL",
    `program_area in(${PROGRAM_AREAS.map((a) => `'${a}'`).join(",")})`,
  ].join(" AND ");
  const url = `${BASE_URL}/${PROGRAMS_DATASET_ID}.json?$limit=20000&$select=${fields}&$where=${where}`;

  const token = process.env.NEXT_PUBLIC_NYC_SODA_APP_TOKEN;
  const headers: Record<string, string> = {};
  if (token) headers["X-App-Token"] = token;

  const res = await fetch(url, { headers, next: { revalidate: 3600 } });
  if (!res.ok) {
    throw new Error(`NYC Open Data returned status ${res.status}`);
  }

  // The source has one row per (site, program area) contract line, ~4-5x the number of physical
  // sites; fold rows at the same site into one record, joining their program areas.
  const rows = (await res.json()) as Record<string, unknown>[];
  const bySite = new Map<string, Record<string, unknown> & { programAreas: Set<string> }>();
  for (const row of rows) {
    const lat = Number(row.latitude);
    const lon = Number(row.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    const key = `${String(row.program_site_name).toLowerCase()}|${lat.toFixed(4)}|${lon.toFixed(4)}`;
    const existing = bySite.get(key);
    if (existing) {
      existing.programAreas.add(String(row.program_area));
    } else {
      bySite.set(key, { ...row, programAreas: new Set([String(row.program_area)]) });
    }
  }
  const sites = [...bySite.values()].map((row) => ({
    ...row,
    program_area: [...row.programAreas].sort().join(", "),
  }));

  return rowsToPointFeatureCollection(sites, {
    latitudeKey: "latitude",
    longitudeKey: "longitude",
  });
}

const BILINGUAL_PROGRAM_LIST_URL =
  "https://infohub.nyced.org/docs/default-source/default-document-library/bilingual-program-list.csv?download=true";

/** Minimal RFC-4180 CSV line splitter: handles quoted fields with embedded commas and "" escapes. */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') {
        inQuotes = false;
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (field !== "" || row.length > 0) {
        row.push(field);
        rows.push(row);
      }
      row = [];
      field = "";
      if (c === "\r" && text[i + 1] === "\n") i++;
    } else {
      field += c;
    }
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

export type BilingualPrograms = { dbn: string; attrs: { bilingual_languages: string; bilingual_program_types: string } };

/**
 * Current (2025-26) DOE bilingual/dual-language program offerings, by DBN. One row per
 * (school, program type, language); folded here into one record per school listing every
 * language and program type it offers, since find_places' attrs are per-place, not per-program.
 */
export async function fetchNycBilingualPrograms(): Promise<BilingualPrograms[]> {
  const res = await fetch(BILINGUAL_PROGRAM_LIST_URL, { next: { revalidate: 86400 } });
  if (!res.ok) throw new Error(`InfoHub returned status ${res.status}`);
  const rows = parseCsv(await res.text());
  const header = rows[0]?.map((h) => h.trim());
  const col = (name: string) => header?.indexOf(name) ?? -1;
  const dbnCol = col("School");
  const languageCol = col("Language");
  const programCol = col("Program");
  if (dbnCol < 0 || languageCol < 0 || programCol < 0) {
    throw new Error("InfoHub bilingual program list columns changed; expected School, Language, Program.");
  }

  const byDbn = new Map<string, { languages: Set<string>; programs: Set<string> }>();
  for (const r of rows.slice(1)) {
    const dbn = r[dbnCol]?.trim();
    if (!dbn) continue;
    const entry = byDbn.get(dbn) ?? { languages: new Set(), programs: new Set() };
    if (r[languageCol]?.trim()) entry.languages.add(r[languageCol].trim());
    if (r[programCol]?.trim()) entry.programs.add(r[programCol].trim());
    byDbn.set(dbn, entry);
  }

  return [...byDbn.entries()].map(([dbn, { languages, programs }]) => ({
    dbn,
    attrs: {
      bilingual_languages: [...languages].sort().join(", "),
      bilingual_program_types: [...programs].sort().join(", "),
    },
  }));
}
