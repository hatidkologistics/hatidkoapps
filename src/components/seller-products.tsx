import { useEffect, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ImagePlus, Loader2, Package, Sparkles, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { suggestProductListing } from "@/lib/mart.functions";
import { bracketOf, listingDescriptionLimit, martBrackets, money } from "@/lib/hatid-rules";

const photoTypes: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

// Listing form for verified sellers. The database decides who may save; AI only drafts text the seller can edit.
export function SellerProducts({ userId }: { userId: string }) {
  const queryClient = useQueryClient();
  const suggest = useServerFn(suggestProductListing);
  const [name, setName] = useState("");
  const [details, setDetails] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("1");
  const [photo, setPhoto] = useState<{ path: string; preview: string } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [hint, setHint] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");

  useEffect(() => {
    const preview = photo?.preview;
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [photo]);

  const products = useQuery({
    queryKey: ["seller-products", userId],
    queryFn: async () => {
      const { data, error: failure } = await supabase
        .from("mart_products")
        .select("id,title,description,category,price,stock,image_url")
        .eq("seller_id", userId)
        .order("created_at", { ascending: false });
      if (failure) throw failure;
      return data;
    },
  });

  async function pickPhoto(file: File | undefined) {
    setError("");
    if (!file) return;
    const extension = photoTypes[file.type];
    if (!extension) return setError("Use a JPG, PNG or WebP photo.");
    if (file.size > 5 * 1024 * 1024) return setError("The photo must be 5 MB or smaller.");
    setUploading(true);
    const path = `${userId}/${crypto.randomUUID()}.${extension}`;
    try {
      const upload = await supabase.storage
        .from("mart-products")
        .upload(path, file, { contentType: file.type });
      if (upload.error) return setError("The photo could not be uploaded. Try again.");
      if (photo) void supabase.storage.from("mart-products").remove([photo.path]);
      setPhoto({ path, preview: URL.createObjectURL(file) });
    } catch {
      setError("The photo could not be uploaded. Try again.");
    } finally {
      setUploading(false);
    }
  }

  const ai = useMutation({
    mutationFn: () =>
      suggest({ data: { name: name.trim(), details: details.trim(), imagePath: photo?.path ?? null } }),
    onMutate: () => {
      setError("");
      setHint("");
    },
    onSuccess: (result) => {
      if (!result.ok) return setError(result.error);
      setDescription(result.description);
      setCategory(result.category);
      setHint(`AI suggests ${result.category}${result.reason ? ` — ${result.reason}` : ""}`);
    },
    onError: () => setError("AI help is unavailable right now. You can still write the description yourself."),
  });

  const save = useMutation({
    mutationFn: async () => {
      const { error: failure } = await supabase.from("mart_products").insert({
        seller_id: userId,
        title: name.trim(),
        description: description.trim(),
        category,
        price: Math.round(Number(price) * 100) / 100,
        stock: Number(stock),
        image_url: photo?.path ?? "",
      });
      if (failure) throw failure;
    },
    onSuccess: async () => {
      setSaved(`“${name.trim()}” is now listed in Hatid Mart.`);
      setName("");
      setDetails("");
      setDescription("");
      setCategory("");
      setPrice("");
      setStock("1");
      setPhoto(null);
      setHint("");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["seller-products", userId] }),
        queryClient.invalidateQueries({ queryKey: ["mart-products"] }),
      ]);
    },
    onError: () => setError("The product could not be saved. Check the details and try again."),
  });

  const remove = useMutation({
    mutationFn: async (product: { id: string; image_url: string }) => {
      const { error: failure } = await supabase.from("mart_products").delete().eq("id", product.id);
      if (failure) throw failure;
      if (product.image_url)
        await supabase.storage.from("mart-products").remove([product.image_url]);
    },
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["seller-products", userId] }),
        queryClient.invalidateQueries({ queryKey: ["mart-products"] }),
      ]),
    onError: () => setError("The product could not be removed."),
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSaved("");
    if (!category) return setError("Choose a category, or let AI suggest one.");
    if (!(Number(price) > 0)) return setError("Enter a price above ₱0.");
    if (!Number.isInteger(Number(stock)) || Number(stock) < 0)
      return setError("Stock must be a whole number.");
    save.mutate();
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <form className="form-stack" onSubmit={submit}>
        <fieldset className="form-stack min-w-0" disabled={save.isPending || ai.isPending || uploading}>
        <h2 className="text-lg font-extrabold">Add a product</h2>
        <label>
          <span className="form-label">Product name</span>
          <input
            className="form-control"
            required
            minLength={2}
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label>
          <span className="form-label">Details for the AI (optional)</span>
          <textarea
            className="form-control"
            rows={3}
            maxLength={1000}
            placeholder="Hal. sangkap, laki, kulay, kondisyon, ilang piraso"
            value={details}
            onChange={(e) => setDetails(e.target.value)}
          />
        </label>
        <div>
          <span className="form-label">Product photo (optional)</span>
          <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
            <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-md bg-muted">
              {photo ? (
                <img src={photo.preview} alt="Product preview" className="size-full object-cover" />
              ) : (
                <ImagePlus size={24} className="text-muted-foreground" />
              )}
            </div>
            <input
              aria-label="Product photo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="min-w-0 text-xs"
              disabled={uploading}
              onChange={(e) => void pickPhoto(e.target.files?.[0])}
            />
          </div>
          {uploading && <p className="mt-1 text-xs text-muted-foreground">Uploading photo…</p>}
        </div>
        <Button
          type="button"
          variant="gold"
          disabled={name.trim().length < 2 || ai.isPending || uploading}
          onClick={() => ai.mutate()}
        >
          {ai.isPending ? <Loader2 className="animate-spin" /> : <Sparkles />}
          {ai.isPending ? "Writing…" : "Write description with AI"}
        </Button>
        <label>
          <span className="form-label">Description</span>
          <textarea
            aria-label="Description"
            className="form-control"
            rows={5}
            maxLength={listingDescriptionLimit}
            placeholder="Write your own, or let AI draft it. You can edit before saving."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>
        <label>
          <span className="form-label">Category</span>
          <select
            aria-label="Category"
            className="form-control"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">Choose a category</option>
            {martBrackets.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        {hint && (
          <p role="status" className="notice">
            {hint}
          </p>
        )}
        <div className="grid grid-cols-2 gap-3">
          <label>
            <span className="form-label">Price (₱)</span>
            <input
              className="form-control"
              type="number"
              inputMode="decimal"
              step=".01"
              min=".01"
              max="1000000"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </label>
          <label>
            <span className="form-label">Stock</span>
            <input
              className="form-control"
              type="number"
              inputMode="numeric"
              step="1"
              min="0"
              max="100000"
              required
              value={stock}
              onChange={(e) => setStock(e.target.value)}
            />
          </label>
        </div>
        {error && (
          <p role="alert" className="text-sm font-semibold text-destructive">
            {error}
          </p>
        )}
        {saved && (
          <p role="status" className="text-sm font-semibold text-success">
            {saved}
          </p>
        )}
        <Button type="submit" disabled={save.isPending || uploading}>
          {save.isPending ? "Saving…" : "List product"}
        </Button>
        </fieldset>
      </form>
      <section aria-label="Your products" className="min-w-0">
        <h2 className="mb-3 text-lg font-extrabold">Your products</h2>
        {products.isPending && <p className="text-sm text-muted-foreground">Loading…</p>}
        {products.isError && (
          <p role="alert" className="text-sm text-destructive">
            Your products could not be loaded.
          </p>
        )}
        {products.data?.length === 0 && (
          <p className="text-sm text-muted-foreground">
            No products yet. Add your first one with the form.
          </p>
        )}
        <ul className="grid gap-3">
          {products.data?.map((product) => (
            <li
              key={product.id}
              className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 rounded-md border border-border bg-card p-3"
            >
              <div className="grid size-14 shrink-0 place-items-center overflow-hidden rounded bg-muted">
                {product.image_url && product.stock > 0 ? (
                  <img
                    src={`/api/product-image/${product.id}`}
                    alt=""
                    loading="lazy"
                    className="size-full object-cover"
                  />
                ) : (
                  <Package size={20} className="text-muted-foreground" />
                )}
              </div>
              <div className="min-w-0">
                <h3 className="truncate text-sm font-bold">{product.title}</h3>
                <p className="text-xs text-muted-foreground">
                  {bracketOf(product.category)} · {money(Number(product.price))} · {product.stock} in
                  stock
                </p>
                {product.description && (
                  <p className="mt-1 line-clamp-2 text-xs">{product.description}</p>
                )}
              </div>
              <Button
                variant="outline"
                size="icon"
                aria-label={`Remove ${product.title}`}
                disabled={remove.isPending}
                onClick={() => {
                  if (window.confirm(`Remove “${product.title}” from your store?`))
                    remove.mutate({ id: product.id, image_url: product.image_url });
                }}
              >
                <Trash2 />
              </Button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
