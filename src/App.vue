<script setup lang="ts">
import { groupByCloseness, groupByXCoordinate, toGrid, type Field } from './proximity'
import testfields from './__tests__/data/testfields.json'

const fields = testfields.fields as Field[]
const groups = groupByXCoordinate(fields)
const grid = toGrid(fields)
</script>

<template>
  <h1>My fields</h1>
  <form>
    <!-- <fieldset v-for="group in groups" :key="group[0]?.key ?? 'no-key'">
      <legend>{{ group[0]?.key }}</legend>
      <p v-for="field in group" :key="field.key">
        {{ field.key }}
      </p>
    </fieldset> -->
    <form>
      <fieldset v-for="row in grid.rows" :key="row[0]?.key ?? 'no-key'">
        <legend>Row {{ row[0]?.yCoord }}</legend>
        <p v-for="field in row" :key="field.key">
          {{ field.key }}
        </p>
      </fieldset>
    </form>
  </form>
</template>

<style scoped></style>
