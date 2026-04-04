<script setup lang="ts">
    import { onMounted, ref, watch } from 'vue';
    
    import View from 'ol/View';
    import Map from 'ol/Map';
    import TileLayer from 'ol/layer/Tile'; 
    import OSM from 'ol/source/OSM';
    import { fromLonLat } from 'ol/proj';
    import { Stroke, Style } from 'ol/style';

    import VectorLayer from 'ol/layer/Vector';
    import VectorSource from 'ol/source/Vector';
    import GeoJSON from 'ol/format/GeoJSON';
    import type Feature from 'ol/Feature';
    import type Geometry from 'ol/geom/Geometry';

    import 'ol/ol.css';
    import { useCourseStore } from '../stores/course';
import { useAthleteStore } from '../stores/athlete';

    const course = useCourseStore();
    const athlete = useAthleteStore();

    const mapRoot = ref(undefined)

    const vectorSource = new VectorSource()

    const vectorLayer = new VectorLayer({
        source: vectorSource,
        style: (feature) => {
            const color = feature.get('color') || 'black'
            const stroke = feature.get('stroke') || 3
            return new Style({
                stroke: new Stroke({
                    color: color,
                    width: stroke
                })
            })
        }
    })

    let swimFeature: Feature<Geometry> | Feature<Geometry>[];
    let bikeFeature: Feature<Geometry> | Feature<Geometry>[];
    let runFeature: Feature<Geometry> | Feature<Geometry>[];
    let athletePointFeatures: (Feature<Geometry> | Feature<Geometry>[])[] = [];

    let map: Map | null = null

    onMounted(() => {
        map = new Map({
            target: mapRoot.value,
            layers: [
                new TileLayer({
                    source: new OSM()
                }),
                vectorLayer
            ],
            view: new View({
                zoom:14,
                projection: 'EPSG:3857',
                center: [487845.1449588072, 6804309.731000962],
                constrainResolution: true,
            })
        })
    })

    watch(() => course.swim, () => {
        updateSwimRoute()
    }, {deep: true})

    watch(() => course.bike, () => {
        updateBikeRoute()
    }, {deep: true})

    watch(() => course.run, () => {
        updateRunRoute()
    }, {deep: true})

    watch(() => athlete.athletePoints, () => {
        updateAthletePoints()
    }, {deep: true})

    function updateSwimRoute() {
        const coords = course.swim.points.map((point) => fromLonLat([point.y, point.x]))

        if(!coords.length) return;

        const geojson = {
            type: 'Feature',
            properties: {
                color: 'red',
            },
            geometry: {
                type: 'LineString',
                coordinates: [
                    coords
                ]
            }
        }

        swimFeature = new GeoJSON().readFeature(geojson, {
            featureProjection: 'EPSG:4326'
        });
        updateFeatures();
    }

    function updateBikeRoute() {
        // const coords = props.bikeRoutePoints.map((point) => fromLonLat([point.y, point.x]))
        const coords = course.bike.points.map((point) => fromLonLat([point.y, point.x]))

        if(!coords.length) return;

        const geojson = {
            type: 'Feature',
            properties: {
                color: 'green',
            },
            geometry: {
                type: 'LineString',
                coordinates: [
                    coords
                ]
            }
        }

        bikeFeature = new GeoJSON().readFeature(geojson, {
            featureProjection: 'EPSG:4326'
        });
        updateFeatures();
    }

    function updateRunRoute() {
        const coords = course.run.points.map((point) => fromLonLat([point.y, point.x]))

        if(!coords.length) return;

        const geojson = {
            type: 'Feature',
            properties: {
                color: 'blue',
            },
            geometry: {
                type: 'LineString',
                coordinates: [
                    coords
                ]
            }
        }

        runFeature = new GeoJSON().readFeature(geojson, {
            featureProjection: 'EPSG:4326'
        });
        updateFeatures();
    }

    function updateAthletePoints() {
        athletePointFeatures = athlete.athletePoints.map((athletePoint) => {
            //For some reason the type 'Point' does not work, so we make a tiny line.
            //This line looks like a point on the map 
            const coord = fromLonLat([athletePoint.y, athletePoint.x]);
            const coord2 = [coord[0] + 0.00001, coord[1] + 0.00001]

            // const stroke = athletePoint.number == 1101 ? 20 : 10;
            
            const geojson = {
                type: 'Feature',
                properties: {
                    color: athletePoint.color,
                    stroke: 10
                },
                geometry: {
                    type: 'LineString',
                    coordinates: [[coord, coord2]]
                }
            }

            const athletePointFeature = new GeoJSON().readFeature(geojson, {
                featureProjection: 'EPSG:4326'
            });
            return athletePointFeature
        });
        updateFeatures();
    }

    function updateFeatures() {
        vectorSource.clear()
        if(swimFeature){
            if(!Array.isArray(swimFeature)){
                vectorSource.addFeature(swimFeature)
            }
        }
        if(bikeFeature){
            if(!Array.isArray(bikeFeature)){
                vectorSource.addFeature(bikeFeature)
            }
        }
        if(runFeature){
            if(!Array.isArray(runFeature)){
                vectorSource.addFeature(runFeature)
            }
        }
        for(let i = 0; i < athletePointFeatures.length; ++i){
            const athletePointFeature = athletePointFeatures[i]
            if(!Array.isArray(athletePointFeature)){
                vectorSource.addFeature(athletePointFeature)
            }
        }
    }
</script>

<template>
    <div ref="mapRoot" style="width: 100%; height: 100%"></div>
</template>