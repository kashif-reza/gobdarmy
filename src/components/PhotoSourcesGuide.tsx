import React from 'react';
import { Camera, ExternalLink } from 'lucide-react';

const SOURCES: { name: string; url: string; use: string }[] = [
  {
    name: 'Wikimedia Commons',
    url: 'https://commons.wikimedia.org/',
    use: 'Best first stop. Use only files whose own file page says CC0, CC BY, CC BY-SA or Public Domain. Credit the author, licence and file-page link. A photo inside a Wikipedia article is not automatically free — open its file page and check first.',
  },
  {
    name: 'DVIDS / U.S. government',
    url: 'https://www.dvidshub.net/',
    use: 'U.S. federal military photos are generally public domain, including many Bangladesh exercise and UN photos. Check the VIRIN / credit line on each photo and credit the photographer and unit.',
  },
  {
    name: 'Bangladesh PID',
    url: 'https://www.pid.gov.bd/',
    use: 'Press Information Department photos marked public domain on Commons (file names with PID numbers). Credit: Press Information Department, Government of Bangladesh, public domain.',
  },
  {
    name: 'GODL-India / PIB / Indian forces',
    url: 'https://www.pib.gov.in/',
    use: 'Indian government material under the Government Open Data Licence – India, e.g. Republic Day contingent and joint-exercise photos. Credit the source and GODL-India.',
  },
  {
    name: 'Official museum / ISPR / service sites',
    url: 'https://bangladeshmilitarymuseum.org/',
    use: 'Only copy a photo if the page states a licence or reuse permission. Otherwise link to the page — do not copy the image.',
  },
  {
    name: 'Unsplash / Pexels / Pixabay',
    url: 'https://unsplash.com/',
    use: 'Generic illustrative images only (sky, sea, training ground). Never present one as a specific Bangladesh weapon, ship, aircraft or uniform.',
  },
];

/**
 * Where proper images can be used legally, with credit — and what never
 * to use. Shown in About; Explore links here instead of repeating it.
 */
export const PhotoSourcesGuide: React.FC = () => (
  <section className="rounded-2xl bg-[#090f0c] border border-stone-800 p-6 space-y-4">
    <div className="flex items-center gap-2">
      <Camera className="w-5 h-5 text-emerald-400" />
      <h2 className="text-xl font-bold text-stone-100 font-display">
        Where to find proper images you can use legally · ছবির বৈধ উৎস
      </h2>
    </div>
    <p className="text-sm text-stone-400 leading-relaxed">
      No image is “free” just because it is on the internet. Always check the licence on the
      individual file page — never assume a whole website is free. On this site, Equipment,
      Uniforms and Badges each have an <strong className="text-stone-200">All · With photo (ছবিসহ) ·
      Without photo (ছবি ছাড়া)</strong> filter: everything together in one list, or separated.
      Items without a verified free photo show an honest placeholder — never a wrong photo.
    </p>
    <p className="text-sm text-stone-300 leading-relaxed">
      ছবি ব্যবহারের আগে প্রতিটি ছবির লাইসেন্স যাচাই করুন। CC0, CC BY, CC BY-SA বা পাবলিক ডোমেইন হলে
      ছবির মালিকের নাম ও লাইসেন্সের কৃতিত্ব দিয়ে ব্যবহার করা যায়। যেখানে যাচাই করা ফ্রি ছবি নেই,
      সেখানে ভুল ছবি না দিয়ে প্লেসহোল্ডার দেখানো হয়।
    </p>
    <ul className="space-y-3">
      {SOURCES.map((s) => (
        <li key={s.name} className="rounded-xl bg-stone-900/60 border border-stone-800 p-4">
          <a
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-bold text-[#c5a059] hover:underline inline-flex items-center gap-1.5"
          >
            {s.name} <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <p className="text-xs text-stone-400 leading-relaxed mt-1">{s.use}</p>
        </li>
      ))}
    </ul>
    <div className="rounded-xl border border-emerald-800/60 bg-emerald-950/40 p-4 space-y-1.5">
      <p className="text-xs font-bold text-stone-100">Credit format used on this site</p>
      <p className="text-xs text-stone-300 font-mono leading-relaxed">
        Photo: [Author], [Licence], via Wikimedia Commons — [file page link]
      </p>
      <p className="text-xs text-stone-400 leading-relaxed">
        If a photo shows the same type of equipment in another country’s service, the credit says
        “representative example of the type, not a Bangladesh unit”, so nobody is misled.
      </p>
    </div>
    <p className="text-xs text-stone-400 leading-relaxed">
      <strong className="text-stone-200">Never use:</strong> Google Images results, news photos,
      Facebook posts, seller/shop photos, or any image whose file-page licence you have not checked.
    </p>
  </section>
);
