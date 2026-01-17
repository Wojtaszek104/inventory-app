# Projekt zespolowy

https://github.com/piotrnajda3000/inventory-app/assets/58721991/e4295c10-3950-4156-99df-e2671d08deb9

https://github.com/piotrnajda3000/inventory-app/assets/58721991/8b4ce583-a30e-4fbd-9fe5-57aaaadf2490

## Development

1. `yarn install`
2. Zainstaluj Supabase cli na komputerze, uruchom baze za pomocą `supabase
start`. Baze mozna zresetowac za pomocą `supabase db reset`.
3. Uruchom UI: `cd ui && yarn dev`
4. Uruchom API: `cd api && yarn dev`

Docker póki co nie działa.

## BE

Stack:

- Express.js: Serwer HTTP
- Supabase (PostgreSQL): Baza danych
- Slonik: Query builder dla PostgreSQL

## UI

Stack:

- React
- React Router: Nawigajca
- React Query: Interakcje z API
- Shadcn UI: Komponenty UI
- React Hook Form: Formularze
- Tailwind CSS: Stylowanie
- Redux Toolkit: Globalny stan (sesja)

## TODO

- [ ] Dodać możliwość głosowania nad książką dla zalogowanych użytkowników
- [ ] Deploy: naprawić docker-compose, skorzystać np. z free tiera Fly.io lub
      postawić oddzielnie API na np. Railway.app a UI na Vercel/GH pages.

Przykładowy wynik `supabase start` (dla każdego inny), trzeba podmienić w `app.ts` pod `createClient`
(`service_role key` z `supabase start`):

```
         API URL: http://127.0.0.1:54321
     GraphQL URL: http://127.0.0.1:54321/graphql/v1
  S3 Storage URL: http://127.0.0.1:54321/storage/v1/s3
          DB URL: postgresql://postgres:postgres@127.0.0.1:54322/postgres
      Studio URL: http://127.0.0.1:54323
    Inbucket URL: http://127.0.0.1:54324
      JWT secret: super-secret-jwt-token-with-at-least-32-characters-long
        anon key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0
service_role key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU
   S3 Access Key: 625729a08b95bf1b7ff351a663f3a23c
   S3 Secret Key: 850181e4652dd023b7a98c58ae0d2d34bd487ee0cc3254aed6eda37307425907
       S3 Region: local
```
