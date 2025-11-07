// ==========================
// สร้างแผนที่
const map = L.map("map").setView([16.5, 100.5], 8);

// BaseMap
const osm = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 18,
  attribution: "&copy; OpenStreetMap contributors",
}).addTo(map);
const satellite = L.tileLayer(
  "https://{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}",
  {
    maxZoom: 20,
    subdomains: ["mt0", "mt1", "mt2", "mt3"],
    attribution: "Google Satellite",
  }
);

const topo = L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", {
  maxZoom: 17,
  attribution:
    "Map data: &copy; OpenStreetMap, SRTM | Map style: &copy; OpenTopoMap",
});

// ==========================
// GeoJSON
function popUp(f, l) {
  var out = [];
  if (f.properties) {
    for (key in f.properties) {
      out.push(key + ": " + f.properties[key]);
    }
    l.bindPopup(out.join("<br />"));
  }
}
var ThaiProvJSON = new L.GeoJSON.AJAX(["./thailand_province.geojson"], {
  onEachFeature: popUp,
});
// ==========================
// LayerGroup สำหรับฝน
const rainLayer = L.layerGroup();

async function loadRainData() {
  try {
    const url =
      "https://api-v3.thaiwater.net/api/v1/thaiwater30/public/thailand_main_rain?province_code=65";
    const response = await axios.get(url);
    const data = response.data.data;

    // icon เดียวสำหรับฝน
    const rainIcon = L.icon({
      iconUrl: "ฝน.png",
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32],
    });

    data.forEach((item) => {
      const lat = item.station.tele_station_lat;
      const lon = item.station.tele_station_long;
      const name = item.station.tele_station_name.th;
      const rain = item.rain_24h ?? 0;
      const time = item.rainfall_datetime;
      const province = item.geocode.province_name.th;

      const marker = L.marker([lat, lon], { icon: rainIcon }).bindPopup(`
        <b>${name}</b><br>
         ปริมาณฝน 24 ชม.: <b>${rain} มม.</b><br>
         เวลา: ${time}<br>
         จังหวัด: ${province}
      `);

      marker.addTo(rainLayer);
    });
  } catch (error) {
    console.error(error);
  }
}
loadRainData();

// ==========================
// LayerGroup สำหรับระดับน้ำ
const waterLayer = L.layerGroup();

async function loadWaterData() {
  try {
    const url =
      "https://api-v3.thaiwater.net/api/v1/thaiwater30/public/waterlevel_load";
    const response = await axios.get(url);
    const data = response.data.waterlevel_data.data;

    // icon เดียวสำหรับน้ำ
    const waterIcon = L.icon({
      iconUrl: "รูปน้ำ.png",
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32],
    });

    data.forEach((item) => {
      const lat = item.station.tele_station_lat;
      const lon = item.station.tele_station_long;
      const name = item.station.tele_station_name.th;
      const level = item.waterlevel_msl ?? "ไม่มีข้อมูล";
      const diff = item.diff_wl_bank ?? "-";
      const river = item.river_name ?? "-";

      const marker = L.marker([lat, lon], { icon: waterIcon }).bindPopup(`
        <b>${name}</b><br>
         ระดับน้ำ (MSL): <b>${level} ม.</b><br>
         แม่น้ำ/คลอง: ${river}<br>
        หห เวลา: ${item.waterlevel_datetime}
      `);

      marker.addTo(waterLayer);
    });
  } catch (error) {
    console.error(error);
  }
}
loadWaterData();


///ข้อมูลจาก geoserver ////
    var road = L.tileLayer.wms(
      "http://localhost:8080/geoserver/ne/wms?",
      {
        layers: "ne:road",
        format: "image/png",
        transparent: true,
      }
    );

    var district = L.tileLayer.wms(
      "http://localhost:8080/geoserver/geo42/wms?",
      {
        layers: "geo42:district",
        format: "image/png",
        transparent: true,
      }
    );

    var gcp_preem = L.tileLayer.wms(
      "http://localhost:8080/geoserver/geo42/wms?",
      {
        layers: "geo42:gcp_preem",
        format: "image/png",
        transparent: true,
      }
    );

      var district_1 = L.tileLayer.wms(
      "http://localhost:8080/geoserver/geo42/wms?",
      {
        layers: "geo42:district_1",
        format: "image/png",
        transparent: true,
      }
    );

    
    
  //   let geoLayer; // ✅ ประกาศไว้ก่อน

  // // ดึงข้อมูลจาก PHP Proxy
  // fetch("get_wfs.php")
  //   .then(res => res.json())
  //   .then(data => {
  //     geoLayer = L.geoJSON(data, {
  //       style: { color: "blue", weight: 2, fillOpacity: 0.3 },
  //       onEachFeature: (feature, layer) => {
  //         const props = feature.properties;
  //         let popup = "";
  //         for (const key in props) {
  //           popup += `<b>${key}</b>: ${props[key]}<br>`;
  //         }
  //         layer.bindPopup(popup);
  //       }
  //     });
  //     map.fitBounds(geoLayer.getBounds());
  //   })
  //   .catch(err => console.error("โหลดข้อมูล WFS ไม่ได้:", err));

// ==========================
// LayerGroup สำหรับเครื่องซักผ้า

// ==========================
// LayerGroup สำหรับร้านขายยา
const pharmacyLayer = L.layerGroup();

// ข้อมูล GeoJSON ร้านขายยา
const pharmacyData = {
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": {
        "Name": "บริษัท ชวนชมเภสัช จำกัด สาขา ม.นเรศวร"
      },
      "geometry": {
        "coordinates": [
          100.19663482897619,
          16.753983995733176
        ],
        "type": "Point"
      },
      "id": 0
    },
    {
      "type": "Feature",
      "properties": {
        "Name": "โอฬารเภสัช"
      },
      "geometry": {
        "coordinates": [
          100.19640952342232,
          16.754004542553897
        ],
        "type": "Point"
      },
      "id": 1
    },
    {
      "type": "Feature",
      "properties": {
        "Name": "ร้านยาฮัก"
      },
      "geometry": {
        "coordinates": [
          100.19650608294604,
          16.752093678714132
        ],
        "type": "Point"
      },
      "id": 2
    },
    {
      "type": "Feature",
      "properties": {
        "Name": "ร้านขายยากระปุกยา ข้างม.นเรศวร พิษณุโลก"
      },
      "geometry": {
        "coordinates": [
          100.19617348901022,
          16.753511418212348
        ],
        "type": "Point"
      },
      "id": 3
    },
    {
      "type": "Feature",
      "properties": {
        "Name": "ยาใกล้มอ"
      },
      "geometry": {
        "coordinates": [
          100.19840508691065,
          16.747655469331356
        ],
        "type": "Point"
      },
      "id": 4
    },
    {
      "type": "Feature",
      "properties": {
        "Name": "ร้านยา weloveCare ม.นเรศวร"
      },
      "geometry": {
        "coordinates": [
          100.1987484096594,
          16.745991114158556
        ],
        "type": "Point"
      },
      "id": 5
    },
    {
      "type": "Feature",
      "properties": {
        "Name": "ร้านยาคณเภสัชศาสตร์ มหาวิทยาลัยนเรศวร"
      },
      "geometry": {
        "coordinates": [
          100.1992204784833,
          16.74438838796785
        ],
        "type": "Point"
      },
      "id": 6
    },
    {
      "type": "Feature",
      "properties": {
        "Name": "ศาลายา ท่าโพธิ์(SALAYA Pharmacy) โดยเภสัชกรปริญญาเกียรตินิยม"
      },
      "geometry": {
        "coordinates": [
          100.20050793879116,
          16.745128109399847
        ],
        "type": "Point"
      },
      "id": 7
    },
    {
      "type": "Feature",
      "properties": {
        "Name": "ร้านรวมยา"
      },
      "geometry": {
        "coordinates": [
          100.20080834619634,
          16.745415778069642
        ],
        "type": "Point"
      },
      "id": 8
    },
    {
      "type": "Feature",
      "properties": {
        "Name": "เหมือนฝันเภสัช มน"
      },
      "geometry": {
        "coordinates": [
          100.20226746787858,
          16.746258233817002
        ],
        "type": "Point"
      },
      "id": 9
    }
  ]
};

// Icon สำหรับร้านขายยา
const pharmacyIcon = L.icon({
  iconUrl: "รูปร้านขายยา.png",
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

// เพิ่มข้อมูลร้านขายยาลงใน layer
pharmacyData.features.forEach((feature) => {
  const [lng, lat] = feature.geometry.coordinates;
  const props = feature.properties;
  
  // สร้าง popup content
  let popupContent = `<b> ${props.Name || "ร้านขายยา"}</b><br>`;
  
  const marker = L.marker([lat, lng], { icon: pharmacyIcon })
    .bindPopup(popupContent);
  
  pharmacyLayer.addLayer(marker);
});




// ==========================
// Layer Control
const baseMaps = {
  OSM: osm,
  Satellite: satellite,
  Terrain: topo,
};
const overlayMaps = {
  "ฝน ": rainLayer,
  "ระดับน้ำ ": waterLayer,
  "ประเทศไทย ": ThaiProvJSON,
  "ถนนในจังหวัดอุตรดิตถ์": road,
  "ขอบเขตอำเภอในจังหวัดอุตรดิตถ์": district,
  "จุด gcp": gcp_preem,  
  "ร้านขายยา": pharmacyLayer,
  "ข้อมูล": district_1,
};
// ✅ เก็บ Layer Control ไว้ในตัวแปร
const layerControl = L.control.layers(baseMaps, overlayMaps, { collapsed: true }).addTo(map);

// ==========================
// ดึงข้อมูลจาก PHP Proxy (WFS)
fetch("get_wfs.php")
  .then(res => res.json())
  .then(data => {
    // สร้าง geoLayer หลังโหลดเสร็จ
    const geoLayer = L.geoJSON(data, {
      style: { color: "blue", weight: 2, fillOpacity: 0.3 },
      onEachFeature: (feature, layer) => {
        const props = feature.properties;
        let popup = "";
        for (const key in props) {
          popup += `<b>${key}</b>: ${props[key]}<br>`;
        }
        layer.bindPopup(popup);
      }
    });

    // ✅ เพิ่ม layer นี้เข้ากับ Layer Control หลังโหลดเสร็จ
    layerControl.addOverlay(geoLayer, "ป่าสงวนแห่งชาติ (GeoServer WFS)");
  })
  .catch(err => console.error("โหลดข้อมูล WFS ไม่ได้:", err));