/**
 * GENETIC ALGORITHM SCHEDULING ENGINE
 * =====================================
 * This is the core brain of the system.
 *
 * How Genetic Algorithms work (simplified):
 * 1. Create a random "population" of possible schedules (chromosomes)
 * 2. Score each schedule using a fitness function (how good it is)
 * 3. Select the best schedules (selection)
 * 4. Mix them together to create new schedules (crossover)
 * 5. Randomly tweak some schedules (mutation)
 * 6. Repeat steps 2-5 for N generations
 * 7. Return the best schedule found
 */

// ─── Time Slot Definitions ───────────────────────────────────────────────────

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];

// All possible time slots in a day (start time → end time pairs)
const TIME_SLOTS = [
  { start: '08:00', end: '09:00' },
  { start: '09:00', end: '10:00' },
  { start: '10:00', end: '11:00' },
  { start: '11:00', end: '12:00' },
  { start: '12:00', end: '13:00' },
  { start: '13:00', end: '14:00' },
  { start: '14:00', end: '15:00' },
  { start: '15:00', end: '16:00' },
  { start: '16:00', end: '17:00' },
];

// ─── Helper Functions ─────────────────────────────────────────────────────────

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randomItem = (arr) => arr[randomInt(0, arr.length - 1)];
const randomFloat = () => Math.random();

// Deep clone a chromosome
const cloneChromosome = (chromosome) =>
  chromosome.map((gene) => ({ ...gene }));

// ─── Gene (Single Class Assignment) ─────────────────────────────────────────
// One gene = one class assignment:
// { batchId, courseId, teacherId, roomId, day, startTime, endTime }

// ─── Chromosome (Full Schedule) ──────────────────────────────────────────────
// One chromosome = array of genes = one complete timetable

// ─── Generate Random Gene ─────────────────────────────────────────────────────
const createRandomGene = (batchId, courseId, teacherId, rooms) => {
  const room = randomItem(rooms);
  const day = randomItem(DAYS);
  const timeSlot = randomItem(TIME_SLOTS);

  return {
    batchId: batchId.toString(),
    courseId: courseId.toString(),
    teacherId: teacherId.toString(),
    roomId: room._id.toString(),
    day,
    startTime: timeSlot.start,
    endTime: timeSlot.end,
    roomCapacity: room.capacity,
    roomType: room.roomType,
  };
};

// ─── Generate Initial Population ─────────────────────────────────────────────
const generateInitialPopulation = (batches, rooms, populationSize) => {
  const population = [];

  for (let i = 0; i < populationSize; i++) {
    const chromosome = [];

    for (const batch of batches) {
      for (const enrollment of batch.enrolledCourses) {
        const course = enrollment.course;
        const teacher = enrollment.teacher;
        const classesPerWeek = course.classesPerWeek || 2;

        // Add one gene per weekly class session
        for (let session = 0; session < classesPerWeek; session++) {
          const gene = createRandomGene(
            batch._id,
            course._id,
            teacher._id,
            rooms
          );
          chromosome.push(gene);
        }
      }
    }

    population.push(chromosome);
  }

  return population;
};

// ─── Fitness Function ─────────────────────────────────────────────────────────
// Higher score = better schedule
// Hard constraint violations = massive penalty
// Soft constraint violations = small penalty
const calculateFitness = (chromosome, batches, constraints) => {
  let score = 1000; // Start with a base score
  let hardViolations = 0;
  let softViolations = 0;

  // ── Hard Constraint 1: No teacher overlap ──────────────────────────────────
  // A teacher cannot be in two places at the same time
  for (let i = 0; i < chromosome.length; i++) {
    for (let j = i + 1; j < chromosome.length; j++) {
      const a = chromosome[i];
      const b = chromosome[j];

      if (
        a.teacherId === b.teacherId &&
        a.day === b.day &&
        a.startTime === b.startTime
      ) {
        score -= 100;
        hardViolations++;
      }

      // ── Hard Constraint 2: No room overlap ────────────────────────────────
      if (
        a.roomId === b.roomId &&
        a.day === b.day &&
        a.startTime === b.startTime
      ) {
        score -= 100;
        hardViolations++;
      }

      // ── Hard Constraint 3: No batch overlap ───────────────────────────────
      if (
        a.batchId === b.batchId &&
        a.day === b.day &&
        a.startTime === b.startTime
      ) {
        score -= 100;
        hardViolations++;
      }
    }
  }

  // ── Hard Constraint 4: Room capacity ──────────────────────────────────────
  for (const gene of chromosome) {
    const batch = batches.find((b) => b._id.toString() === gene.batchId);
    if (batch && gene.roomCapacity < batch.studentCount) {
      score -= 80;
      hardViolations++;
    }
  }

  // ── Soft Constraint 1: Minimize gaps in a batch's day ─────────────────────
  const batchDaySlots = {};
  for (const gene of chromosome) {
    const key = `${gene.batchId}_${gene.day}`;
    if (!batchDaySlots[key]) batchDaySlots[key] = [];
    batchDaySlots[key].push(gene.startTime);
  }

  for (const slots of Object.values(batchDaySlots)) {
    slots.sort();
    for (let i = 1; i < slots.length; i++) {
      const prev = TIME_SLOTS.findIndex((s) => s.start === slots[i - 1]);
      const curr = TIME_SLOTS.findIndex((s) => s.start === slots[i]);
      const gap = curr - prev - 1;
      if (gap > 0) {
        score -= gap * 5; // Penalize gaps
        softViolations++;
      }
    }
  }

  // ── Soft Constraint 2: Max classes per day per batch ──────────────────────
  const maxClassesPerDay = constraints.find(
    (c) => c.category === 'max_daily_classes' && c.isActive
  );
  const maxAllowed = maxClassesPerDay ? maxClassesPerDay.value : 5;

  for (const [key, slots] of Object.entries(batchDaySlots)) {
    if (slots.length > maxAllowed) {
      score -= (slots.length - maxAllowed) * 15;
      softViolations++;
    }
  }

  // ── Soft Constraint 3: Teacher workload balance ────────────────────────────
  const teacherHours = {};
  for (const gene of chromosome) {
    teacherHours[gene.teacherId] = (teacherHours[gene.teacherId] || 0) + 1;
  }

  const hourValues = Object.values(teacherHours);
  if (hourValues.length > 1) {
    const avg = hourValues.reduce((a, b) => a + b, 0) / hourValues.length;
    const variance =
      hourValues.reduce((sum, h) => sum + Math.pow(h - avg, 2), 0) /
      hourValues.length;
    // Penalize high variance in workload
    score -= Math.sqrt(variance) * 3;
    if (variance > 5) softViolations++;
  }

  // ── Soft Constraint 4: Prefer morning slots ────────────────────────────────
  for (const gene of chromosome) {
    const hour = parseInt(gene.startTime.split(':')[0]);
    if (hour >= 8 && hour <= 12) {
      score += 2; // Small bonus for morning classes
    }
  }

  return { score, hardViolations, softViolations };
};

// ─── Selection (Tournament) ───────────────────────────────────────────────────
// Pick 3 random chromosomes, return the best one
const tournamentSelection = (population, fitnessScores, tournamentSize = 3) => {
  const competitors = [];
  for (let i = 0; i < tournamentSize; i++) {
    const idx = randomInt(0, population.length - 1);
    competitors.push({ idx, score: fitnessScores[idx] });
  }
  competitors.sort((a, b) => b.score - a.score);
  return population[competitors[0].idx];
};

// ─── Crossover (Single-Point) ─────────────────────────────────────────────────
// Mix two parent chromosomes to create a child
const crossover = (parent1, parent2) => {
  if (parent1.length === 0) return cloneChromosome(parent2);

  const point = randomInt(1, parent1.length - 1);
  const child = [
    ...cloneChromosome(parent1.slice(0, point)),
    ...cloneChromosome(parent2.slice(point)),
  ];
  return child;
};

// ─── Mutation ─────────────────────────────────────────────────────────────────
// Randomly change a gene's day/time/room
const mutate = (chromosome, rooms, mutationRate = 0.05) => {
  const mutated = cloneChromosome(chromosome);

  for (let i = 0; i < mutated.length; i++) {
    if (randomFloat() < mutationRate) {
      const mutationType = randomInt(0, 2);

      if (mutationType === 0) {
        // Change day
        mutated[i].day = randomItem(DAYS);
      } else if (mutationType === 1) {
        // Change time slot
        const timeSlot = randomItem(TIME_SLOTS);
        mutated[i].startTime = timeSlot.start;
        mutated[i].endTime = timeSlot.end;
      } else {
        // Change room
        const room = randomItem(rooms);
        mutated[i].roomId = room._id.toString();
        mutated[i].roomCapacity = room.capacity;
        mutated[i].roomType = room.roomType;
      }
    }
  }

  return mutated;
};

// ─── Main Genetic Algorithm Function ─────────────────────────────────────────
/**
 * Runs the genetic algorithm and returns the best schedule found
 *
 * @param {Array} batches - All batches with populated enrolledCourses
 * @param {Array} rooms - All available rooms
 * @param {Array} constraints - All active constraints
 * @param {Object} options - GA parameters
 * @returns {Object} { bestChromosome, fitnessScore, hardViolations, softViolations, stats }
 */
const runGeneticAlgorithm = (batches, rooms, constraints, options = {}) => {
  const {
    populationSize = 50,
    generations = 100,
    mutationRate = 0.05,
    elitismCount = 5, // Keep top N chromosomes unchanged each generation
    crossoverRate = 0.8,
  } = options;

  const startTime = Date.now();
  console.log(`🧬 Starting Genetic Algorithm...`);
  console.log(`   Population: ${populationSize}, Generations: ${generations}`);

  // Step 1: Generate initial population
  let population = generateInitialPopulation(batches, rooms, populationSize);

  let bestChromosome = null;
  let bestFitness = -Infinity;
  let bestStats = null;

  // Step 2: Evolve over N generations
  for (let gen = 0; gen < generations; gen++) {
    // Score all chromosomes
    const evaluated = population.map((chromosome) => {
      const { score, hardViolations, softViolations } = calculateFitness(
        chromosome,
        batches,
        constraints
      );
      return { chromosome, score, hardViolations, softViolations };
    });

    // Sort by fitness (best first)
    evaluated.sort((a, b) => b.score - a.score);

    // Track best overall
    if (evaluated[0].score > bestFitness) {
      bestFitness = evaluated[0].score;
      bestChromosome = cloneChromosome(evaluated[0].chromosome);
      bestStats = {
        hardViolations: evaluated[0].hardViolations,
        softViolations: evaluated[0].softViolations,
      };
    }

    // Log progress every 20 generations
    if (gen % 20 === 0) {
      console.log(
        `   Gen ${gen}: Best score = ${evaluated[0].score}, Hard violations = ${evaluated[0].hardViolations}`
      );
    }

    // If perfect schedule found (no hard violations), stop early
    if (evaluated[0].hardViolations === 0 && gen > 10) {
      console.log(`✅ Perfect schedule found at generation ${gen}!`);
      break;
    }

    // Step 3: Build next generation
    const nextPopulation = [];
    const fitnessScores = evaluated.map((e) => e.score);
    const sortedChromosomes = evaluated.map((e) => e.chromosome);

    // Elitism: Keep top N unchanged
    for (let e = 0; e < Math.min(elitismCount, populationSize); e++) {
      nextPopulation.push(cloneChromosome(sortedChromosomes[e]));
    }

    // Fill rest with crossover + mutation
    while (nextPopulation.length < populationSize) {
      const parent1 = tournamentSelection(sortedChromosomes, fitnessScores);
      const parent2 = tournamentSelection(sortedChromosomes, fitnessScores);

      let child;
      if (randomFloat() < crossoverRate) {
        child = crossover(parent1, parent2);
      } else {
        child = cloneChromosome(parent1);
      }

      child = mutate(child, rooms, mutationRate);
      nextPopulation.push(child);
    }

    population = nextPopulation;
  }

  const timeMs = Date.now() - startTime;
  console.log(`🏁 GA Complete in ${timeMs}ms. Best score: ${bestFitness}`);

  return {
    bestChromosome,
    fitnessScore: bestFitness,
    hardViolations: bestStats?.hardViolations || 0,
    softViolations: bestStats?.softViolations || 0,
    stats: {
      populationSize,
      generations,
      timeMs,
    },
  };
};

module.exports = { runGeneticAlgorithm, DAYS, TIME_SLOTS };
