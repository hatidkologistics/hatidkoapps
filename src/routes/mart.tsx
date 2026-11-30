import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Search, Store, ShoppingBag, Play, ArrowRight } from "lucide-react";
import { AppShell, PageHeading } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { pageMeta } from "@/lib/page-meta";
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
        {["All", "Food", "Groceries", "Gadgets", "Essentials"].map((item) => (
          <Button
            key={item}
            variant={category === item ? "default" : "outline"}
            onClick={() => setCategory(item)}
          >
            {item}
          </Button>
        ))}
      </div>
      <div className="page-empty">
        <ShoppingBag size={45} />
        <h2>
          {search
            ? `No matches for “${search}”`
            : `Fresh ${category === "All" ? "finds" : category.toLowerCase()} are on the way`}
        </h2>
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
