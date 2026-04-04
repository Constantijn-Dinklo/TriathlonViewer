<script setup lang="ts">
  import MapContainer from './MapContainer.vue';
  import Timer from './Timer.vue';
  import ReadContainer from './ReadContainer.vue';
  import { computed, ref } from 'vue'
  import { getHello } from '../services/api';
  import { timeToSeconds } from '../helpers/time';

  import { useAthleteStore } from '../stores/athlete';


  const athleteStore = useAthleteStore();


  const startTime: number = 0
  const endTime = computed(() => {
    const finalTimes = athleteStore.athletes.map(athlete => timeToSeconds(athlete.finalTime))
    return Math.max(...finalTimes)
  })

  function updateCurrentTime(time: number) {
    athleteStore.updateAthleteLocations(time);
  }

  const numAthletesToGenerate = ref(20)

  async function setup(){
    athleteStore.generateRandomAthelete(numAthletesToGenerate.value);
    
    const message = ref('Loading...');
    try {
      message.value = await getHello()
    } catch {
      message.value = 'Error loading message'
    }
    console.log(message.value);
  }

  setup()
</script>

<template>
  <div class="main-container">
    <div class="athlete-info-container">
      <button @click="athleteStore.generateRandomAthelete(numAthletesToGenerate)">Load Athletes</button>
      <!-- <input type="number" v-model="numAthletesToGenerate"></input> -->
      <!-- <div>
        <p>Current athletes:</p>
        <p>Number of athletes: {{ athletes.length }}</p>
      </div> -->
    </div>
    <div>
      <div>
          <ReadContainer />
      </div>
      <div class="map-container">
          <MapContainer />
      </div>
      <Timer @elapsedTime="(emittedTime: any) => updateCurrentTime(emittedTime)" :start-time="startTime" :end-time="endTime"/>
    </div>
    <div>
      Athlete Rankings:
      <li v-for="athlete in athleteStore.athleteRanking" :key="athlete.number">
        <!-- {{ athlete.number + " " + athlete.percentageAlongCourse }} -->
        {{ athlete.number }}
      </li>
    </div>
  </div>

</template>

<style scoped>
.read-the-docs {
  color: #888;
}

.main-container {
  display: flex;
}

.athlete-info-container {
  padding: 10px;
}

.map-container {
  width: 1000px;
  height: 1000px;

  padding: 10px;
}
</style>



<!-- 
My times
{
    number: 1,
    color: getRandomHexColor(),
    timePoints: [{
      part: 'swim',
      startTime: {
        hour: 0,
        minute: 0,
        second: 0
      }, 
      endTime: {
        hour: 0,
        minute: 17,
        second: 57
      }
    }, {
      part: 'bike',
      startTime: {
        hour: 0,
        minute: 17,
        second: 57
      },
      endTime: {
        hour: 1,
        minute: 47,
        second: 37
      }
    }, {
      part: 'run',
      startTime: {
        hour: 1,
        minute: 47,
        second: 37
      },
      endTime: {
        hour: 2,
        minute: 37,
        second: 57
      }
    }],
    finalTime: {
      hour: 2,
      minute: 37,
      second: 57
    }
  } -->
