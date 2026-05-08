# MedCore Backend API

Node.js + Express + PostgreSQL asosidagi REST API

---

## Ishga tushirish

### 1. PostgreSQL o'rnating
https://www.postgresql.org/download/

### 2. Database yarating
```sql
CREATE DATABASE medcore;
```

### 3. .env fayl yarating
```bash
cp .env.example .env
```
`.env` faylini oching va DB_PASSWORD ni o'zgartiring.

### 4. Jadvallarni yarating
```bash
psql -U postgres -d medcore -f schema.sql
```

### 5. Serverni ishga tushiring
```bash
npm run dev
```

Server: http://localhost:5000

---

## API Endpointlar

### Auth
| Method | URL | Tavsif |
|--------|-----|--------|
| POST | /api/users/login | Kirish |
| POST | /api/users/logout | Chiqish |

### Users
| Method | URL | Tavsif |
|--------|-----|--------|
| GET | /api/users | Barchasi |
| GET | /api/users/:id | Bittasi |
| POST | /api/users | Yaratish |
| PUT | /api/users/:id | Yangilash |
| DELETE | /api/users/:id | O'chirish |

### Departments (Palatalar)
| Method | URL | Tavsif |
|--------|-----|--------|
| GET | /api/departments/all | Barchasi |
| POST | /api/departments/create | Yaratish |
| PUT | /api/departments/update/:id | Yangilash |
| DELETE | /api/departments/delete/:id | O'chirish |

### Employees (Shifokorlar)
| Method | URL | Tavsif |
|--------|-----|--------|
| GET | /api/employees | Barchasi |
| GET | /api/employees/:id | Bittasi |
| GET | /api/employees/count | Soni |
| GET | /api/employees/active-percentage | Aktiv foizi |
| GET | /api/employees/new-employees/month | Bu oy yangilar |
| GET | /api/employees/search?name= | Qidiruv |
| GET | /api/employees/department/:name | Bo'lim bo'yicha |
| POST | /api/employees/save | Yaratish |
| PUT | /api/employees/:id | Yangilash |
| DELETE | /api/employees/:id | O'chirish |

### Salaries (Maosh)
| Method | URL | Tavsif |
|--------|-----|--------|
| GET | /api/salaries/all | Barchasi |
| GET | /api/salaries/top10 | Top 10 |
| GET | /api/salaries/monthly-stats | Oylik statistika |
| GET | /api/salaries/employee/:id | Xodim bo'yicha |
| GET | /api/salaries/:id | Bittasi |
| POST | /api/salaries | Yaratish |
| PUT | /api/salaries/:id | Yangilash |
| PUT | /api/salaries/:id/bonus | Bonus qo'shish |
| DELETE | /api/salaries/:id | O'chirish |

### Patients (Bemorlar)
| Method | URL | Tavsif |
|--------|-----|--------|
| GET | /api/patients | Barchasi |
| GET | /api/patients/:id | Bittasi |
| GET | /api/patients/count | Soni |
| GET | /api/patients/critical | Kritiklar |
| GET | /api/patients/search?name= | Qidiruv |
| POST | /api/patients | Yaratish |
| PUT | /api/patients/:id | Yangilash |
| DELETE | /api/patients/:id | O'chirish |

### Appointments (Qabullar)
| Method | URL | Tavsif |
|--------|-----|--------|
| GET | /api/appointments | Barchasi |
| GET | /api/appointments/:id | Bittasi |
| GET | /api/appointments/today | Bugungilar |
| GET | /api/appointments/stats | Statistika |
| POST | /api/appointments | Yaratish |
| PUT | /api/appointments/:id | Yangilash |
| DELETE | /api/appointments/:id | O'chirish |

---

## Default admin

```
Email:    admin@medcore.uz
Parol:    admin123
```

---

## Frontend bilan ulash

`vite.config.js` da proxy:
```js
server: {
  proxy: {
    "/api": "http://localhost:5000"
  }
}
```
