# DevOps — projekt ProductAPI

Projekt końcowy z przedmiotu *Cykl życia i narzędzia DevOps*. Prosta API produktów na **[ASP.NET](http://ASP.NET) Core 10** z testami, pipeline CI/CD w GitHub Actions oraz wdrożeniem na **Azure App Service**.

---

## Endpointy



GET | `/` | Informacja, że API działa 

GET | `/health` | Status (przydaje się po deployu) 

GET | `/api/products` | Lista produktów 

---

## Uruchomienie lokalne

**Wymagania:** .NET 10 SDK

```bash

cd src/ProductApi

dotnet run

```

Adres pojawi się w konsoli (np. `http://localhost:5022`).

---

## Testy

Projekt `ProductApi.Tests` (xUnit) — testy endpointów API.

Z katalogu głównego repozytorium (tam gdzie `DevOps.sln`):

```bash

dotnet test

```

Te same testy uruchamiają się w **CI** przy pull requeście do gałęzi `main`.

---

## CI / CD

CI | `.github/workflows/ci.yml` | Pull request do `main` — build i testy 

CD | `.github/workflows/cd.yml` | Push na `main` — deploy na Azure

Dane do deployu (publish profile, nazwa aplikacji) są w **GitHub → Settings → Secrets**, nie w repozytorium.

---

## Wdrożenie (Azure)

**Aplikacja (produkcja):**  

[https://devops-viktor64325.azurewebsites.net](https://devops-viktor64325.azurewebsites.net)

Przykłady:

- [https://devops-viktor64325.azurewebsites.net/](https://devops-viktor64325.azurewebsites.net/)


- [https://devops-viktor64325.azurewebsites.net/health](https://devops-viktor64325.azurewebsites.net/health)


- [https://devops-viktor64325.azurewebsites.net/api/products](https://devops-viktor64325.azurewebsites.net/api/products)

  
**Infrastruktura (IaC):** `infra/main.bicep`  

Grupa zasobów: `rg-devops-viktor64325`, region: **Sweden Central**

Wdrożenie szablonu:

```bash

az deployment group what-if --resource-group rg-devops-viktor64325 --template-file infra/main.bicep

az deployment group create --resource-group rg-devops-viktor64325 --template-file infra/main.bicep --name bicep-devops-64325

```

---

  
*## Docker*  
  
Obraz budowany z katalogu `src/ProductApi` (multi-stage: SDK → aspnet, port **8080**).  
  
```bash  
cd src/ProductApi  
docker build -t productapi:1.0 .  
docker run -p 8080:8080 --name productapi productapi:1.0  
  
```  
---  
## Sekrety (GitHub Actions)  
  
Dane wrażliwe **nie trafiają do repozytorium** — tylko do Settings → Secrets and variables → Actions  
-`AZURE_WEBAPP_PUBLISH_PROFILE` Profil publikowania z Azure (App Service)   
-`AZURE_WEBAPP_NAME`  Nazwa aplikacji  
Workflow **CD** `.github/workflows/cd.yml`) korzysta z tych secretów przy deployu.  
  

---

---

## Monitoring i logi

**Health:** [https://devops-viktor64325.azurewebsites.net/health](https://devops-viktor64325.azurewebsites.net/health)  

**Logi:** Azure → App Service → *Log stream*. Zapis do pliku w *App Service logs*.

---  
  
##Autor

**Viktor Butenko**  
Nr albumu **64325**

  