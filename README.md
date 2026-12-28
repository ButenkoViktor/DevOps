# DevOps — ProductAPI

Projekt końcowy z przedmiotu Cykl życia i narzędzia DevOps. Prosta API produktów na [ASP.NET](http://ASP.NET) Core 10 z testami, pipeline CI/CD w GitHub Actions oraz wdrożeniem na Azure App Service.

---

## Endpointy

GET | / | Informacja, że API działa

GET | /health | Status aplikacji (health check po deployu)

GET | /api/products | Lista produktów (5 pozycji w pamięci API)

GET | /api/cart | Stan koszyka (pozycje, subtotal, rabat, total)

POST | /api/cart/items | Dodanie do koszyka — `{ "productId", "quantity" }`

DELETE | /api/cart/items/{productId} | Minus jedna szt. danego produktu

DELETE | /api/cart | Pusty koszyk

POST | /api/cart/promo | Kod rabatowy `{ "code" }` — **SlotTech10** (−10%), **SlotTech50** (−50%)

---

## Uruchomienie lokalne

Wymagania: .NET 10 SDK

    cd src/ProductApi

    dotnet run

Adres pojawi się w konsoli (np. [http://localhost:5022](http://localhost:5022)). Sprawdź /health i /api/products.

---

## Testy

Z katalogu głównego repozytorium (tam gdzie DevOps.sln):

    dotnet test

Te same testy uruchamiają się w CI przy pull requeście do gałęzi main.

---

## CI / CD

CI | .github/workflows/ci.yml | Pull request do main — build i testy 

CD | .github/workflows/cd.yml | Push na main — deploy na Azure 

Dane do deployu są w GitHub → Settings → Secrets, nie w repozytorium.  

---

## GitHub Secrets

Dane do wdrożenia na Azure **nie są w repozytorium** — tylko w  
**GitHub → repo DevOps → Settings → Secrets and variables → Actions → Repository secrets**.  

Workflow CD `.github/workflows/cd.yml`) używa:  
`AZURE_WEBAPP_NAME` | Nazwa App Service  
`AZURE_WEBAPP_PUBLISH_PROFILE` | Zawartość pliku *Download publish profile* z portalu Azure (XML)   

Sekrety ustawiam ręcznie w GitHubie (jednorazowo). Pipeline CD bierze je jako `${{ secrets.NAZWA }}` — nie trzeba ich duplikować w plikach workflow poza odwołaniem.

---

## Wdrożenie (Azure)

Aplikacja działa na Azure App Service (Linux, .NET 10). Po merge do gałęzi main workflow CD (.github/workflows/cd.yml) publikuje API i wrzuca paczkę na serwer.



Grupa zasobów -> rg-devops-viktor64325 

Region -> Sweden Central 

App Service -> devops-viktor64325

Szybkie linki :

Strona główna API | [https://devops-viktor64325.azurewebsites.net/](https://devops-viktor64325.azurewebsites.net/) 

Health | [https://devops-viktor64325.azurewebsites.net/health](https://devops-viktor64325.azurewebsites.net/health) 

Produkty | [https://devops-viktor64325.azurewebsites.net/api/products](https://devops-viktor64325.azurewebsites.net/api/products) 

Po deployu sprawdzam /health i /api/products — jeśli JSON wraca, pipeline CD zadziałał.

---

## Infrastruktura (Bicep)

Szablon: `infra/main.bicep` — App Service Plan (Linux) i Web App.

Grupa zasobów: `rg-devops-viktor64325`, region: **Sweden Central**.

```bash

az deployment group what-if --resource-group rg-devops-viktor64325 --template-file infra/main.bicep

az deployment group create --resource-group rg-devops-viktor64325 --template-file infra/main.bicep --name bicep-devops-64325  
```

Szablon opisuje te same zasoby co wdrożenie ręczne/CD”, bo grupa i aplikacja już istnieją — what-if pokaże głównie no change albo drobne różnice, a create zaktualizuje szablonem.

---

## Docker

Obraz budowany z katalogu `src/ProductApi` (multi-stage, port **8080**).

```bash

cd src/ProductApi

docker build -t productapi:1.0 .

docker run -p 8080:8080 --name productapi productapi:1.0

```

Te same endpointy co przy `dotnet run`, np. [[http://localhost:8080/api/products](http://localhost:8080/api/products)](http://localhost:8080/api/products](http://localhost:8080/api/products)).

Pliki: `Dockerfile`, `.dockerignore` (bez `bin/` i `obj/` w obrazie).

---

## Monitoring i logi

Health check | `GET /health` — status po deployu 

Produkcja | [[devops-viktor64325.azurewebsites.net/health](https://devops-viktor64325.azurewebsites.net/health)](http://devops-viktor64325.azurewebsites.net/health](https://devops-viktor64325.azurewebsites.net/health)) 

Logi na żywo | Azure Portal → App Service **devops-viktor64325** → **Monitoring** → **Log stream** 

Pliki logów | **App Service logs** → Application logging → File System (włączone) 

Logi z [ASP.NET](http://ASP.NET) Core idą na konsolę kontenera — widać je w Log stream po wejściu na endpointy API.

---

## Frontend — SlotTech 

Projekt: `src/product-web` (React + Vite).

Przy `npm run dev` plik `vite.config.js` przekierowuje `/api` na App Service w Azure.

**Wymagania:** Node.js (LTS).

  
```bash

cd src/product-web

npm install

npm run dev

```

Pipeline **CD** na razie publikuje tylko **ProductAPI**; front uruchamiam lokalnie. 

---

  
## Autor

**Viktor Butenko**  

Nr albumu **64325**