# Entity Relationship Diagram (ERD)

Diagram berikut menggambarkan tabel yang digunakan aplikasi dan relasi utama
antar tabel.

```mermaid
erDiagram
    PRODUCTS ||--o{ ORDER_ITEMS : "dapat muncul pada"
    ORDERS ||--|{ ORDER_ITEMS : "memiliki"

    PRODUCTS {
        uuid id PK
        text name
        text description
        integer price
        text image_url
        integer stock
        boolean is_active
        timestamptz created_at
    }

    ORDERS {
        uuid id PK
        text customer_name
        text customer_phone
        text notes
        bigint total
        text status
        timestamptz created_at
    }

    ORDER_ITEMS {
        uuid id PK
        uuid order_id FK
        uuid product_id FK "nullable"
        text product_name
        integer unit_price
        integer quantity
        bigint subtotal
    }
```

## Keterangan

- `orders` memiliki satu atau lebih `order_items`.
- `order_items.order_id` mengacu ke `orders.id` dengan penghapusan berjenjang.
- `order_items.product_id` mengacu ke `products.id`; nilainya dapat menjadi
  `NULL` jika produk dihapus karena menggunakan `ON DELETE SET NULL`.
- `product_name`, `unit_price`, dan `subtotal` disimpan sebagai snapshot agar
  riwayat order tetap akurat meskipun data produk berubah.
- `orders.status` dibatasi pada `pending`, `processing`, `completed`, dan
  `cancelled`.
- `create_order` menghitung total dari harga produk di database, mengunci stok,
  membuat order, membuat item order, dan mengurangi stok dalam satu transaksi.
