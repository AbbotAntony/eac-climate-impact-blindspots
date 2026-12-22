// =====================================================================
// Impact-database practice: hazard + exposure tables for the 7 EAC countries
// (TZA, KEN, UGA, RWA, BDI, SSD, COD) at district level (geoBoundaries ADM2,
// version 6.0.0 = the same boundaries as data/raw/boundaries/EAC_ADM2.geojson).
//
// HOW TO USE
//   1. Open https://code.earthengine.google.com, paste this script, click Run.
//   2. Open the Tasks tab (top right) and click RUN on each of the 3 tasks.
//   3. When they finish (about 10-40 min each), download the 3 CSVs from
//      Google Drive > folder "impact_practice" into data/raw/gee/
//
// OUTPUTS (one row per district; one column per month or year = "wide" table;
// Step 3 turns them into long district-month tables)
//   EAC_adm2_chirps_monthly_1981_2024.csv  rainfall, mm/month  (columns r198101 ... r202412)
//   EAC_adm2_ndvi_monthly_2001_2024.csv    NDVI, mean          (columns n200101 ... n202412)
//   EAC_adm2_worldpop_2000_2020.csv        people              (columns p2000, p2005 ... p2020)
// =====================================================================

var COUNTRIES = ['TZA', 'KEN', 'UGA', 'RWA', 'BDI', 'SSD', 'COD'];

var adm2 = ee.FeatureCollection('WM/geoLab/geoBoundaries/600/ADM2')
  .filter(ee.Filter.inList('shapeGroup', COUNTRIES))
  .select(['shapeGroup', 'shapeName', 'shapeID']);
print('Districts (expected 1027):', adm2.size());
Map.addLayer(adm2, {}, 'EAC districts');
Map.centerObject(adm2, 5);

// Helper: list of month start dates
function monthStarts(startYear, endYear) {
  var n = (endYear - startYear + 1) * 12;
  return ee.List.sequence(0, n - 1).map(function (m) {
    return ee.Date.fromYMD(startYear, 1, 1).advance(m, 'month');
  });
}

// Helper: reduce one multi-band image over all districts and export it
function exportTable(image, reducer, scale, name) {
  var table = image.reduceRegions({
    collection: adm2, reducer: reducer, scale: scale, tileScale: 16
  }).map(function (f) { return f.setGeometry(null); });
  Export.table.toDrive({
    collection: table, description: name, folder: 'impact_practice', fileFormat: 'CSV'
  });
}

// ---------- 1. CHIRPS monthly rainfall 1981-2024 (528 bands) ----------
// 1981 start gives the 30+ year baseline that SPI needs.
var chirps = ee.ImageCollection('UCSB-CHG/CHIRPS/PENTAD').select('precipitation');
var rainStack = ee.ImageCollection.fromImages(monthStarts(1981, 2024).map(function (d) {
  d = ee.Date(d);
  return chirps.filterDate(d, d.advance(1, 'month')).sum()
    .rename(ee.String('r').cat(d.format('YYYYMM')));
})).toBands();                              // band names become "0_r198101", "1_r198102", ...
exportTable(rainStack, ee.Reducer.mean(), 5566, 'EAC_adm2_chirps_monthly_1981_2024');

// ---------- 2. MODIS NDVI monthly 2001-2024 (288 bands) ----------
var ndvi = ee.ImageCollection('MODIS/061/MOD13A3').select('NDVI');
var ndviStack = ee.ImageCollection.fromImages(monthStarts(2001, 2024).map(function (d) {
  d = ee.Date(d);
  return ndvi.filterDate(d, d.advance(1, 'month')).first().multiply(0.0001)
    .rename(ee.String('n').cat(d.format('YYYYMM')));
})).toBands();
exportTable(ndviStack, ee.Reducer.mean(), 1000, 'EAC_adm2_ndvi_monthly_2001_2024');

// ---------- 3. WorldPop population, every 5 years 2000-2020 ----------
// WorldPop is a 100 m grid, one image per country and year: mosaic the 7 countries.
// Sum at the native 100 m scale (a coarser scale would give a wrong total).
// Years in between are interpolated in Python.
var pop = ee.ImageCollection('WorldPop/GP/100m/pop').filter(ee.Filter.inList('country', COUNTRIES));
var popStack = ee.ImageCollection.fromImages([2000, 2005, 2010, 2015, 2020].map(function (y) {
  return pop.filter(ee.Filter.eq('year', y)).mosaic().rename('p' + y);
})).toBands();
exportTable(popStack, ee.Reducer.sum(), 100, 'EAC_adm2_worldpop_2000_2020');
