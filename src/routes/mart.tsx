import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Store, ShoppingBag, Play, ArrowRight } from "lucide-react";
import { AppShell, PageHeading } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { pageMeta } from "@/lib/page-meta";
import { supabase } from "@/integrations/supabase/client";
import { bracketOf, martBrackets, money } from "@/lib/hatid-rules";
export const Route = createFileRoute("/mart")({
  head: () =>
    pageMeta(
      "Hatid Mart — Shop local",
      "Discover food, groceries, gadgets and everyday essentials from local Philippine sellers.",
    ),
  component: Mart,
});
function Mart() {
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [reward, setReward] = useState(false);
  const products = useQuery({
    queryKey: ["mart-products"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("list_mart_products");
      if (error) throw error;
      return data;
    },
  });
  const term = search.trim().toLowerCase();
  const matches = (products.data ?? []).filter(
    (item) =>
      !term ||
      item.title.toLowerCase().includes(term) ||
      item.description.toLowerCase().includes(term) ||
      item.seller_name.toLowerCase().includes(term),
  );
  const brackets = martBrackets.filter((item) => category === "All" || category === item);
  return (
    <AppShell>
      <PageHeading title="Hatid Mart" subtitle="Local finds. Everyday essentials. Delivered." />
      <div className="mart-promo">
        <div>
          <span className="eyebrow">
            <Store size={13} />
            SUPPORT LOCAL, SHOP LOCAL
          </span>
          <h2>Your neighborhood, in your pocket.</h2>
          <p>Good finds from sellers you can trust.</p>
        </div>
        <ShoppingBag size={45} className="text-gold shrink-0" />
      </div>
      <div className="flex gap-3">
        <label className="route-field">
          <Search size={18} />
          <input
            aria-label="Search products"
            placeholder="Search food, groceries, and more"
            value={search}
            maxLength={100}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <Button variant="outline" asChild>
          <Link to="/seller">
            <Store /> <span className="hidden sm:inline">My store</span>
          </Link>
        </Button>
      </div>
      <div className="category-bar">
        {["All", ...martBrackets].map((item) => (
          <Button
            key={item}
            variant={category === item ? "default" : "outline"}
            onClick={() => setCategory(item)}
          >
            {item}
          </Button>
        ))}
      </div>
      {products.isError && (
        <p role="alert" className="notice">
          Products could not be loaded. Reload the page to try again.
        </p>
      )}
      {brackets.map((bracket) => {
        const items = matches.filter((item) => bracketOf(item.category) === bracket);
        return (
          <section key={bracket} aria-label={bracket} className="mb-8">
            <h2 className="mb-3 text-base font-extrabold">
              [{bracket}]{" "}
              <span className="text-xs font-semibold text-muted-foreground">{items.length}</span>
            </h2>
            {items.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                {products.isPending
                  ? "Loading products…"
                  : term
                    ? `No matches for “${search.trim()}” here.`
                    : "No products here yet."}
              </p>
            ) : (
              <div className="product-grid">
                {items.map((item) => (
                  <article key={item.id} className="product-card">
                    <div className="product-image relative overflow-hidden">
                      {item.has_image ? (
                        <img
                          src={`/api/product-image/${item.id}`}
                          alt={item.title}
                          loading="lazy"
                          className="absolute inset-0 size-full object-cover"
                        />
                      ) : (
                        <ShoppingBag size={40} className="text-muted-foreground" />
                      )}
                    </div>
                    <div className="product-body">
                      <h3>{item.title}</h3>
                      <p>{item.seller_name}</p>
                      {item.description && (
                        <p className="line-clamp-4 text-foreground!">{item.description}</p>
                      )}
                      <strong className="text-primary">{money(Number(item.price))}</strong>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        );
      })}
      {products.data?.length === 0 && (
        <div className="page-empty">
          <ShoppingBag size={45} />
          <h2>Fresh finds are on the way</h2>
          <p>
            No products are listed yet. Local sellers can register their store and add their first
            products.
          </p>
          <Button asChild>
            <Link to="/recruitment">
              Become a seller <ArrowRight />
            </Link>
          </Button>
        </div>
      )}
      <div className="mart-promo">
        <div>
          <span className="eyebrow">A LITTLE EXTRA FOR YOUR PITAKA</span>
          <h2>Watch & earn ₱0.25</h2>
          <p>Rewards are added after a verified sponsored video.</p>
        </div>
        <Button variant="gold" onClick={() => setReward(true)}>
          <Play />
          Watch
        </Button>
      </div>
      <Dialog open={reward} onOpenChange={setReward}>
        <DialogContent className="modal-content">
          <DialogTitle>Watch-to-Earn</DialogTitle>
          <DialogDescription>Earn ₱0.25 per verified sponsored video.</DialogDescription>
          <div className="notice">
            No sponsored videos are available right now. Your wallet will only be credited after a
            completed, verified ad.
          </div>
          <Button asChild>
            <Link to="/auth">Sign in for reward updates</Link>
          </Button>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
