# Products feature

Everything the store sells (epic E4): the product list, adding and editing products including **tingi** (sell a whole pack or a single piece), and categories.

| Route                  | File                  | Purpose                                                                 |
| ---------------------- | --------------------- | ----------------------------------------------------------------------- |
| `/products`            | `ProductsPage.tsx`    | List with search, category filter and "show inactive"; responsive table |
| `/products/new`        | `ProductFormPage.tsx` | Add a product                                                           |
| `/products/:id`        | `ProductFormPage.tsx` | Edit a product; untick Active to hide it (never deleted)                |
| `/products/categories` | `CategoriesPage.tsx`  | Add, rename, reorder (up and down) and hide categories                  |

| File               | Purpose                                                                     |
| ------------------ | --------------------------------------------------------------------------- |
| `productSchema.ts` | Row shapes (Zod), form values, field checks, conversion to a database write |
| `productsApi.ts`   | Reads and writes `products` and `categories`                                |

**Tingi:** a product has a **base unit** (stick, sachet, piece…) and a price per base unit. If it's also sold as a pack, it has a pack name, pack size and pack price. Stock (epic E5) is always counted in base units; conversions live in `@sms/shared` (`toBaseQuantity`, `describeStock`, `packSavingsMinor`).

**Database:** `supabase/migrations/*_products.sql`. Owner-only row-level security; products and categories can't be deleted; price changes are recorded in `product_price_history` by a trigger.

**Forms** use the shared `components/FormFields.tsx` and `components/useFormErrors.ts` (Modern Web Guidance, forms). The list follows the responsive-table guide.

Not built yet: product photos (needs a Storage bucket) and CSV import/export (#51).
