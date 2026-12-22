// =====================================================================
// Sentinel-1 flood mapping — central Tanzania case study
//   B  Central Tanzania extreme rains, Jan–Feb 2022     (NOT recorded by EM-DAT or ROUGE)
//
// Method (change detection, as in the UN-SPIDER recommended practice):
//   1. Sentinel-1 radar (VH), "before" = dry season, "after" = flood period
//   2. smooth speckle, then flooded where   after / before > 1.25   AND   after < -20 dB
//   3. remove permanent water (JRC), steep slopes (> 5°) and isolated specks (< 8 pixels)
//
// HOW TO USE
//   1. Paste into https://code.earthengine.google.com and click Run.
//   2. Check the Console (image counts) and the Map layers.
//   3. Tasks tab: click RUN on each export (4 tasks: 3 rasters + 1 table).
//   4. Download from Google Drive > folder "impact_practice_sentinel1" into
//      impact_practice/Event case study/
// =====================================================================

var EVENTS = [
  {
    id: 'B_Central_2022',
    districts: ['Bahi', 'Manyoni', 'Ikungi', 'Dodoma Urban'],
    before: ['2021-08-01', '2021-10-31'],
    after:  ['2022-01-15', '2022-02-28'],
    crs: 'EPSG:32736'                       // UTM 36S
  }
];

var RATIO_THRESHOLD = 1.25;   // after/before (dB ratio); higher = stricter
var WATER_DB = -20;           // VH below this is likely open water
var SCALE = 30;               // export resolution (m)
var FOLDER = 'impact_practice_sentinel1';

var adm2 = ee.FeatureCollection('WM/geoLab/geoBoundaries/600/ADM2')
  .filter(ee.Filter.eq('shapeGroup', 'TZA'));
var permanentWater = ee.Image('JRC/GSW1_4/GlobalSurfaceWater').select('seasonality').gte(10);
var slope = ee.Terrain.slope(ee.Image('WWF/HydroSHEDS/03VFDEM'));
var pop2020 = ee.ImageCollection('WorldPop/GP/100m/pop')
  .filter(ee.Filter.eq('country', 'TZA')).filter(ee.Filter.eq('year', 2020)).first();

function s1(aoi, start, end, pass) {
  var c = ee.ImageCollection('COPERNICUS/S1_GRD')
    .filter(ee.Filter.eq('instrumentMode', 'IW'))
    .filter(ee.Filter.listContains('transmitterReceiverPolarisation', 'VH'))
    .filterBounds(aoi).filterDate(start, end).select('VH');
  return pass ? c.filter(ee.Filter.eq('orbitProperties_pass', pass)) : c;
}

EVENTS.forEach(function (ev) {
  var districts = adm2.filter(ee.Filter.inList('shapeName', ev.districts));
  var aoi = districts.geometry();

  // Use the orbit direction (ascending/descending) with more "after" images,
  // so before and after are seen from the same angle.
  var nAsc = s1(aoi, ev.after[0], ev.after[1], 'ASCENDING').size().getInfo();
  var nDes = s1(aoi, ev.after[0], ev.after[1], 'DESCENDING').size().getInfo();
  var pass = nDes >= nAsc ? 'DESCENDING' : 'ASCENDING';
  var beforeCol = s1(aoi, ev.before[0], ev.before[1], pass);
  var afterCol = s1(aoi, ev.after[0], ev.after[1], pass);
  print(ev.id, 'pass: ' + pass, 'before images:', beforeCol.size(), 'after images:', afterCol.size());

  // Smooth speckle (50 m circle), then composite:
  // before = median (typical dry state), after = minimum (largest water extent in the window)
  var smooth = function (img) { return img.focal_mean(50, 'circle', 'meters'); };
  var before = beforeCol.map(smooth).median().clip(aoi);
  var after = afterCol.map(smooth).min().clip(aoi);

  var raw = after.divide(before).gt(RATIO_THRESHOLD)
    .and(after.lt(WATER_DB))
    .and(permanentWater.unmask(0).not())
    .and(slope.lt(5))
    .selfMask();                                           // keep flooded pixels only
  var flood = raw.updateMask(raw.connectedPixelCount(8).gte(8))   // drop specks smaller than 8 pixels
    .unmask(0).clip(aoi).rename('flood').toByte();

  // Statistics per district: flooded area and people living in flooded pixels (WorldPop 2020)
  var floodShare = flood.reduceResolution({reducer: ee.Reducer.mean(), maxPixels: 1024})
    .reproject({crs: pop2020.projection()});
  var stats = ee.Image.cat([
      flood.multiply(ee.Image.pixelArea()).divide(1e6).rename('flooded_km2'),
      pop2020.multiply(floodShare).rename('people_in_flood'),
      pop2020.rename('population')])
    .reduceRegions({collection: districts.select(['shapeName', 'shapeID']), reducer: ee.Reducer.sum(),
                    scale: 100, tileScale: 8})
    .map(function (f) { return f.set('event', ev.id).setGeometry(null); });

  // Map check
  Map.centerObject(districts, 8);
  Map.addLayer(after, {min: -25, max: -5}, ev.id + ' after (VH dB)', false);
  Map.addLayer(flood.selfMask(), {palette: ['#257de0']}, ev.id + ' flood');
  Map.addLayer(ee.Image().paint(districts, 0, 2), {palette: ['#191919']}, ev.id + ' districts');

  // Exports
  var exportImage = function (img, name) {
    Export.image.toDrive({image: img, description: ev.id + '_' + name, folder: FOLDER, region: aoi,
                          scale: SCALE, crs: ev.crs, maxPixels: 1e10, fileFormat: 'GeoTIFF'});
  };
  exportImage(flood, 'flood_extent');                                            // 1 = flooded, 0 = not
  exportImage(permanentWater.unmask(0).clip(aoi).toByte(), 'permanent_water');   // 1 = permanent water
  exportImage(after.unitScale(-25, -5).multiply(255).clamp(0, 255).toByte(), 'after_VH_backdrop');
  Export.table.toDrive({collection: stats, description: ev.id + '_flood_stats', folder: FOLDER,
                        fileFormat: 'CSV',
                        selectors: ['event', 'shapeName', 'shapeID', 'flooded_km2', 'people_in_flood', 'population']});
});
