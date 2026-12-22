// ===== AlgoViz Pro: Core Engine =====

class AlgoViz {
    constructor() {
        this.array = [];
        this.isRunning = false;
        this.speed = 5;
        this.currentCategory = 'search';
        this.currentAlgo = 'linear';
        this.comparisons = 0;
        this.swaps = 0;
        this.startTime = null;
        this.timerInterval = null;
        this.elapsedTime = 0;

        this.initDOM();
        this.initEvents();
        this.generateRandomArray();
        this.updateAlgoInfo();
    }

    initDOM() {
        // Shared
        this.container = document.getElementById('arrayContainer');
        this.logContainer = document.getElementById('logContainer');
        this.codeDisplay = document.getElementById('codeDisplay');
        this.startBtn = document.getElementById('startBtn');
        this.speedSlider = document.getElementById('speedSlider');
        this.speedLabel = document.getElementById('speedLabel'); // Wait, ID check. I used speedVal in HTML.
        this.speedVal = document.getElementById('speedVal');

        // Inputs
        this.sizeInput = document.getElementById('arraySizeInput');
        this.valInput = document.getElementById('valueInput');
        this.targetInput = document.getElementById('targetInput');
        // Stats
        this.compCountEl = document.getElementById('compCount');
        this.swapCountEl = document.getElementById('swapCount');
        this.timeCountEl = document.getElementById('timeCount');

        // Tabs & Lists
        this.catTabs = document.querySelectorAll('.cat-tab');
        this.searchList = document.getElementById('searchList');
        this.sortList = document.getElementById('sortList');
        this.algoItems = document.querySelectorAll('.algo-item');
        this.searchBox = document.getElementById('searchBox');

        // Info
        this.currentAlgoName = document.getElementById('currentAlgoName');
        this.currentAlgoDesc = document.getElementById('currentAlgoDesc');
    }

    initEvents() {
        // Controls
        document.getElementById('generateBtn').onclick = () => this.generateRandomArray();
        document.getElementById('addBtn').onclick = () => this.addValue();
        document.getElementById('deleteBtn').onclick = () => this.deleteValueAt();
        document.getElementById('shuffleBtn').onclick = () => this.shuffle();
        document.getElementById('clearBtn').onclick = () => this.clear();
        document.getElementById('clearLog').onclick = () => { this.logContainer.innerHTML = ''; };

        this.speedSlider.oninput = (e) => {
            this.speed = e.target.value;
            this.speedVal.innerText = `${this.speed}x`;
        };

        this.startBtn.onclick = () => this.run();

        // Tabs
        this.catTabs.forEach(tab => {
            tab.onclick = () => {
                this.catTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                this.currentCategory = tab.dataset.category;

                if (this.currentCategory === 'sort') {
                    this.searchList.classList.add('hidden');
                    this.sortList.classList.remove('hidden');
                    this.searchBox.classList.add('hidden');
                    this.currentAlgo = 'bubble';
                } else {
                    this.searchList.classList.remove('hidden');
                    this.sortList.classList.add('hidden');
                    this.searchBox.classList.remove('hidden');
                    this.currentAlgo = 'linear';
                }

                // Update active state in sidebar
                this.algoItems.forEach(i => i.classList.toggle('active', i.dataset.algo === this.currentAlgo));
                this.updateAlgoInfo();
            };
        });

        // Algo Items
        this.algoItems.forEach(item => {
            item.onclick = () => {
                this.algoItems.forEach(i => i.classList.remove('active'));
                item.classList.add('active');
                this.currentAlgo = item.dataset.algo;
                this.updateAlgoInfo();
            };
        });

        // Theme
        document.getElementById('themeToggle').onclick = () => {
            const theme = document.body.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            document.body.setAttribute('data-theme', theme);
        };
    }

    // --- State & UI Updates ---

    updateAlgoInfo() {
        const info = this.getAlgoMetadata(this.currentAlgo);
        this.currentAlgoName.innerText = info.name;
        this.currentAlgoDesc.innerText = info.desc;
        this.codeDisplay.innerText = info.code;
    }

    render() {
        if (this.array.length === 0) {
            this.container.innerHTML = '<div class="empty-state"><p>Array is empty</p></div>';
            return;
        }

        const maxVal = Math.max(...this.array, 1);
        this.container.innerHTML = this.array.map((val, idx) => `
            <div class="array-bar" data-index="${idx}">
                <div class="bar" style="height: ${(val / maxVal) * 350 + 10}px"></div>
                <span class="bar-val">${val}</span>
            </div>
        `).join('');
    }

    log(msg, type = 'info') {
        const item = document.createElement('div');
        item.className = `log - item ${type}`;
        item.innerText = `[${new Date().toLocaleTimeString()}]${msg}`;
        this.logContainer.prepend(item);
    }

    updateStats() {
        this.compCountEl.innerText = this.comparisons;
        this.swapCountEl.innerText = this.swaps;
        this.timeCountEl.innerText = this.elapsedTime.toFixed(1) + 's';
    }

    resetStats() {
        this.comparisons = 0;
        this.swaps = 0;
        this.elapsedTime = 0;
        this.stopTimer();
        this.updateStats();
    }

    startTimer() {
        this.startTime = Date.now();
        this.timerInterval = setInterval(() => {
            this.elapsedTime = (Date.now() - this.startTime) / 1000;
            this.updateStats();
        }, 100);
    }

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    // --- Array Operations ---

    generateRandomArray() {
        if (this.isRunning) return;
        const size = parseInt(this.sizeInput.value) || 15;
        this.array = Array.from({ length: size }, () => Math.floor(Math.random() * 90) + 10);
        this.render();
        this.resetStats();
        this.log(`Generated random array of size ${size}`);
    }

    addValue() {
        if (this.isRunning) return;
        const val = parseInt(this.valInput.value);
        if (isNaN(val) || val < 0 || val > 99) return this.toast('Invalid value (0-99)', 'error');
        if (this.array.length >= 50) return this.toast('Max 50 elements', 'warn');
        this.array.push(val);
        this.render();
        this.valInput.value = '';
    }

    deleteValueAt() {
        if (this.isRunning) return;
        const idx = parseInt(this.deleteIdx.value);
        if (isNaN(idx) || idx < 0 || idx >= this.array.length) return this.toast('Invalid index', 'error');
        this.array.splice(idx, 1);
        this.render();
        this.deleteIdx.value = '';
    }

    shuffle() {
        if (this.isRunning) return;
        for (let i = this.array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.array[i], this.array[j]] = [this.array[j], this.array[i]];
        }
        this.render();
        this.log('Shuffled array');
    }

    clear() {
        if (this.isRunning) return;
        this.array = [];
        this.render();
        this.resetStats();
        this.log('Cleared array');
    }

    // --- Visualization Utilities ---

    async wait() {
        const ms = 600 - (this.speed * 55);
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    getBars() {
        return document.querySelectorAll('.bar');
    }

    highlight(indices, state) {
        const bars = this.getBars();
        indices.forEach(idx => {
            if (bars[idx]) {
                bars[idx].className = `bar ${state}`;
            }
        });
    }

    unhighlight(indices) {
        const bars = this.getBars();
        indices.forEach(idx => {
            if (bars[idx]) {
                bars[idx].classList.remove('comparing', 'success');
            }
        });
    }

    async swapBars(i, j) {
        this.swaps++;
        this.updateStats();
        [this.array[i], this.array[j]] = [this.array[j], this.array[i]];
        this.render(); // Simple strategy: re-render. For high-end, we'd use CSS transforms.
        this.highlight([i, j], 'comparing');
        await this.wait();
    }

    toast(msg, type = 'info') {
        const container = document.getElementById('toastContainer');
        const t = document.createElement('div');
        t.className = `toast ${type}`;
        t.innerText = msg;
        container.appendChild(t);
        setTimeout(() => t.remove(), 3000);
    }

    // --- Run Dispatcher ---

    async run() {
        if (this.isRunning) return;
        if (this.array.length === 0) return this.toast('Array is empty', 'error');

        this.isRunning = true;
        this.startBtn.disabled = true;
        this.resetStats();
        this.startTimer();
        this.log(`Started ${this.currentAlgo}`);

        try {
            if (this.currentCategory === 'search') {
                const target = parseInt(this.targetInput.value);
                if (isNaN(target)) {
                    this.toast('Please enter a target value', 'error');
                } else {
                    await this.runSearch(target);
                }
            } else {
                await this.runSort();
            }
        } catch (e) {
            console.error(e);
        }

        this.stopTimer();
        this.isRunning = false;
        this.startBtn.disabled = false;
        this.log(`${this.currentAlgo} completed in ${this.elapsedTime.toFixed(2)}s`);
    }

    async runSearch(target) {
        switch (this.currentAlgo) {
            case 'linear': await this.linearSearch(target); break;
            case 'binary': await this.binarySearch(target); break;
            case 'jump': await this.jumpSearch(target); break;
            case 'exponential': await this.exponentialSearch(target); break;
            case 'interpolation': await this.interpolationSearch(target); break;
        }
    }

    // --- Search Algos ---

    async linearSearch(x) {
        for (let i = 0; i < this.array.length; i++) {
            this.highlight([i], 'comparing');
            this.comparisons++;
            this.updateStats();
            await this.wait();
            if (this.array[i] === x) {
                this.highlight([i], 'success');
                this.log(`Found ${x} at index ${i}`, 'success');
                return i;
            }
            this.unhighlight([i]);
        }
        this.log(`${x} not found`, 'warn');
        this.toast('Not Found', 'info');
        return -1;
    }

    async binarySearch(x) {
        await this.ensureSorted();
        let l = 0, r = this.array.length - 1;
        while (l <= r) {
            let m = Math.floor((l + r) / 2);
            this.highlight([m], 'comparing');
            this.comparisons++;
            this.updateStats();
            await this.wait();
            if (this.array[m] === x) {
                this.highlight([m], 'success');
                this.log(`Found ${x} at index ${m}`, 'success');
                return m;
            }
            this.unhighlight([m]);
            if (this.array[m] < x) l = m + 1;
            else r = m - 1;
        }
        this.log(`${x} not found`, 'warn');
        return -1;
    }

    async jumpSearch(x) {
        await this.ensureSorted();
        const n = this.array.length;
        let step = Math.floor(Math.sqrt(n));
        let prev = 0;

        while (this.array[Math.min(step, n) - 1] < x) {
            const idx = Math.min(step, n) - 1;
            this.highlight([idx], 'comparing');
            this.comparisons++;
            this.updateStats();
            await this.wait();
            this.unhighlight([idx]);
            prev = step;
            step += Math.floor(Math.sqrt(n));
            if (prev >= n) {
                this.log(`${x} not found`, 'warn');
                return -1;
            }
        }

        for (let i = prev; i < Math.min(step, n); i++) {
            this.highlight([i], 'comparing');
            this.comparisons++;
            this.updateStats();
            await this.wait();
            if (this.array[i] === x) {
                this.highlight([i], 'success');
                this.log(`Found ${x} at index ${i}`, 'success');
                return i;
            }
            this.unhighlight([i]);
        }
        this.log(`${x} not found`, 'warn');
        return -1;
    }

    async exponentialSearch(x) {
        await this.ensureSorted();
        if (this.array[0] === x) {
            this.highlight([0], 'success');
            return 0;
        }
        let i = 1;
        while (i < this.array.length && this.array[i] <= x) {
            this.highlight([i], 'comparing');
            this.comparisons++;
            this.updateStats();
            await this.wait();
            this.unhighlight([i]);
            i *= 2;
        }
        return this.binarySearchRange(x, i / 2, Math.min(i, this.array.length - 1));
    }

    async interpolationSearch(x) {
        await this.ensureSorted();
        let lo = 0, hi = this.array.length - 1;
        while (lo <= hi && x >= this.array[lo] && x <= this.array[hi]) {
            if (lo === hi) {
                if (this.array[lo] === x) {
                    this.highlight([lo], 'success');
                    return lo;
                }
                return -1;
            }
            let pos = lo + Math.floor(((hi - lo) / (this.array[hi] - this.array[lo])) * (x - this.array[lo]));
            this.highlight([pos], 'comparing');
            this.comparisons++;
            this.updateStats();
            await this.wait();
            if (this.array[pos] === x) {
                this.highlight([pos], 'success');
                this.log(`Found ${x} at index ${pos}`, 'success');
                return pos;
            }
            this.unhighlight([pos]);
            if (this.array[pos] < x) lo = pos + 1;
            else hi = pos - 1;
        }
        this.log(`${x} not found`, 'warn');
        return -1;
    }

    async binarySearchRange(x, l, r) {
        while (l <= r) {
            let m = Math.floor((l + r) / 2);
            this.highlight([m], 'comparing');
            this.comparisons++;
            this.updateStats();
            await this.wait();
            if (this.array[m] === x) {
                this.highlight([m], 'success');
                return m;
            }
            this.unhighlight([m]);
            if (this.array[m] < x) l = m + 1;
            else r = m - 1;
        }
        return -1;
    }

    async ensureSorted() {
        const isSorted = this.array.every((v, i, a) => !i || a[i - 1] <= v);
        if (!isSorted) {
            this.toast('Sorting array for binary-style search...', 'info');
            this.array.sort((a, b) => a - b);
            this.render();
            await this.wait();
        }
    }

    async runSort() {
        const n = this.array.length;
        switch (this.currentAlgo) {
            case 'bubble': await this.bubbleSort(); break;
            case 'selection': await this.selectionSort(); break;
            case 'insertion': await this.insertionSort(); break;
            case 'shell': await this.shellSort(); break;
            case 'quick': await this.quickSort(0, n - 1); break;
            case 'merge': await this.mergeSort(0, n - 1); break;
            case 'heap': await this.heapSort(); break;
        }
        this.highlight(Array.from({ length: n }, (_, i) => i), 'success');
    }

    // --- Sort Algos ---

    async bubbleSort() {
        const n = this.array.length;
        for (let i = 0; i < n - 1; i++) {
            for (let j = 0; j < n - i - 1; j++) {
                this.highlight([j, j + 1], 'comparing');
                this.comparisons++;
                this.updateStats();
                await this.wait();
                if (this.array[j] > this.array[j + 1]) {
                    await this.swapBars(j, j + 1);
                }
                this.unhighlight([j, j + 1]);
            }
        }
    }

    async selectionSort() {
        const n = this.array.length;
        for (let i = 0; i < n - 1; i++) {
            let min = i;
            this.highlight([i], 'comparing');
            for (let j = i + 1; j < n; j++) {
                this.highlight([j], 'comparing');
                this.comparisons++;
                this.updateStats();
                await this.wait();
                if (this.array[j] < this.array[min]) {
                    this.unhighlight([min]);
                    min = j;
                    this.highlight([min], 'comparing');
                } else {
                    this.unhighlight([j]);
                }
            }
            if (min !== i) {
                await this.swapBars(i, min);
            }
            this.unhighlight([i, min]);
        }
    }

    async insertionSort() {
        const n = this.array.length;
        for (let i = 1; i < n; i++) {
            let key = this.array[i];
            let j = i - 1;
            this.highlight([i], 'comparing');
            await this.wait();
            while (j >= 0 && this.array[j] > key) {
                this.highlight([j], 'comparing');
                this.comparisons++;
                this.updateStats();
                await this.wait();
                this.array[j + 1] = this.array[j];
                this.swaps++;
                this.updateStats();
                this.render();
                this.unhighlight([j]);
                j--;
            }
            this.array[j + 1] = key;
            this.render();
            this.unhighlight([i]);
        }
    }

    async shellSort() {
        const n = this.array.length;
        for (let gap = Math.floor(n / 2); gap > 0; gap = Math.floor(gap / 2)) {
            for (let i = gap; i < n; i++) {
                let temp = this.array[i];
                let j = i;
                this.highlight([i], 'comparing');
                await this.wait();

                while (j >= gap && this.array[j - gap] > temp) {
                    this.highlight([j - gap], 'comparing');
                    this.comparisons++;
                    this.updateStats();
                    this.array[j] = this.array[j - gap];
                    this.swaps++;
                    this.updateStats();
                    this.render();
                    await this.wait();
                    this.unhighlight([j - gap]);
                    j -= gap;
                }
                this.array[j] = temp;
                this.render();
                this.unhighlight([i]);
            }
        }
    }

    async quickSort(l, r) {
        if (l < r) {
            let pi = await this.partition(l, r);
            await this.quickSort(l, pi - 1);
            await this.quickSort(pi + 1, r);
        }
    }

    async partition(l, r) {
        let pivot = this.array[r];
        this.highlight([r], 'comparing');
        let i = l - 1;
        for (let j = l; j < r; j++) {
            this.highlight([j], 'comparing');
            this.comparisons++;
            this.updateStats();
            await this.wait();
            if (this.array[j] < pivot) {
                i++;
                await this.swapBars(i, j);
            }
            this.unhighlight([j]);
        }
        await this.swapBars(i + 1, r);
        this.unhighlight([r]);
        return i + 1;
    }

    async mergeSort(l, r) {
        if (l < r) {
            let m = Math.floor((l + r) / 2);
            await this.mergeSort(l, m);
            await this.mergeSort(m + 1, r);
            await this.merge(l, m, r);
        }
    }

    async merge(l, m, r) {
        let n1 = m - l + 1;
        let n2 = r - m;
        let L = this.array.slice(l, m + 1);
        let R = this.array.slice(m + 1, r + 1);
        let i = 0, j = 0, k = l;
        while (i < n1 && j < n2) {
            this.comparisons++;
            this.updateStats();
            if (L[i] <= R[j]) {
                this.array[k] = L[i];
                i++;
            } else {
                this.array[k] = R[j];
                j++;
            }
            this.swaps++;
            this.updateStats();
            this.render();
            this.highlight([k], 'comparing');
            await this.wait();
            this.unhighlight([k]);
            k++;
        }
        while (i < n1) {
            this.array[k] = L[i];
            this.render();
            this.highlight([k], 'comparing');
            await this.wait();
            this.unhighlight([k]);
            i++; k++;
        }
        while (j < n2) {
            this.array[k] = R[j];
            this.render();
            this.highlight([k], 'comparing');
            await this.wait();
            this.unhighlight([k]);
            j++; k++;
        }
    }

    async heapSort() {
        let n = this.array.length;
        for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
            await this.heapify(n, i);
        }
        for (let i = n - 1; i > 0; i--) {
            await this.swapBars(0, i);
            await this.heapify(i, 0);
        }
    }

    async heapify(n, i) {
        let largest = i;
        let l = 2 * i + 1;
        let r = 2 * i + 2;
        if (l < n) {
            this.comparisons++;
            if (this.array[l] > this.array[largest]) largest = l;
        }
        if (r < n) {
            this.comparisons++;
            if (this.array[r] > this.array[largest]) largest = r;
        }
        if (largest !== i) {
            await this.swapBars(i, largest);
            await this.heapify(n, largest);
        }
    }

    getAlgoMetadata(key) {
        const data = {
            linear: {
                name: 'Linear Search',
                desc: 'Sequentially checks each element in the array.',
                code: `function linearSearch(arr, x) { \n  for (let i = 0; i < arr.length; i++) { \n    if (arr[i] === x) return i; \n } \n  return -1; \n }`
            },
            binary: {
                name: 'Binary Search',
                desc: 'Repeatedly divides the search interval in half (Requires Sorted Array).',
                code: `function binarySearch(arr, x) { \n  let l = 0, r = arr.length - 1; \n  while (l <= r) { \n    let m = Math.floor((l + r) / 2); \n    if (arr[m] === x) return m; \n    if (arr[m] < x) l = m + 1; \n    else r = m - 1; \n } \n  return -1; \n }`
            },
            jump: {
                name: 'Jump Search',
                desc: 'Checks fewer elements by jumping ahead by fixed steps (Requires Sorted Array).',
                code: `function jumpSearch(arr, x) { \n  let n = arr.length; \n  let step = Math.sqrt(n); \n  let prev = 0; \n  while (arr[Math.min(step, n) - 1] < x) { \n    prev = step; \n    step += Math.sqrt(n); \n    if (prev >= n) return -1; \n } \n  while (arr[prev] < x) { \n    prev++; \n    if (prev == Math.min(step, n)) return -1; \n } \n  if (arr[prev] == x) return prev; \n  return -1; \n }`
            },
            exponential: {
                name: 'Exponential Search',
                desc: 'Finds range where element may exist and then performs binary search.',
                code: `function exponentialSearch(arr, x) { \n  if (arr[0] === x) return 0; \n  let i = 1; \n  while (i < n && arr[i] <= x) i *= 2; \n  return binarySearch(arr, x, i / 2, min(i, n - 1)); \n }`
            },
            interpolation: {
                name: 'Interpolation Search',
                desc: 'Estimated position based on value distribution (Requires Sorted Array).',
                code: `function interpolationSearch(arr, x) { \n  let lo = 0, hi = n - 1; \n  while (lo <= hi && x >= arr[lo] && x <= arr[hi]) { \n    let pos = lo + Math.floor(((hi - lo) / (arr[hi] - arr[lo])) * (x - arr[lo])); \n    if (arr[pos] === x) return pos; \n    if (arr[pos] < x) lo = pos + 1; \n    else hi = pos - 1; \n } \n }`
            },
            merge: {
                name: 'Merge Sort',
                desc: 'Divide and conquer algorithm that splits array into halves, sorts them and merges.',
                code: `function mergeSort(arr, l, r) { \n  if (l < r) { \n    let m = Math.floor((l + r) / 2); \n    mergeSort(arr, l, m); \n    mergeSort(arr, m + 1, r); \n    merge(arr, l, m, r); \n } \n }`
            },
            heap: {
                name: 'Heap Sort',
                desc: 'Comparison-based sorting technique based on Binary Heap data structure.',
                code: `function heapSort(arr) { \n  for (let i = n / 2 - 1; i >= 0; i--) heapify(arr, n, i); \n  for (let i = n - 1; i > 0; i--) { \n    swap(arr, 0, i); \n    heapify(arr, i, 0); \n } \n }`
            },
            shell: {
                name: 'Shell Sort',
                desc: 'Highly efficient sorting algorithm that generalizes insertion sort.',
                code: `function shellSort(arr) { \n  for (let gap = n / 2; gap > 0; gap /= 2) { \n    for (let i = gap; i < n; i++) { \n      let temp = arr[i], j; \n      for (j = i; j >= gap && arr[j - gap] > temp; j -= gap) \n        arr[j] = arr[j - gap]; \n      arr[j] = temp; \n } \n } \n }`
            },
            bubble: {
                name: 'Bubble Sort',
                desc: 'Repeatedly steps through the list, compares adjacent elements and swaps them if they are in the wrong order.',
                code: `function bubbleSort(arr) { \n  for (let i = 0; i < n - 1; i++) { \n    for (let j = 0; j < n - i - 1; j++) { \n      if (arr[j] > arr[j + 1]) { \n        swap(arr, j, j + 1); \n } \n } \n } \n }`
            },
            selection: {
                name: 'Selection Sort',
                desc: 'Repeatedly finds the minimum element and puts it at the beginning.',
                code: `function selectionSort(arr) { \n  for (let i = 0; i < n - 1; i++) { \n    let min = i; \n    for (let j = i + 1; j < n; j++) { \n      if (arr[j] < arr[min]) min = j; \n } \n    swap(arr, i, min); \n } \n }`
            },
            quick: {
                name: 'Quick Sort',
                desc: 'Picks an element as pivot and partitions the given array around the picked pivot.',
                code: `function quickSort(arr, l, r) { \n  if (l < r) { \n    let pi = partition(arr, l, r); \n    quickSort(arr, l, pi - 1); \n    quickSort(arr, pi + 1, r); \n } \n }`
            }
        };
        return data[key] || { name: key, desc: '', code: '' };
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.app = new AlgoViz();
});
