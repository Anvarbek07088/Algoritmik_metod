// DOM yuklangandan keyin bajariladigan asosiy kod
document.addEventListener("DOMContentLoaded", function () {
  // Loading ekrani
  setTimeout(() => {
    document.getElementById("loading").classList.add("hidden");
  }, 1000);

  // Asosiy o'zgaruvchilar
  const themeToggle = document.getElementById("theme-toggle");
  const progressBar = document.getElementById("progress-bar");
  const menuToggle = document.querySelector(".menu-toggle");
  const mainNav = document.querySelector(".main-nav");
  const backToTop = document.getElementById("back-to-top");
  const currentDate = document.getElementById("current-date");

  // Joriy sanani ko'rsatish
  const now = new Date();
  const options = { year: "numeric", month: "long", day: "numeric" };
  currentDate.textContent = now.toLocaleDateString("uz-UZ", options);

  // 1. TEMA ALMASHTIRISH
  const savedTheme = localStorage.getItem("theme") || "light";
  document.documentElement.setAttribute("data-theme", savedTheme);
  updateThemeIcon(savedTheme);

  themeToggle.addEventListener("click", () => {
    const currentTheme = document.documentElement.getAttribute("data-theme");
    const newTheme = currentTheme === "light" ? "dark" : "light";

    document.documentElement.setAttribute("data-theme", newTheme);
    localStorage.setItem("theme", newTheme);
    updateThemeIcon(newTheme);
    themeToggle.setAttribute("aria-pressed", newTheme === "dark");
  });

  function updateThemeIcon(theme) {
    const icon = themeToggle.querySelector("i");
    icon.className = theme === "dark" ? "fas fa-sun" : "fas fa-moon";
  }

  // 2. PROGRESS BAR
  window.addEventListener("scroll", () => {
    const winScroll =
      document.body.scrollTop || document.documentElement.scrollTop;
    const height =
      document.documentElement.scrollHeight -
      document.documentElement.clientHeight;
    const scrolled = (winScroll / height) * 100;
    progressBar.style.width = scrolled + "%";

    // Back to top tugmasi
    if (window.scrollY > 300) {
      backToTop.classList.add("visible");
    } else {
      backToTop.classList.remove("visible");
    }
  });

  // 3. MENYU TOGGLE
  menuToggle.addEventListener("click", () => {
    mainNav.classList.toggle("active");
    const expanded = mainNav.classList.contains("active");
    menuToggle.setAttribute("aria-expanded", expanded);
    menuToggle.innerHTML = expanded
      ? '<i class="fas fa-times"></i>'
      : '<i class="fas fa-bars"></i>';
  });

  // Nav linklarni faollashtirish
  document.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      document
        .querySelectorAll(".nav-link")
        .forEach((l) => l.classList.remove("active"));
      link.classList.add("active");

      // Mobil menyuni yopish
      if (window.innerWidth <= 768) {
        mainNav.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", false);
        menuToggle.innerHTML = '<i class="fas fa-bars"></i>';
      }
    });
  });

  // 4. BACK TO TOP
  backToTop.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  });

  // 5. STATISTIKANI YUKLASH
  loadStats();

  function loadStats() {
    const stats = JSON.parse(localStorage.getItem("algo-stats")) || {
      played: 0,
      streak: 0,
      level: 1,
      lastPlayed: null,
    };

    // Streakni yangilash
    const today = new Date().toDateString();
    if (stats.lastPlayed !== today) {
      stats.streak = 0;
    }

    document.getElementById("stat-played").textContent = stats.played;
    document.getElementById("stat-streak").textContent = stats.streak;
    document.getElementById("stat-level").textContent = stats.level;
  }

  function updateStats(type, value) {
    const stats = JSON.parse(localStorage.getItem("algo-stats")) || {
      played: 0,
      streak: 0,
      level: 1,
      lastPlayed: null,
    };

    if (type === "exercise") {
      stats.played += 1;
      const today = new Date().toDateString();
      if (stats.lastPlayed !== today) {
        stats.streak += 1;
        stats.lastPlayed = today;
      }

      // Darajani yangilash
      if (stats.played % 5 === 0) {
        stats.level += 1;
        showNotification(
          `Tabriklaymiz! ${stats.level}-darajaga ko'tarildingiz!`
        );
      }
    }

    localStorage.setItem("algo-stats", JSON.stringify(stats));
    loadStats();
  }

  // 6. DARSLAR PROGRESS
  document.querySelectorAll(".progress-circle").forEach((circle) => {
    const progress = circle.getAttribute("data-progress");
    circle.style.setProperty("--progress", `${progress}%`);
  });

  // 7. MASHQLAR (Exercise 1 - Drag & Drop)
  const stepsList = document.getElementById("ex-steps");
  const correctOrder = [1, 3, 4, 5, 2, 6];
  let draggedItem = null;

  // Elementlarni drag qilish
  stepsList.querySelectorAll("li").forEach((item) => {
    item.addEventListener("dragstart", () => {
      draggedItem = item;
      setTimeout(() => item.classList.add("dragging"), 0);
    });

    item.addEventListener("dragend", () => {
      setTimeout(() => {
        item.classList.remove("dragging");
        draggedItem = null;
      }, 0);
    });
  });

  // Drop zonasini aniqlash
  stepsList.addEventListener("dragover", (e) => {
    e.preventDefault();
    const afterElement = getDragAfterElement(stepsList, e.clientY);
    const draggable = document.querySelector(".dragging");

    if (afterElement == null) {
      stepsList.appendChild(draggable);
    } else {
      stepsList.insertBefore(draggable, afterElement);
    }
  });

  function getDragAfterElement(container, y) {
    const draggableElements = [
      ...container.querySelectorAll("li:not(.dragging)"),
    ];

    return draggableElements.reduce(
      (closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;

        if (offset < 0 && offset > closest.offset) {
          return { offset: offset, element: child };
        } else {
          return closest;
        }
      },
      { offset: Number.NEGATIVE_INFINITY }
    ).element;
  }

  // Aralashtirish tugmasi
  document.getElementById("ex-shuffle").addEventListener("click", () => {
    const items = Array.from(stepsList.children);

    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      stepsList.appendChild(items[j]);
    }

    showResult("Qadamlarni tartiblash uchun sudrab ko'chiring.", "info");
  });

  // Tekshirish tugmasi
  document.getElementById("ex-check").addEventListener("click", () => {
    const currentOrder = Array.from(stepsList.children).map((li) =>
      parseInt(li.getAttribute("data-id"))
    );
    const isCorrect =
      JSON.stringify(currentOrder) === JSON.stringify(correctOrder);

    if (isCorrect) {
      showResult(
        "To'g'ri! Choy tayyorlash algoritmini to'g'ri tartibladingiz.",
        "success"
      );
      updateStats("exercise");
      document
        .querySelector("#exercise-1 .lesson-progress .progress-circle")
        .style.setProperty("--progress", "100%");
    } else {
      showResult("Noto'g'ri tartib. Qayta urinib ko'ring.", "error");
    }
  });

  // Maslahat tugmasi
  document.getElementById("ex-hint").addEventListener("click", () => {
    const hintBox = document.getElementById("hint-box");
    hintBox.classList.toggle("hidden");
  });

  // 8. MASHQLAR (Exercise 2 - Algoritm murakkabligi)
  document.getElementById("complexity-check").addEventListener("click", () => {
    const selected = document.querySelector('input[name="complexity"]:checked');
    const resultDiv = document.getElementById("complexity-result");

    if (!selected) {
      showResult("Iltimos, variant tanlang!", "error", resultDiv);
      return;
    }

    const isCorrect = selected.getAttribute("data-correct") === "true";

    if (isCorrect) {
      showResult(
        "To'g'ri! Bu kod O(n²) kvadratik murakkablikka ega.",
        "success",
        resultDiv
      );
      updateStats("exercise");

      // Optionni rang bilan ajratish
      document.querySelectorAll(".option").forEach((opt) => {
        const input = opt.querySelector("input");
        if (input.value === "O(n^2)") {
          opt.classList.add("correct");
        } else {
          opt.classList.add("incorrect");
        }
      });
    } else {
      showResult("Noto'g'ri. Qayta o'ylab ko'ring.", "error", resultDiv);
    }
  });

  // Tushuntirish tugmasi
  document
    .getElementById("complexity-explanation")
    .addEventListener("click", () => {
      const explanationBox = document.getElementById("explanation-box");
      explanationBox.classList.toggle("hidden");
    });

  // 9. MASHQLAR NAVIGATSIYASI
  let currentExercise = 1;
  const exercises = document.querySelectorAll(".exercise");
  const indicators = document.querySelectorAll(".indicator");

  document.querySelector(".prev-exercise").addEventListener("click", () => {
    if (currentExercise > 1) {
      showExercise(currentExercise - 1);
    }
  });

  document.querySelector(".next-exercise").addEventListener("click", () => {
    if (currentExercise < exercises.length) {
      showExercise(currentExercise + 1);
    }
  });

  function showExercise(num) {
    exercises.forEach((ex) => ex.classList.remove("active"));
    indicators.forEach((ind) => ind.classList.remove("active"));

    exercises[num - 1].classList.add("active");
    indicators[num - 1].classList.add("active");
    currentExercise = num;

    // Scroll qilish
    document.getElementById("exercises").scrollIntoView({ behavior: "smooth" });
  }

  // 10. O'YINLAR: SORTING VISUALIZER
  let array = [];
  let arraySize = 15;
  let speed = 150;
  let isSorting = false;
  let swaps = 0;
  let comparisons = 0;

  // Massiv yaratish
  function generateArray() {
    array = [];
    const barsContainer = document.getElementById("bars");
    barsContainer.innerHTML = "";

    for (let i = 0; i < arraySize; i++) {
      array.push(Math.floor(Math.random() * 100) + 10);
    }

    renderBars();
    updateStatsDisplay();
  }

  // Bar elementlarini chizish
  function renderBars() {
    const barsContainer = document.getElementById("bars");
    barsContainer.innerHTML = "";
    const maxHeight = Math.max(...array);

    array.forEach((value, index) => {
      const bar = document.createElement("div");
      bar.className = "bar";
      bar.style.height = `${(value / maxHeight) * 100}%`;
      bar.style.width = `${100 / arraySize}%`;
      bar.setAttribute("data-value", value);
      bar.setAttribute("data-index", index);
      barsContainer.appendChild(bar);
    });
  }

  // Statistikani yangilash
  function updateStatsDisplay() {
    document.getElementById("swaps-count").textContent = swaps;
    document.getElementById("comparisons-count").textContent = comparisons;
  }

  // Sorting tugmalari
  document.getElementById("gen").addEventListener("click", generateArray);

  document.getElementById("run-bubble").addEventListener("click", () => {
    if (!isSorting) bubbleSort();
  });

  document.getElementById("run-selection").addEventListener("click", () => {
    if (!isSorting) selectionSort();
  });

  document.getElementById("run-insertion").addEventListener("click", () => {
    if (!isSorting) insertionSort();
  });

  // Range inputlarni boshqarish
  document.getElementById("array-size").addEventListener("input", (e) => {
    arraySize = parseInt(e.target.value);
    document.getElementById("size-value").textContent = arraySize;
    generateArray();
  });

  document.getElementById("speed").addEventListener("input", (e) => {
    speed = 510 - parseInt(e.target.value);
    const speedText = speed > 400 ? "Sekin" : speed > 200 ? "O'rta" : "Tez";
    document.getElementById("speed-value").textContent = speedText;
  });

  // Bubble Sort algoritmi
  async function bubbleSort() {
    isSorting = true;
    swaps = 0;
    comparisons = 0;

    const bars = document.querySelectorAll(".bar");
    const n = array.length;

    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < n - i - 1; j++) {
        // Taqqoslashni ko'rsatish
        bars[j].classList.add("comparing");
        bars[j + 1].classList.add("comparing");

        comparisons++;
        updateStatsDisplay();

        await sleep(speed);

        if (array[j] > array[j + 1]) {
          // Almashtirishni ko'rsatish
          bars[j].classList.add("swapping");
          bars[j + 1].classList.add("swapping");

          await sleep(speed);

          // Massivni almashtirish
          [array[j], array[j + 1]] = [array[j + 1], array[j]];
          swaps++;

          // Bar elementlarini yangilash
          renderBars();

          await sleep(speed);
        }

        // Taqqoslash va almashtirish klasslarini olib tashlash
        bars[j].classList.remove("comparing", "swapping");
        bars[j + 1].classList.remove("comparing", "swapping");
      }

      // Tartiblangan elementni ko'rsatish
      bars[n - i - 1].classList.add("sorted");
    }

    // Birinchi elementni ham tartiblangan qilish
    document.querySelector(".bar").classList.add("sorted");

    isSorting = false;
    showGameStatus("Tartiblash yakunlandi!", "success");
  }

  // Selection Sort algoritmi
  async function selectionSort() {
    isSorting = true;
    swaps = 0;
    comparisons = 0;

    const bars = document.querySelectorAll(".bar");
    const n = array.length;

    for (let i = 0; i < n - 1; i++) {
      let minIdx = i;
      bars[i].classList.add("comparing");

      for (let j = i + 1; j < n; j++) {
        bars[j].classList.add("comparing");
        comparisons++;
        updateStatsDisplay();

        await sleep(speed / 2);

        if (array[j] < array[minIdx]) {
          bars[minIdx].classList.remove("comparing");
          minIdx = j;
          bars[minIdx].classList.add("comparing");
        }

        await sleep(speed / 2);
        bars[j].classList.remove("comparing");
      }

      if (minIdx !== i) {
        bars[i].classList.add("swapping");
        bars[minIdx].classList.add("swapping");

        await sleep(speed);

        [array[i], array[minIdx]] = [array[minIdx], array[i]];
        swaps++;
        renderBars();

        await sleep(speed);
      }

      bars[i].classList.add("sorted");
      bars[i].classList.remove("comparing", "swapping");
      if (minIdx !== i) {
        bars[minIdx].classList.remove("comparing", "swapping");
      }
    }

    bars[n - 1].classList.add("sorted");
    isSorting = false;
    showGameStatus("Tartiblash yakunlandi!", "success");
  }

  // Insertion Sort algoritmi
  async function insertionSort() {
    isSorting = true;
    swaps = 0;
    comparisons = 0;

    const bars = document.querySelectorAll(".bar");
    const n = array.length;

    for (let i = 1; i < n; i++) {
      let key = array[i];
      let j = i - 1;

      bars[i].classList.add("comparing");

      while (j >= 0 && array[j] > key) {
        comparisons++;
        updateStatsDisplay();

        bars[j].classList.add("comparing");
        await sleep(speed / 2);

        array[j + 1] = array[j];
        swaps++;

        bars[j].classList.add("swapping");
        await sleep(speed / 2);

        bars[j].classList.remove("comparing", "swapping");
        j--;
      }

      array[j + 1] = key;
      renderBars();

      bars[i].classList.remove("comparing");
      bars[j + 1].classList.add("sorted");

      await sleep(speed);
    }

    // Barcha elementlarni tartiblangan deb belgilash
    document.querySelectorAll(".bar").forEach((bar) => {
      bar.classList.add("sorted");
    });

    isSorting = false;
    showGameStatus("Tartiblash yakunlandi!", "success");
  }

  // Kutish funksiyasi
  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  // O'yin holatini ko'rsatish
  function showGameStatus(message, type) {
    const statusDiv = document.getElementById("sort-status");
    statusDiv.textContent = message;
    statusDiv.className = `game-status ${type}`;

    setTimeout(() => {
      statusDiv.textContent = "";
      statusDiv.className = "game-status";
    }, 3000);
  }

  // 11. O'YINLAR: BINARY BUILDER
  let binaryScore = 0;
  const bitsContainer = document.getElementById("bits");

  // Bitlarni yaratish
  function createBits() {
    bitsContainer.innerHTML = "";
    for (let i = 7; i >= 0; i--) {
      const bit = document.createElement("div");
      bit.className = "bit";
      bit.textContent = "0";
      bit.setAttribute("data-value", 0);
      bit.setAttribute("data-power", i);
      bit.addEventListener("click", () => toggleBit(bit));
      bitsContainer.appendChild(bit);
    }
    updateBinary();
  }

  // Bitni almashtirish
  function toggleBit(bit) {
    const currentValue = parseInt(bit.getAttribute("data-value"));
    const newValue = currentValue === 0 ? 1 : 0;

    bit.setAttribute("data-value", newValue);
    bit.textContent = newValue;
    bit.classList.toggle("active", newValue === 1);

    updateBinary();
  }

  // Ikkilik sonni yangilash
  function updateBinary() {
    let binary = "";
    let decimal = 0;

    document.querySelectorAll(".bit").forEach((bit, index) => {
      const value = parseInt(bit.getAttribute("data-value"));
      const power = parseInt(bit.getAttribute("data-power"));
      binary = value + binary;
      decimal += value * Math.pow(2, power);
    });

    document.getElementById("bin-result").textContent = binary.padStart(8, "0");
    document.getElementById("dec").value = decimal;
  }

  // O'nlikdan ikkilikga o'tkazish
  document.getElementById("to-bin").addEventListener("click", () => {
    const decimal = parseInt(document.getElementById("dec").value);
    if (isNaN(decimal) || decimal < 0 || decimal > 255) {
      alert("Iltimos, 0 dan 255 gacha son kiriting.");
      return;
    }

    const binary = decimal.toString(2).padStart(8, "0");
    document.getElementById("bin-result").textContent = binary;

    // Bitlarni yangilash
    document.querySelectorAll(".bit").forEach((bit, index) => {
      const bitValue = binary[7 - index];
      bit.setAttribute("data-value", bitValue);
      bit.textContent = bitValue;
      bit.classList.toggle("active", bitValue === "1");
    });

    binaryScore += 5;
    document.getElementById("binary-score").textContent = binaryScore;
  });

  // Nusxa olish
  document.getElementById("copy-binary").addEventListener("click", () => {
    const binaryText = document.getElementById("bin-result").textContent;
    navigator.clipboard.writeText(binaryText).then(() => {
      showNotification("Ikkilik son nusxalandi!");
    });
  });

  // Amaliyot qismi
  let currentPracticeNumber = 42;
  const practiceBitsContainer = document.getElementById("practice-bits");

  function generatePractice() {
    currentPracticeNumber = Math.floor(Math.random() * 256);
    document.getElementById("practice-number").textContent =
      currentPracticeNumber;

    practiceBitsContainer.innerHTML = "";
    for (let i = 7; i >= 0; i--) {
      const bit = document.createElement("div");
      bit.className = "practice-bit";
      bit.textContent = "_";
      bit.setAttribute("data-index", i);
      bit.addEventListener("click", () => fillPracticeBit(bit));
      practiceBitsContainer.appendChild(bit);
    }

    document.getElementById("practice-result").textContent = "";
  }

  function fillPracticeBit(bit) {
    const currentValue = bit.textContent;
    const newValue =
      currentValue === "_" ? "1" : currentValue === "1" ? "0" : "_";
    bit.textContent = newValue;
  }

  // Amaliyotni tekshirish
  document.getElementById("check-practice").addEventListener("click", () => {
    let userBinary = "";
    document.querySelectorAll(".practice-bit").forEach((bit) => {
      userBinary = (bit.textContent === "1" ? "1" : "0") + userBinary;
    });

    const correctBinary = currentPracticeNumber.toString(2).padStart(8, "0");

    if (userBinary === correctBinary) {
      document.getElementById("practice-result").textContent = "To'g'ri!";
      document.getElementById("practice-result").style.color = "var(--success)";
      binaryScore += 10;
      document.getElementById("binary-score").textContent = binaryScore;
      showNotification("+10 ball!");
      setTimeout(generatePractice, 1000);
    } else {
      document.getElementById(
        "practice-result"
      ).textContent = `Noto'g'ri. To'g'ri javob: ${correctBinary}`;
      document.getElementById("practice-result").style.color = "var(--danger)";
    }
  });

  // 12. O'YINLAR: LABIRINT
  let mazeSize = 11;
  let maze = [];
  let start = null;
  let end = null;
  let path = [];
  let steps = 0;

  // Labirintni yaratish
  document.getElementById("gen-maze").addEventListener("click", generateMaze);
  document.getElementById("solve-maze").addEventListener("click", solveMaze);
  document.getElementById("reset-maze").addEventListener("click", resetMaze);

  document.getElementById("maze-size").addEventListener("change", (e) => {
    mazeSize = parseInt(e.target.value);
    generateMaze();
  });

  function generateMaze() {
    // Oddiy labirint yaratish
    maze = [];
    steps = 0;
    document.getElementById("maze-steps").textContent = steps;

    for (let i = 0; i < mazeSize; i++) {
      maze[i] = [];
      for (let j = 0; j < mazeSize; j++) {
        // Chetlar devor, ichkarisi yo'l
        maze[i][j] =
          i === 0 || i === mazeSize - 1 || j === 0 || j === mazeSize - 1
            ? 1
            : 0;
      }
    }

    // Ba'zi devorlar qo'shish
    for (let i = 0; i < mazeSize * 2; i++) {
      const x = Math.floor(Math.random() * (mazeSize - 2)) + 1;
      const y = Math.floor(Math.random() * (mazeSize - 2)) + 1;
      maze[x][y] = 1;
    }

    // Boshlang'ich va yakuniy nuqtalar
    start = { x: 1, y: 1 };
    end = { x: mazeSize - 2, y: mazeSize - 2 };
    maze[start.x][start.y] = 0;
    maze[end.x][end.y] = 0;

    path = [];
    renderMaze();
  }

  function renderMaze() {
    const mazeContainer = document.getElementById("maze");
    mazeContainer.innerHTML = "";

    mazeContainer.style.gridTemplateColumns = `repeat(${mazeSize}, 30px)`;

    for (let i = 0; i < mazeSize; i++) {
      for (let j = 0; j < mazeSize; j++) {
        const cell = document.createElement("div");
        cell.className = "cell";

        if (maze[i][j] === 1) {
          cell.classList.add("wall");
        }

        if (i === start.x && j === start.y) {
          cell.classList.add("start");
          cell.innerHTML = '<i class="fas fa-play"></i>';
        }

        if (i === end.x && j === end.y) {
          cell.classList.add("end");
          cell.innerHTML = '<i class="fas fa-flag-checkered"></i>';
        }

        // Yo'l ko'rsatish
        if (path.some((p) => p.x === i && p.y === j)) {
          cell.classList.add("path");
        }

        mazeContainer.appendChild(cell);
      }
    }
  }

  async function solveMaze() {
    // BFS algoritmi
    const queue = [{ x: start.x, y: start.y, path: [] }];
    const visited = new Set();
    visited.add(`${start.x},${start.y}`);

    const directions = [
      { dx: 1, dy: 0 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 },
    ];

    while (queue.length > 0) {
      const current = queue.shift();
      steps++;
      document.getElementById("maze-steps").textContent = steps;

      // Animatsiya
      if (
        !(current.x === start.x && current.y === start.y) &&
        !(current.x === end.x && current.y === end.y)
      ) {
        const cell = document.querySelector(
          `.cell:nth-child(${current.x * mazeSize + current.y + 1})`
        );
        if (cell) cell.classList.add("visited");
        await sleep(50);
      }

      // Yakuniy nuqtaga yetib borish
      if (current.x === end.x && current.y === end.y) {
        path = current.path;
        renderMaze();
        document.getElementById(
          "maze-msg"
        ).textContent = `Yo'l topildi! ${steps} qadamda.`;
        document.getElementById("maze-msg").style.color = "var(--success)";
        return;
      }

      // Qo'shnilarni tekshirish
      for (const dir of directions) {
        const newX = current.x + dir.dx;
        const newY = current.y + dir.dy;

        if (
          newX >= 0 &&
          newX < mazeSize &&
          newY >= 0 &&
          newY < mazeSize &&
          maze[newX][newY] === 0 &&
          !visited.has(`${newX},${newY}`)
        ) {
          visited.add(`${newX},${newY}`);
          queue.push({
            x: newX,
            y: newY,
            path: [...current.path, { x: newX, y: newY }],
          });
        }
      }
    }

    document.getElementById("maze-msg").textContent = "Yo'l topilmadi!";
    document.getElementById("maze-msg").style.color = "var(--danger)";
  }

  function resetMaze() {
    path = [];
    steps = 0;
    document.getElementById("maze-steps").textContent = steps;
    document.getElementById("maze-msg").textContent = "";
    renderMaze();
  }

  // 13. O'YINLAR: DEBUGGING
  document.getElementById("debug-check").addEventListener("click", () => {
    const selectedOptions = Array.from(
      document.querySelectorAll('input[name="debug"]:checked')
    ).map((input) => input.value);

    const correctOptions = ["index", "init", "return"];
    const isCorrect =
      JSON.stringify(selectedOptions.sort()) ===
      JSON.stringify(correctOptions.sort());

    if (isCorrect) {
      showResult(
        "To'g'ri! Barcha xatolarni topdingiz.",
        "success",
        document.getElementById("debug-res")
      );
      updateStats("exercise");
    } else {
      showResult(
        "To'liq emas. Barcha xatolarni topishga harakat qiling.",
        "error",
        document.getElementById("debug-res")
      );
    }
  });

  document.getElementById("debug-solution").addEventListener("click", () => {
    const solutionBox = document.getElementById("solution-box");
    solutionBox.classList.toggle("hidden");
  });

  document.getElementById("next-debug").addEventListener("click", () => {
    // Yangi debugging vazifasi yaratish
    showNotification("Yangi vazifa tez orada qo'shiladi!");
  });

  // 14. LEADERBOARD
  let leaders = JSON.parse(localStorage.getItem("algo-leaders")) || [
    { name: "Ali", score: 950, exercises: 25, level: 5, date: "2025-01-15" },
    { name: "Hasan", score: 850, exercises: 22, level: 4, date: "2025-01-14" },
    { name: "Olim", score: 720, exercises: 18, level: 3, date: "2025-01-13" },
    { name: "Zuhra", score: 680, exercises: 17, level: 3, date: "2025-01-12" },
    { name: "Bekzod", score: 550, exercises: 14, level: 2, date: "2025-01-11" },
  ];

  function renderLeaderboard(filter = "all") {
    const leadersBody = document.getElementById("leaders");
    leadersBody.innerHTML = "";

    let filteredLeaders = [...leaders];

    if (filter === "today") {
      const today = new Date().toISOString().split("T")[0];
      filteredLeaders = leaders.filter((l) => l.date === today);
    } else if (filter === "week") {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      filteredLeaders = leaders.filter((l) => new Date(l.date) >= weekAgo);
    }

    // Ballar bo'yicha tartiblash
    filteredLeaders.sort((a, b) => b.score - a.score);

    filteredLeaders.forEach((leader, index) => {
      const row = document.createElement("tr");
      if (leader.name === localStorage.getItem("algo-player-name")) {
        row.classList.add("current-user");
      }

      let medal = "";
      if (index === 0) medal = "🥇";
      else if (index === 1) medal = "🥈";
      else if (index === 2) medal = "🥉";

      row.innerHTML = `
        <td><strong>${index + 1}</strong> ${medal}</td>
        <td>${leader.name}</td>
        <td>${leader.score}</td>
        <td>${leader.exercises}</td>
        <td>${leader.level}</td>
        <td>${leader.date}</td>
      `;

      leadersBody.appendChild(row);
    });
  }

  // Filter tugmalari
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document
        .querySelectorAll(".filter-btn")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderLeaderboard(btn.dataset.filter);
    });
  });

  // Natija qo'shish
  document.getElementById("submit-score").addEventListener("click", () => {
    const name = document.getElementById("player-name").value.trim();
    const score = parseInt(document.getElementById("player-score").value);

    if (!name || isNaN(score) || score < 0 || score > 1000) {
      alert("Iltimos, to'g'ri ma'lumot kiriting!");
      return;
    }

    const today = new Date().toISOString().split("T")[0];
    const stats = JSON.parse(localStorage.getItem("algo-stats")) || {
      played: 0,
      level: 1,
    };

    leaders.push({
      name,
      score,
      exercises: stats.played,
      level: stats.level,
      date: today,
    });

    // Saqlash
    localStorage.setItem("algo-leaders", JSON.stringify(leaders));
    localStorage.setItem("algo-player-name", name);

    // Yangilash
    renderLeaderboard();
    document.getElementById("player-name").value = "";
    document.getElementById("player-score").value = "";

    showNotification("Natijangiz qo'shildi!");
  });

  // Leaderboard tozalash
  document.getElementById("clear-leaders").addEventListener("click", () => {
    if (confirm("Barcha natijalarni o'chirishni tasdiqlaysizmi?")) {
      leaders = [];
      localStorage.removeItem("algo-leaders");
      renderLeaderboard();
    }
  });

  // 15. CONTACT FORM
  document.getElementById("contact-form").addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("contact-name").value;
    const email = document.getElementById("contact-email").value;
    const subject = document.getElementById("contact-subject").value;
    const message = document.getElementById("contact-msg").value;

    // Demo: Ma'lumotlarni saqlash
    const contactData = {
      name,
      email,
      subject,
      message,
      timestamp: new Date().toISOString(),
    };

    // LocalStorage ga saqlash
    const contacts = JSON.parse(localStorage.getItem("algo-contacts")) || [];
    contacts.push(contactData);
    localStorage.setItem("algo-contacts", JSON.stringify(contacts));

    // Formani tozalash
    e.target.reset();

    // Xabarni ko'rsatish
    const resultDiv = document.getElementById("contact-result");
    resultDiv.textContent = "Xabaringiz yuborildi! Tez orada aloqaga chiqamiz.";
    resultDiv.className = "form-result success";

    setTimeout(() => {
      resultDiv.textContent = "";
      resultDiv.className = "form-result";
    }, 5000);
  });

  // 16. YORDAMCHI FUNKSIYALAR
  function showResult(message, type, element = null) {
    const resultDiv = element || document.getElementById("ex-result");
    resultDiv.textContent = message;
    resultDiv.className = `ex-result ${type}`;

    // Avtomatik yashirish
    if (type === "success") {
      setTimeout(() => {
        resultDiv.textContent = "";
        resultDiv.className = "ex-result";
      }, 3000);
    }
  }

  function showNotification(message) {
    // Oddiy notification yaratish
    const notification = document.createElement("div");
    notification.className = "notification";
    notification.textContent = message;
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: var(--primary);
      color: white;
      padding: 1rem 1.5rem;
      border-radius: var(--radius);
      z-index: 1000;
      animation: slideIn 0.3s ease;
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
      notification.style.animation = "slideOut 0.3s ease";
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }

  // CSS animation qo'shish
  const style = document.createElement("style");
  style.textContent = `
    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
      from { transform: translateX(0); opacity: 1; }
      to { transform: translateX(100%); opacity: 0; }
    }
  `;
  document.head.appendChild(style);

  // 17. Dasturni ishga tushirish
  generateArray();
  createBits();
  generateMaze();
  generatePractice();
  renderLeaderboard();

  // Darslar tafsilotlari
  document.querySelectorAll(".lesson-details-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const lessonCard = btn.closest(".lesson-card");
      const lessonNum = lessonCard.dataset.lesson;
      showNotification(`Dars ${lessonNum} tafsilotlari tez orada qo'shiladi!`);
    });
  });
});
