<<<<<<< HEAD
# wishInk — Matcha Meadow & Warm Cream Media Wishlist

**wishInk** is a full-stack media wishlist web application with a **Java 17+** REST backend (`com.wishink.server`) and a **Next.js + React + Tailwind CSS** frontend styled in a **Matcha Meadow & Warm Cream Shelf** palette.

---

## Project Structure

```text
wishInk/
├── backend/
│   ├── data/wishink-db.json           # Persisted user accounts, sessions, Chrome tabs & media cards
│   ├── out/                           # Compiled .class files
│   └── src/com/wishink/server/
│       ├── JsonUtil.java              # Lightweight JSON parser & serializer
│       ├── WishInkModels.java         # User accounts, tabs, tab groups, cards & JSON persistence
│       └── WishInkServer.java         # HttpServer REST API (port 8080, CORS enabled)
└── frontend/
    ├── public/posters/                # Sample SVG poster covers
    └── src/
        ├── app/
        │   ├── page.tsx               # Landing page (/): Navbar, Meadow Matcha hero, Featured preview & Footer
        │   └── wishlist/page.tsx      # Three-Zone Chrome-tab persistent wishlist workspace
        ├── components/
        │   ├── AuthContext.tsx & AuthModal.tsx
        │   ├── Navbar.tsx & Footer.tsx
        │   └── PosterArtwork.tsx
        └── lib/
            ├── api.ts
            └── types.ts
```

---

## Running on Windows (PowerShell)

Open **two** PowerShell terminals in `c:\Users\shaiv\OneDrive\Desktop\wishInk`.

### 1. Start the Java 17+ Backend (`http://localhost:8080`)

```powershell
New-Item -ItemType Directory -Force -Path backend/out | Out-Null
javac --release 17 -encoding UTF-8 -d backend/out backend/src/com/wishink/server/*.java
java -cp backend/out com.wishink.server.WishInkServer
```

> **Note for Windows with multiple JDK shims:** If `javac`/`java` via the Oracle `javapath` shim fails, invoke your JDK binary directly:
> `& "C:\Program Files\Java\jdk-26.0.2\bin\javac.exe" --release 17 -encoding UTF-8 -d backend/out backend/src/com/wishink/server/*.java`
> `& "C:\Program Files\Java\jdk-26.0.2\bin\java.exe" -cp backend/out com.wishink.server.WishInkServer`

### 2. Start the Next.js Frontend (`http://localhost:3000`)

```powershell
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000** in your browser.
=======
# wishInk
>>>>>>> 6f7755966312e6b9eda5948f394c44a9ec965472
