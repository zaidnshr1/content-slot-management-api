# Sistem Manajemen Slot Konten & Kolaborasi Influencer

Backend RESTful API untuk mengelola jadwal konten endorse, pipeline pengerjaan konten, rate card, dan invoicing. Dibangun dengan NestJS, TypeScript..

```mermaid
erDiagram
    USERS ||--o{ CLIENTS : memiliki
    USERS ||--o{ RATE_CARDS : memiliki
    USERS ||--o{ CONTENT_SLOTS : menjadwalkan
    USERS ||--o{ INVOICES : menerbitkan
    CLIENTS ||--o{ CONTENT_SLOTS : dijadwalkan_untuk
    CLIENTS ||--o{ INVOICES : ditagihkan_kepada
    RATE_CARDS ||--o{ CONTENT_SLOTS : dipakai_pada
    RATE_CARDS ||--o{ INVOICES : menjadi_dasar
    CONTENT_SLOTS ||--o| INVOICES : menghasilkan

    USERS {
        uuid id PK
        text email
        text password_hash
        text full_name
        text role
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }
    CLIENTS {
        uuid id PK
        uuid user_id FK
        text company_name
        text contact_person
        text email
        text phone
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }
    RATE_CARDS {
        uuid id PK
        uuid user_id FK
        text package_name
        text platform
        numeric price
        text description
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }
    CONTENT_SLOTS {
        uuid id PK
        uuid user_id FK
        uuid client_id FK
        uuid rate_card_id FK
        text title
        text platform
        date scheduled_date
        time scheduled_time
        text pipeline_status
        text notes
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }
    INVOICES {
        uuid id PK
        uuid user_id FK
        uuid client_id FK
        uuid content_slot_id FK
        uuid rate_card_id FK
        text invoice_number
        numeric amount
        text status
        date issued_date
        date due_date
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }
```

````mermaid
stateDiagram-v2
    [*] --> BRIEF_RECEIVED
    BRIEF_RECEIVED --> SCRIPT_CREATED
    SCRIPT_CREATED --> IN_REVISION
    IN_REVISION --> READY_TO_POST
    READY_TO_POST --> COMPLETED
    COMPLETED --> [*]

    note right of BRIEF_RECEIVED
        Perpindahan hanya sah
        satu tahap ke depan.
        Melompati tahap ditolak
        dengan 400 Bad Request.
    end note
``

## Menjalankan Secara Lokal

```bash
npm install
cp .env.example .env
npm run start:dev
````

Isi seluruh variabel pada `.env` sebelum menjalankan. Swagger tersedia di `http://localhost:3000/docs`.
