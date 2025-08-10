<script setup lang="ts">
    import { ref, watch, onBeforeUnmount } from 'vue'

    const props = defineProps<{
        startTime: number,
        endTime: number
    }>()

    const intervalTime = 100

    const elapsedTime = ref(props.startTime)
    const playing = ref(false)
    const speed = ref(1)
    const minSpeed = 1
    const maxSpeed = 100

    const emit = defineEmits(['elapsedTime'])

    let timer: ReturnType<typeof setInterval> | null = null

    watch(elapsedTime, () => {
        emit('elapsedTime', elapsedTime.value)
    })

    function secondsToString(time: number): string {
        const timeInSeconds = time / 1000;
        const hours = Math.floor(timeInSeconds / 3600)
        const minutes = Math.floor((timeInSeconds % 3600) / 60)
        const seconds = Math.floor(((timeInSeconds % 3600) % 60))
        let returnString = "";
        if(hours){
            returnString += hours.toString() + "h "
        }
        if(minutes || hours){
            returnString += minutes.toString() + "m "
        }
        returnString += seconds.toString() + "s"
        return returnString
    }

    function startTimer() {
        if(timer) return
        playing.value = true;

        timer = setInterval(() => {
            if(elapsedTime.value < props.endTime){
                elapsedTime.value += intervalTime * speed.value
            }
            else {
                stopTimer()
            }
        }, intervalTime)
    }

    function stopTimer() {
        playing.value = false
        if(timer) {
            clearInterval(timer)
            timer = null
        }
    }

    function reset(){
        elapsedTime.value = 0
    }

    onBeforeUnmount(() => {
        stopTimer()
    })

</script>

<template>
    <div>
      <button @click="startTimer" :disabled="playing">▶️ Play</button>
      <button @click="stopTimer" :disabled="!playing">⏸ Pause</button>
      <button @click="reset">Reset</button>
    </div>
    <div>
        Time: <input type="range" v-model="elapsedTime" :min="props.startTime" :max="props.endTime">
        {{ secondsToString(elapsedTime) }}
    </div>
    <div>
        Speed multiplier: <input type="number" v-model.number="speed" :min="minSpeed" :max="maxSpeed">
    </div>
</template>



<!-- // const duration = 10000;

// let lastTime: DOMHighResTimeStamp
// let handle: any

// const setup = () => {
//   elapsedTime.value = 0
//   lastTime = performance.now()
//   update()
// }

// const update = () => {
//   elapsedTime.value = performance.now() - lastTime
//   if(elapsedTime.value >= duration) {
//     cancelAnimationFrame(handle)
//   }
//   else {
//     handle = requestAnimationFrame(update)
//   }
// }

// const progressRate = computed(() => 
//   Math.min(elapsedTime.value / duration, 1)
// ) -->