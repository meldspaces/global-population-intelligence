import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { viewerCountry } from "@/lib/gpi/page-count";
import { countryByCode } from "@/lib/gpi/model";
import type { ReportCard } from "@/lib/gpi/reports";
import { TopicIcon } from "@/components/gpi/topic-icon";
import { pageHref } from "@/lib/gpi/url-state";
import codes from "@/lib/gpi/iso2.json";

const HEADING: Record<string, string> = {
  en: "For your country",
  es: "Para tu país",
  fr: "Pour votre pays",
  pt: "Para o seu país",
  de: "Für Ihr Land",
  ar: "لبلدك",
  zh: "你所在的国家",
  hi: "आपके देश के लिए",
  ru: "Для вашей страны",
  uk: "Для вашої країни",
  ja: "あなたの国",
  ko: "당신의 나라",
  tr: "Ülkeniz için",
  vi: "Cho quốc gia của bạn",
  id: "Untuk negara Anda",
  sw: "Kwa nchi yako",
  fa: "برای کشور شما",
};

export function LocalNews({ reports }: { reports: ReportCard[] }) {
  const [iso3, setIso3] = useState<string | null>(null);
  const [via, setVia] = useState<"ip" | "gps" | null>(null);
  const [note, setNote] = useState("");
  const [language, setLanguage] = useState("en");
  const lang = language.toLowerCase().split("-")[0];

  useEffect(() => {
    setLanguage(navigator.language || "en");
    void viewerCountry()
      .then((code) => {
        if (code) {
          setIso3(code);
          setVia("ip");
        }
      })
      .catch(() => undefined);
  }, []);

  async function useLocation() {
    if (!navigator.geolocation) {
      setNote("This browser has no location.");
      return;
    }
    setNote("");
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { countryAt } = await import("@/lib/gpi/geo");
        const code = await countryAt(position.coords.longitude, position.coords.latitude);
        if (!code) {
          setNote("No country matched that point.");
          return;
        }
        setIso3(code);
        setVia("gps");
      },
      () => setNote("Location was not shared. The global pages stay as they are."),
      { enableHighAccuracy: false, maximumAge: 600_000, timeout: 8000 },
    );
  }

  const country = iso3 ? countryByCode(iso3) : undefined;
  const englishName = country?.name ?? iso3;
  const localName = regionName(iso3, language);
  const featured = iso3 ? reports.filter((report) => report.focusIso === iso3) : [];
  const languageName = new Intl.DisplayNames(["en"], { type: "language" }).of(lang) ?? language;

  return (
    <section className="series-index" aria-label="Local news">
      <h2>{HEADING[lang] ?? HEADING.en}</h2>
      <p className="fine">
        English is the language of the analysis. {lang === "en" ? "English is also your language." : `${languageName} is featured beside it.`}{" "}
        {iso3
          ? `${englishName}${localName && localName !== englishName ? ` · ${localName}` : ""}. ${via === "gps" ? "From your location, as a country only." : "From the country the network sent."} A precise location is not stored.`
          : "Share a location to feature that country, or the page uses the country the network sends. Coordinates are not stored."}
      </p>
      {!iso3 && (
        <button type="button" className="text-button" onClick={() => void useLocation()}>
          Use my location
        </button>
      )}
      {iso3 && (
        <button
          type="button"
          className="text-button"
          onClick={() => {
            setIso3(null);
            setVia(null);
          }}
        >
          Show every country
        </button>
      )}
      {note && <p className="fine">{note}</p>}
      {iso3 && featured.length === 0 && (
        <p className="fine">No recorded topic is focused on {englishName}. Nothing was invented to fill that.</p>
      )}
      {featured.length > 0 && (
        <ul>
          {featured.map((report) => (
            <li key={report.slug}>
              <Link
                to={pageHref({
                  date: report.pageDay ?? report.asOf,
                  topic: report.slug,
                  ...(iso3 ? { country: iso3 } : {}),
                })}
              >
                <TopicIcon name={report.iconKey} /> {report.tabLabel}
              </Link>
              <span>{report.asOf} · English</span>
              <span className="fine">{report.findingSummary ?? report.dek}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function regionName(iso3: string | null, language: string): string | null {
  if (!iso3) return null;
  const iso2 = Object.entries(codes).find(([, alpha3]) => alpha3 === iso3)?.[0];
  if (!iso2) return null;
  try {
    return new Intl.DisplayNames([language], { type: "region" }).of(iso2) ?? null;
  } catch {
    return null;
  }
}
