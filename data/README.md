# Data

## Included

| Folder | Content | Source and licence |
|---|---|---|
| `raw/boundaries/` | `EAC_ADM0/1/2.geojson`: countries, regions (140) and districts (1,027) of the 7 EAC countries | geoBoundaries v6.0.0 (gbOpen), simplified; CC BY 4.0. Runfola et al. (2020), *PLOS ONE* |
| `raw/gee/` | One row per district: monthly CHIRPS rainfall 1981–2024 (`r198101`…), monthly MODIS NDVI 2001–2024 (`n200101`…), WorldPop population 2000–2020 every 5 years (`p2000`…) | Exported with `gee/EAC_hazard_exposure_export.js`; CHIRPS (Funk et al., 2015), MODIS MOD13A3, WorldPop (CC BY 4.0) |
| `raw/wikimpacts/` | Wikimpacts v1.1.1 events touching the 7 countries: event totals (L1) and values per country/region (L2) | Li et al. (2026), *NHESS* 26, 2609; https://github.com/VUB-HYDR/Wikimpacts; CC BY-NC 4.0 |
| `labels/gold_pairs_TZA_KEN.csv` | 120 candidate record pairs (Tanzania, Kenya) labelled 1 = same disaster, 0 = not; used to tune and test the linkage in Step 2. Record IDs only | This project |

## Not included — download yourself

| Folder | Dataset | How to get it |
|---|---|---|
| `raw/emdat/` | **EM-DAT** public data | Register (free for non-commercial use) at https://public.emdat.be → Data → Classification: Natural; countries: Tanzania, Kenya, Uganda, Rwanda, Burundi, South Sudan, DR Congo; years 2000–2026 → Download (.xlsx). Put the file in `raw/emdat/`. EM-DAT's terms do not allow redistribution. |
| `raw/rouge/` | **ROUGE** database (impacts extracted from IFRC appeal reports) | From the authors' data release (Research Square preprint rs-8778674). Put `ROUGE_..._geo.csv` in `raw/rouge/`. |

The Step 1 notebook reads the first `.xlsx` in `raw/emdat/` and the first `ROUGE*.csv` in `raw/rouge/`.
