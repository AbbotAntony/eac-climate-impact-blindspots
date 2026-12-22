SENTINEL-1 FLOOD CASE STUDY (CENTRAL TANZANIA, JAN-FEB 2022) - QGIS GUIDE
========================================================================

FOLDERS
  GEE_case_study\   Sentinel-1 flood extent and permanent water rasters (.tif) + styles (.qml)
  shapefiles\       vector layers (.shp) + their styles (.qml)
  Each .qml has the same name as its layer, so QGIS applies the style automatically when you add the layer.
  (If a style does not appear: Layer Properties > Style button at the bottom > Load Style > pick the .qml.)

LAYERS
  Rasters (B_Central_2022_*)
    *_after_VH_backdrop.tif   Sentinel-1 radar after the rains, grey (NOT included: ~35 MB each;
                              re-create with gee/S1_flood_case_studies.js; style .qml included)
    *_permanent_water.tif     permanent water (JRC), dark blue
    *_flood_extent.tif        flooded by the event (Sentinel-1 change detection), bright blue

  Vectors
    case_districts.shp           the 4 case-study districts (Bahi, Manyoni, Ikungi, Dodoma Urban); labels show flooded km2 and people
    case_areas.shp               the study area (dissolved), orange outline, for the overview map
    tz_districts_blindspots.shp  all Tanzanian districts: share of extreme wet events recorded by EM-DAT (Step 4)
    tz_regions.shp               Tanzanian regions (outline + names)
    eac_countries.shp            the 7 EAC countries (background)

  case_districts.shp attributes
    event, event_nm, status   event code (B), event name, Recorded / Not recorded
    district, region, area_km2, pop2020 (WorldPop 2020)
    fld_km2     flooded area (30 m Sentinel-1 raster)      ppl_fld  people living in flooded pixels (WorldPop 2020)
    pct_fld     % of the district flooded
    peak_spi    highest SPI-1 of the rainy spell            rain_per months of the rainy spell
    rain_mm, norm_mm, rain_x   rain in the spell, normal rain, and rain as a multiple of normal
    emdat, rouge, wikimpact   which database records cover the district (or "none")

TWO MAPS FOR A PRESENTATION (layer order: top of the list = drawn on top)
  Map 1 - Overview (CRS EPSG:4326 or EPSG:21037 Arc 1960 / UTM 37S)
     case_areas  >  tz_regions  >  tz_districts_blindspots  >  eac_countries
     Message: where extreme rain goes unrecorded, and where the case study is.

  Map 2 - Central Tanzania rains, Jan-Feb 2022 (CRS EPSG:32736)
     case_districts  >  B_Central_2022_flood_extent  >  B_Central_2022_permanent_water  >  B_Central_2022_after_VH_backdrop
     Message: about 3x normal rain, 262 km2 flooded, ~7,100 people in flooded areas,
              but NO EM-DAT or ROUGE record - a blind spot.

  Layout tips (Project > New Print Layout): add map, legend (untick "none" entries), scale bar,
  north arrow, a text box with the key numbers, and the source line:
  "Flood extent: Sentinel-1 GRD (Copernicus), change detection after/before VH; permanent water: JRC GSW;
   population: WorldPop 2020; boundaries: geoBoundaries v6."
