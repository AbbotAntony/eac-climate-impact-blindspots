# Blind spots in climate impact databases — East African Community

Combining **EM-DAT**, **Wikimpacts** and **ROUGE** with satellite rainfall, vegetation and population data to find
which climate extremes in East Africa are **never recorded** in disaster databases, and why.

**Study area:** Tanzania, Kenya, Uganda, Rwanda, Burundi, South Sudan, DR Congo (1,027 districts) · **Period:** 2000–2026

![Where extreme rain goes unrecorded in Tanzania](figures/map_tanzania_unrecorded_extreme_rain.png)

---

## Key findings

| | |
|---|---|
| Records harmonized | 650 country-events (EM-DAT 553, ROUGE 67, Wikimpacts 30) → **543 distinct events**, only **65** recorded by 2+ databases |
| Record linkage | Scored matching: **F1 = 0.79** on a hand-labelled test set (Tanzania), vs 0.65 (ROUGE authors' rule) and 0.07 (Wikimpacts authors' rule) |
| Satellite reference events | 5,755 extreme wet spells (SPI-1 ≥ 2) and 7,977 severe droughts (SPI-3 ≤ −1.5), 2001–2024; 68% of droughts confirmed by NDVI |
| Recorded by EM-DAT | **19%** of extreme wet events, **16%** of droughts |
| What drives recording | **Population exposed**: odds × 3.4 for every 10× more people (EM-DAT), × 2.4 (ROUGE). Rainfall intensity: no effect once rain is extreme |
| Country gaps | For the same hazard and exposure, **Uganda** (OR 0.34) and **DR Congo** (OR 0.23) are recorded far less than Tanzania |
| Tanzania | EM-DAT recorded 21% of 925 extreme wet events; **49 districts (41% of the land, ~12.9 M people) never had one recorded** |
| Sentinel-1 case study | Jan–Feb 2022 central Tanzania: rain 2.6–3.2× normal, **262 km² flooded, ~7,100 people** in flooded areas — **no EM-DAT or ROUGE record** |

![Central Tanzania flooding, January–February 2022](figures/map_central_tanzania_flooding_2022.png)

---

## Workflow

| Step | Notebook | What it does |
|---|---|---|
| 0 | `code/step0_extract_wikimpacts.py` | Extracts the EAC part of the Wikimpacts v1.1.1 database (output already in `data/raw/wikimpacts/`) |
| 1 | `code/step1_harmonize.ipynb` | Puts EM-DAT, Wikimpacts and ROUGE into one schema (hazard classes, dates, places, impacts) with a provenance table |
| 2 | `code/step2_linkage.ipynb` | Record linkage: blocking, similarity scores (date, hazard, place names, impacts), threshold tuned on Kenya and tested on Tanzania; linked events and coverage |
| 3 | `code/step3_hazard_events.ipynb` | SPI-1/3/6 (gamma fit, 1991–2020 baseline), NDVI anomalies and population for 1,027 districts × 528 months; reference wet and drought events |
| 4 | `code/step4_blind_spots.ipynb` | Matches reference events to database records by place and time; logistic regression of the probability of being recorded; blind-spot map |
| — | `gee/EAC_hazard_exposure_export.js` | Google Earth Engine: district tables of CHIRPS rainfall, MODIS NDVI and WorldPop |
| — | `gee/S1_flood_case_studies.js` | Google Earth Engine: Sentinel-1 flood mapping for the central Tanzania case study (Jan–Feb 2022) |

![Probability of being recorded vs population exposed](figures/step4_predicted_probability_exposure.png)

---

## How to run

1. Install Python 3.10+ and the packages: `pip install -r requirements.txt`
2. Download the two restricted datasets (see [`data/README.md`](data/README.md)):
   - **EM-DAT** → `data/raw/emdat/` (free registration; not redistributable)
   - **ROUGE** → `data/raw/rouge/`
3. Run the notebooks in `code/` in order (1 → 4). Outputs go to `outputs/` (not tracked).

Step 3 uses only the open data in this repository (its last chart also reads the Step 1 output).

---

## Repository structure

```
code/            notebooks for Steps 1–4 (+ Step 0 extraction script)
gee/             Google Earth Engine scripts
data/
  raw/boundaries geoBoundaries v6.0.0, ADM0–ADM2 for the 7 countries
  raw/gee        district-month CHIRPS, NDVI and WorldPop tables (from gee/EAC_hazard_exposure_export.js)
  raw/wikimpacts Wikimpacts v1.1.1 extract for the 7 countries
  raw/emdat      (empty — download EM-DAT yourself)
  raw/rouge      (empty — download ROUGE yourself)
  labels/        hand-labelled record pairs (Tanzania, Kenya) used to evaluate the linkage
results/         aggregated results tables from each step
figures/         maps and charts
case_study/      QGIS layers and styles for the Sentinel-1 case studies
```

---

## Limitations

- Monthly rainfall (SPI) measures a **flood hazard**, not a flood; flash floods from 1–2 days of rain are missed.
- Database records are placed on the map by matching place names; Uganda's ADM2 units are counties while records name districts, and Wikimpacts records rarely name places.
- One database record can cover many districts, so recording is analysed at the level of country-month episodes.
- WorldPop (not UN-adjusted) undercounts Tanzania's population; use it for comparisons, not totals.
- Radar flood maps can miss water under vegetation and in towns; isolated pixels may be noise.

---

## Data sources and licences

| Dataset | Use | In this repository? | Licence / terms |
|---|---|---|---|
| EM-DAT (CRED / UCLouvain) | disaster records | **No** — download yourself | Free for non-commercial use after registration; redistribution not permitted |
| ROUGE (Red Cross appeal impacts) | disaster records | **No** — download yourself | Shared by the authors; see their release |
| Wikimpacts v1.1.1 (Li et al., 2026, NHESS) | disaster records | Yes, EAC extract | CC BY-NC 4.0 |
| CHIRPS v2.0 (UCSB-CHG) | rainfall | Yes, district tables | Funk et al. (2015), *Scientific Data* |
| MODIS MOD13A3 (NASA) | NDVI | Yes, district tables | NASA open data |
| WorldPop | population | Yes, district tables | CC BY 4.0 |
| geoBoundaries v6.0.0 | boundaries | Yes | CC BY 4.0 (gbOpen) |
| Sentinel-1 GRD (ESA Copernicus) | flood mapping | Yes, flood extents | Copernicus open licence |
| JRC Global Surface Water | permanent water | Yes, case-study extracts | Pekel et al. (2016), *Nature* |

Results and figures that use EM-DAT are aggregated statistics; no EM-DAT records are included.
Please cite EM-DAT, Wikimpacts and ROUGE as their providers require when you use them.

---

## Author

**Abbot Josephat Antony** — Department of Agricultural Economics and Business, University of Dar es Salaam
GitHub: [@AbbotAntony](https://github.com/AbbotAntony)

Code is released under the MIT licence (see `LICENSE`). Data keep their own licences (table above).
