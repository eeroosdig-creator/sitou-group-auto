import Image from 'next/image';
import Link from 'next/link';
import type { Apartment, Vehicle } from '@/lib/types';
import { imagesOf, LISTING_LABEL, money, propertyPrice, PROPERTY_LABEL, PROPERTY_STATUS, VEHICLE_STATUS } from '@/lib/format';

function Photo({ src, alt, off }: { src?: string; alt: string; off?: boolean }) {
  return (
    <div className={`relative aspect-[4/3] overflow-hidden rounded-2xl bg-ink/5 ${off ? 'opacity-70 grayscale' : ''}`}>
      {src ? <Image src={src} alt={alt} fill sizes="(min-width:1024px) 380px, (min-width:640px) 45vw, 92vw" className="object-cover" />
        : <div className="flex h-full items-center justify-center text-sm text-muted">Photo à venir</div>}
    </div>
  );
}

export function VehicleCard({ v, currency, href }: { v: Vehicle; currency: string; href: string }) {
  const ok = v.status === 'available' || v.status === 'on_order';
  const price = v.listing_type === 'sale' ? money(v.sale_price, currency) : v.listing_type === 'order' ? (v.sale_price ? `dès ${money(v.sale_price, currency)}` : 'Sur devis') : money(v.price, currency);
  const meta = [v.year, v.transmission, v.fuel, v.seats ? `${v.seats} places` : null, v.mileage != null ? `${v.mileage.toLocaleString('fr-FR')} km` : null].filter(Boolean).join(', ');
  return (
    <Link href={href} className="group block">
      <div className="relative">
        <Photo src={imagesOf(v)[0]} alt={v.name} off={!ok} />
        {v.badge && <span className="pill absolute left-3 top-3 bg-white">{v.badge}</span>}
        {!ok && <span className="pill absolute right-3 top-3 bg-ink text-white">{VEHICLE_STATUS[v.status] ?? v.status}</span>}
      </div>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold leading-snug group-hover:underline">{v.name}</h3>
          <p className="mt-0.5 text-sm text-muted">{meta || v.category}</p>
        </div>
        <p className="whitespace-nowrap text-right font-display text-lg font-bold">{price}{v.listing_type === 'rent' && <span className="block text-xs font-normal text-muted">par jour</span>}</p>
      </div>
    </Link>
  );
}

export function ApartmentCard({ a, currency }: { a: Apartment; currency: string }) {
  const ok = a.status === 'available';
  const meta = [PROPERTY_LABEL[a.property_type] ?? a.property_type, a.surface_m2 ? `${a.surface_m2} m²` : null, a.bedrooms > 0 ? `${a.bedrooms} ch.` : null, [a.district, a.city].filter(Boolean).join(', ') || null].filter(Boolean).join(', ');
  return (
    <Link href={`/immobilier/${a.id}`} className="group block">
      <div className="relative">
        <Photo src={imagesOf(a)[0]} alt={a.title} off={!ok} />
        <span className="pill absolute left-3 top-3 bg-white">{LISTING_LABEL[a.listing_type]}</span>
        {!ok && <span className="pill absolute right-3 top-3 bg-ink text-white">{PROPERTY_STATUS[a.status] ?? a.status}</span>}
      </div>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold leading-snug group-hover:underline">{a.title}</h3>
          <p className="mt-0.5 text-sm text-muted">{meta}{a.verified ? ', visité et vérifié' : ''}</p>
        </div>
        <p className="whitespace-nowrap text-right font-display text-base font-bold">{propertyPrice(a, currency)}</p>
      </div>
    </Link>
  );
}

export function Empty({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-white p-10 text-center">
      <p className="font-display text-xl font-semibold">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-sm text-muted">{text}</p>
    </div>
  );
}

export function Gallery({ images, alt }: { images: string[]; alt: string }) {
  if (!images.length) return <div className="flex aspect-[4/3] items-center justify-center rounded-2xl bg-ink/5 text-sm text-muted">Photos à venir</div>;
  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-ink/5">
        <Image src={images[0]} alt={alt} fill priority sizes="(min-width:1024px) 640px, 92vw" className="object-cover" />
      </div>
      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-3">
          {images.slice(1, 9).map((src, i) => (
            <div key={src} className="relative aspect-[4/3] overflow-hidden rounded-xl bg-ink/5">
              <Image src={src} alt={`${alt}, photo ${i + 2}`} fill sizes="160px" className="object-cover" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
