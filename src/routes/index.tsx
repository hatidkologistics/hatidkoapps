import { createFileRoute, Link, ClientOnly } from '@tanstack/react-router';
import { lazy, Suspense, useState } from 'react';
import {
  Package,
  UtensilsCrossed,
  ShoppingBasket,
  Route as RouteIcon,
  ArrowRight,
  MapPin,
  Navigation,
  ChevronRight,
  ShieldCheck,
  BadgeCheck,
  Headphones,
  Bike,
  Clock3,
  Zap,
  Car,
  Sparkles,
} from 'lucide-react';
import { AppShell, PageHeading } from '@/components/app-shell';
import { Button } from '@/components/ui/button';
import { BookingDialog } from '@/components/booking-dialog';
import { WalletPanel } from '@/components/wallet-panel';
import { useAccount } from '@/components/account-provider';
import { pageMeta } from '@/lib/page-meta';
import riderImage from '@/assets/hatid-rider.webp';

const RouteMap = lazy(() => import('@/components/route-map'));

export const Route = createFileRoute('/')({
  head: () =>
    pageMeta(
      'E-byahe Tap — Your Everyday Biyahe Companion',
      'Book parcel, food, errand, passenger ride, and multi-stop deliveries with E-byahe Tap.'
    ),
  component: Index,
});

function Index() {
  const { settings } = useAccount();
  const [service, setService] = useState<string | null>(null);
  const [pickup, setPickup] = useState('');
  const [dropoff, setDropoff] = useState('');

  const services = [
    { name: 'Parcel Delivery', subtitle: 'Send with care', icon: Package, tone: '' },
    { name: 'Food Delivery', subtitle: 'Cravings, delivered', icon: UtensilsCrossed, tone: 'gold' },
    { name: 'Pabili & Errands', subtitle: 'Leave it to us', icon: ShoppingBasket, tone: 'green' },
    { name: 'Multi-stop', subtitle: 'One pickup, many drops', icon: RouteIcon, tone: '' },
    ...(settings?.passenger_ride_enabled
      ? [{ name: 'Passenger Ride', subtitle: 'Point-to-point ride', icon: Car, tone: 'gold' }]
      : []),
  ];

  return (
    <AppShell>
      <PageHeading
        title="Magandang araw! 👋"
        subtitle="E-byahe Tap — Your Everyday Biyahe Companion"
        location
      />
      <div className="home-grid">
        <div>
          <section className="express-banner">
            <div className="banner-copy">
              <span className="eyebrow">
                <Zap size={12} />
                E-BYAHE TAP • YOUR EVERYDAY BIYAHE COMPANION
              </span>
              <h2>
                Hatid with care.
                <br />
                Delivered anywhere.
              </h2>
              <p>
                From parcels to everyday essentials,
                <br className="banner-desktop" /> may kasama ka sa bawat hatid.
              </p>
              <Button variant="gold" size="sm" onClick={() => setService('Parcel Delivery')}>
                Book a delivery <ArrowRight size={14} />
              </Button>
            </div>
            <div className="banner-art">
              <img
                src={riderImage}
                alt="E-byahe Tap delivery rider on a scooter with a gold parcel box"
                width={960}
                height={960}
                fetchPriority="high"
                decoding="async"
              />
            </div>
          </section>

          <div className="section-heading">
            <h2>What do you need today?</h2>
            <span>We’ve got you covered</span>
          </div>

          <div className="services-grid">
            {services.map((item) => (
              <Button
                variant="ghost"
                key={item.name}
                className="service-card"
                onClick={() => setService(item.name)}
              >
                <span className={`service-icon ${item.tone}`}>
                  <item.icon />
                </span>
                <strong>{item.name}</strong>
                <small>{item.subtitle}</small>
              </Button>
            ))}
          </div>

          <section className="route-builder">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[17px] font-extrabold">Let’s get it delivered</h2>
              <span className="flex items-center gap-1 text-[10px] text-success">
                <Clock3 size={12} />
                On-demand delivery
              </span>
            </div>

            <div className="field-route">
              <span className="route-dot" />
              <label className="route-field">
                <input
                  aria-label="Pickup location"
                  placeholder="Where are we picking up?"
                  value={pickup}
                  maxLength={300}
                  onChange={(e) => setPickup(e.target.value)}
                />
                <Navigation size={15} />
              </label>
            </div>

            <div className="field-route">
              <span className="route-dot destination" />
              <label className="route-field">
                <input
                  aria-label="Drop-off location"
                  placeholder="Where are we dropping off?"
                  value={dropoff}
                  maxLength={300}
                  onChange={(e) => setDropoff(e.target.value)}
                />
                <MapPin size={15} />
              </label>
            </div>

            <ClientOnly
              fallback={<div className="mt-3 h-52 w-full rounded-xl border border-border bg-muted/40" />}
            >
              <Suspense
                fallback={<div className="mt-3 h-52 w-full rounded-xl border border-border bg-muted/40" />}
              >
                <RouteMap />
              </Suspense>
            </ClientOnly>

            <div className="flex items-center justify-between mt-4 gap-2">
              <Button
                variant="ghost"
                size="sm"
                className="text-primary px-0 text-xs"
                onClick={() => setService('One Stop, Multiple Delivery')}
              >
                <RouteIcon size={14} />
                Add multiple drop-offs
              </Button>
              <Button onClick={() => setService('Parcel Delivery')} size="sm">
                Get a quote <ArrowRight />
              </Button>
            </div>
          </section>

          <div className="trust-strip">
            <span>
              <ShieldCheck size={15} />
              Privacy-first & secure
            </span>
            <span>
              <BadgeCheck size={15} />
              Verified rider partners
            </span>
            <span>
              <Headphones size={15} />
              Support that cares
            </span>
          </div>
        </div>

        <aside className="home-side">
          <WalletPanel />

          <section className="info-panel">
            <div className="flex items-center gap-2">
              <Sparkles size={16} />
              <h3>E-byahe Tap Hub</h3>
            </div>
            <p className="mt-1 text-xs opacity-80">
              Open 4-Column Board, AI Games, Freelancer ID, Payslip & Bank Statement, and Super Admin Wallet.
            </p>
            <Button variant="gold" size="sm" className="mt-3 w-full" asChild>
              <Link to="/ebyahetap">
                Open E-byahe Tap Hub <ArrowRight size={14} />
              </Link>
            </Button>
          </section>

          <section className="info-panel">
            <div className="flex justify-between items-center">
              <h3>Your active deliveries</h3>
              <Button variant="ghost" size="icon" asChild aria-label="View deliveries">
                <Link to="/deliveries">
                  <ChevronRight />
                </Link>
              </Button>
            </div>
            <div className="empty-trips">
              <Package size={36} />
              <p>Your next delivery starts here</p>
              <small>Track your hatid, every step of the way.</small>
              <Button variant="link" size="sm" asChild>
                <Link to="/auth">
                  Sign in to view deliveries <ArrowRight />
                </Link>
              </Button>
            </div>
          </section>

          <section className="recruit-panel">
            <span className="eyebrow">
              <Bike size={15} />
              GROW WITH E-BYAHE TAP
            </span>
            <h3>Your hustle. More possibilities.</h3>
            <p>
              Be a rider partner or open your store.
              <br />
              Let’s move forward, together.
            </p>
            <Button variant="outline" className="bg-card w-full" asChild>
              <Link to="/recruitment">
                Become a partner <ArrowRight />
              </Link>
            </Button>
          </section>
        </aside>
      </div>

      {service && (
        <BookingDialog
          key={service}
          open
          onOpenChange={(open) => {
            if (!open) setService(null);
          }}
          service={service}
          initialPickup={pickup}
          initialDropoff={dropoff}
        />
      )}
    </AppShell>
  );
  }
                                       
