# DevOps — projekt ProductAPI

Projekt końcowy z przedmiotu *Cykl życia i narzędzia DevOps*. Prosta API produktów na [ASP.NET](http://ASP.NET) Core 8, CI w GitHub Actions, później wdrożenie na Azure.

## Endpointy



GET | `/` | Informacja, że API działa 

GET | `/health` | Status (pod deploy) 

GET | `/api/products` | Lista produktów 

## Uruchomienie lokalne

Wymagania: .NET 8 SDK.

```bash

cd src/ProductApi

dotnet run

```

Adres pojawi się w konsoli (np. `http://localhost:5022`).

## Testy

W projekcie jest `ProductApi.Tests` (xUnit) — minimum 2 testy na endpointy API.

Z katalogu głównego repozytorium (obok `DevOps.sln`):

```bash

dotnet test

```

Te same testy odpalają się w pipeline CI przy pull requeście do `main`.

---

## Wdrożenie (Azure)  
  
Aplikacja po wdrożeniu CD:  
  
****[https://devops-viktor64325.azurewebsites.net****](https://devops-viktor64325.azurewebsites.net**)  
  
Przykłady:  
  
- `/`  
- `/health`  
- `/api/products`  
  
CD: workflow `.github/workflows/cd.yml` — deploy po pushu na `main` (GitHub Actions, App Service, region Sweden Central).  
  
**Autor:** Viktor Butenko  
Nr albumu:64325