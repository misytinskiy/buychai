/** Public catalog shape. Supplier audit records stay in the database. */
export type Tea = {
  id: string;
  retail?: boolean;
  slug: string;
  name: string;
  kind: string;
  original_name: string | null;
  region: string | null;
  harvest: string | null;
  description: string;
  description_basis: 'supplier' | 'type_reference' | 'pending_supplier';
  brewing: string | null;
  brewing_basis: 'supplier' | 'type_reference' | null;
  note: string;
  flavors: string[];
  image: string | null;
  price: number | null;
  currency: string | null;
  retail_weights: number[];
};
