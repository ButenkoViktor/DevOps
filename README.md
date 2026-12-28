# # DevOps 

Projekt końcowy z przedmiotu *Cykl życia i narzędzia DevOps*. Prosta API produktów na **[ASP.NET](http://ASP.NET) Core 10** z testami, pipeline CI/CD w GitHub Actions oraz wdrożeniem na **Azure App Service**.

**Autor:** Viktor Butenko  

**Nr albumu:** 64325

---

## Endpointy

| Metoda | Ścieżka | Opis |

|--------|---------|------|

| GET | `/` | Informacja, że API działa |

| GET | `/health` | Status (przydaje się po deployu) |

| GET | `/api/products` | Lista produktów (5 pozycji) |

---

## Uruchomienie lokalne

**Wymagania:** .NET 10 SDK

```bash

cd src/ProductApi

dotnet run