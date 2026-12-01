# API Komik

1. Pastikan PostgreSQL jalan dan database `perpustakaan` sudah dibuat:
   `CREATE DATABASE perpustakaan;`
2. `npm install`
3. `npm start`  (server di http://localhost:3000)

Endpoint (prefix /api):
- POST /register  {nama, email, password}
- POST /login     {email, password} -> token (Bearer)
- GET/POST/PUT/DELETE /genre
- GET/POST/PUT/DELETE /komik  (POST pakai form-data, field file: `gambar`)
