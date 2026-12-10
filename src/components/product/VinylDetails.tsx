import Link from "next/link";
import { passportRows, spotifyEmbedUrl, tracklistLines, type VinylInfo } from "@/lib/vinyl";

// The vinyl card (10.12.2026). Each block hides itself when its fields are empty.

// Same anchor as MOODS_ID in components/zhereb/ZherebCta (a client module, so not imported here).
const ZHEREB_MOODS = "/zhereb#nastroi";

/** «Настрій: Дощова неділя» under the title; a link to the «Жереб» moods while «Жереб» is on sale. */
export function VinylMood({ vinyl, zherebOn }: { vinyl?: VinylInfo | null; zherebOn: boolean }) {
  if (!vinyl?.mood) return null;
  const chip = "inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-1.5 text-[13px]";
  const text = (
    <>
      <span className="text-muted">Настрій:</span> {vinyl.mood}
    </>
  );
  return (
    <p className="mt-4">
      {zherebOn ? (
        <Link href={ZHEREB_MOODS} className={`${chip} hover:border-graphite`}>
          {text} <span aria-hidden>→</span>
        </Link>
      ) : (
        <span className={chip}>{text}</span>
      )}
    </p>
  );
}

/** «Паспорт видання» and «Кому підійде», in the column with the price. */
export function VinylPassport({ vinyl }: { vinyl?: VinylInfo | null }) {
  const rows = passportRows(vinyl);
  if (rows.length === 0 && !vinyl?.for_whom) return null;
  return (
    <div className="mt-8 space-y-6">
      {rows.length > 0 && (
        <section aria-labelledby="passport-title">
          <h2 id="passport-title" className="text-[13px] font-medium uppercase tracking-[0.2em] text-muted">
            Паспорт видання
          </h2>
          <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2 text-[14px]">
            {rows.map((r) => (
              <div key={r.name} className="contents">
                <dt className="text-muted">{r.name}</dt>
                <dd>{r.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      {vinyl?.for_whom && (
        <section aria-labelledby="for-whom-title" className="rounded-[6px] bg-white p-5">
          <h2 id="for-whom-title" className="text-[15px] font-medium">Кому підійде</h2>
          <p className="mt-2 whitespace-pre-line text-[14px] leading-relaxed text-graphite">{vinyl.for_whom}</p>
        </section>
      )}
    </div>
  );
}

/** «Послухати»: the official Spotify player and the tracklist, under the description. */
export function VinylListen({ vinyl, name }: { vinyl?: VinylInfo | null; name: string }) {
  const embed = spotifyEmbedUrl(vinyl?.spotify_url);
  const tracks = tracklistLines(vinyl?.tracklist);
  if (!embed && tracks.length === 0) return null;
  return (
    <section aria-labelledby="listen-title" className="mt-12">
      <h2 id="listen-title" className="text-[26px] md:text-[30px]">
        {embed ? "Послухати" : "Треклист"}
      </h2>
      {embed && (
        <iframe
          src={embed}
          title={`${name} — Spotify`}
          width="100%"
          height="352"
          loading="lazy"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          className="mt-5 block rounded-[12px] border-0"
        />
      )}
      {tracks.length > 0 && (
        <>
          {embed && <h3 className="mt-8 text-[15px] font-medium">Треклист</h3>}
          <ol className="mt-3 divide-y divide-line border-y border-line text-[14px]">
            {tracks.map((t, i) => (
              <li key={`${t}-${i}`} className="py-2.5">
                {t}
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  );
}
