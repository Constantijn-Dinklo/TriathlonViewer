<script setup lang="ts">

const emit = defineEmits<{
    (e: 'swimPoints', swimPoints: {x: number, y: number}[]): void,
    (e: 'bikePoints', swimPoints: {x: number, y: number}[]): void,
    (e: 'runPoints', swimPoints: {x: number, y: number}[]): void
}>()

  async function handleFileUpload(event: Event):Promise<{x: number, y:number}[]>{
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if(!file) return []

    let points: {x: number, y: number}[] = []

    return new Promise((resolve, reject) => {
      const pointFile = new FileReader();
      pointFile.onload = () => {
        try {
          let swimJson = JSON.parse(pointFile.result as string)
          let coursePoints = swimJson.gpx.trk.trkseg.trkpt
          points = coursePoints.map((coursePoint: any) => {
            return {
              x: Number(coursePoint._lat),
              y: Number(coursePoint._lon)
            }
          })

          resolve(points);
        }
        catch(e){
          alert('Invalid JSON file')
          reject([])
        }
      };

      pointFile.readAsText(file);
    });
  }

  async function readSwimFile(event: Event){
    const points = await handleFileUpload(event);
    if(points.length > 1){
      if(points[0].x == points[1].x && points[0].y == points[1].y){
        points.shift() 
      }
    }
    emit('swimPoints', points);
  }

  async function readBikeFile(event: Event) {
    const points = await handleFileUpload(event);
    if(points.length > 1){
      if(points[0].x == points[1].x && points[0].y == points[1].y){
        points.shift() 
      }
    }
    emit('bikePoints', points)
  }

  async function readRunFile(event: Event) {
    const points = await handleFileUpload(event);
    if(points.length > 1){
      if(points[0].x == points[1].x && points[0].y == points[1].y){
        points.shift() 
      }
    }
    emit('runPoints', points)
  }

</script>

<template>
  <div class="read-container">
    <div class="swim-file-container">
      Swim:
      <div>
        <input type="file" accept=".json" @change="readSwimFile" />
      </div>
    </div>
    <div class="bike-file-container">
      Bike:
      <input type="file" accept=".json" @change="readBikeFile" />
    </div>
    <div class="run-file-container">
      Run:
      <input type="file" accept=".json" @change="readRunFile" />
    </div>
  </div>
</template>

<style scoped>
  .read-container {
    display: flex;
  }

  .swim-file-container {
    display: flex;
    flex-direction: column;
  }

  .bike-file-container {
    display: flex;
    flex-direction: column;
  }

  .run-file-container {
    display: flex;
    flex-direction: column;
  }
</style>