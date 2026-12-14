
document.addEventListener("DOMContentLoaded", () => {
    const habitForm = document.getElementById("habitForm");
    const habitInput = document.getElementById("habitInput");
    const habitsGrid = document.getElementById("habitsGrid");
    const emojiSelector = document.getElementById("emojiSelector");
    const resetButton = document.querySelector(".reset-link");

    
    if (!habitForm || !habitInput || !habitsGrid) {
        console.error(
            "Habitly error: Check that habitForm, habitInput and habitsGrid IDs exist in index.html."
        );
        return;
    }

    const STORAGE_KEY = "habitly_habits";

    
    const defaultHabits = [
        { id: 1, name: "Drink Water", emoji: "💧", streak: 12, completed: true },
        { id: 2, name: "Read 20 Pages", emoji: "📚", streak: 7, completed: true },
        { id: 3, name: "Morning Run", emoji: "🏃", streak: 4, completed: false },
        { id: 4, name: "Meditate", emoji: "🧘", streak: 3, completed: true },
        { id: 5, name: "Code for 1 Hour", emoji: "💻", streak: 3, completed: false }
    ];

    
    function loadHabits() {
        try {
            const savedData = localStorage.getItem(STORAGE_KEY);

            if (savedData !== null) {
                const parsedData = JSON.parse(savedData);

                if (Array.isArray(parsedData)) {
                    return parsedData;
                }
            }
        } catch (error) {
            console.error("Could not load saved habits:", error);
        }

        return defaultHabits.map(habit => ({ ...habit }));
    }

    let habits = loadHabits();
    let selectedEmoji = "💧";

    
    function saveHabits() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
        } catch (error) {
            console.error("Could not save habits:", error);
            alert("Unable to save your habits in this browser.");
        }
    }

    
    function updateStats() {
        const total = habits.length;
        const completed = habits.filter(habit => habit.completed).length;

        const bestStreak = habits.length
            ? Math.max(...habits.map(habit => habit.streak))
            : 0;

        const completionRate = total === 0
            ? 0
            : Math.round((completed / total) * 100);

        const totalElement = document.getElementById("totalHabits");
        const completedElement = document.getElementById("completedHabits");
        const bestStreakElement = document.getElementById("bestStreak");
        const rateElement = document.getElementById("completionRate");

        if (totalElement) totalElement.textContent = total;
        if (completedElement) completedElement.textContent = completed;
        if (bestStreakElement) bestStreakElement.textContent = `${bestStreak} days`;
        if (rateElement) rateElement.textContent = `${completionRate}%`;
    }


    function renderHabits() {
        habitsGrid.innerHTML = "";

        if (habits.length === 0) {
            const emptyMessage = document.createElement("p");
            emptyMessage.className = "empty-message";
            emptyMessage.textContent = "No habits yet. Add your first habit!";
            habitsGrid.appendChild(emptyMessage);
        }

        habits.forEach(habit => {
            const card = document.createElement("article");
            card.className = "habit-card";

        
            const info = document.createElement("div");
            info.className = "habit-info";

            const icon = document.createElement("div");
            icon.className = "habit-icon";
            icon.textContent = habit.emoji;

            const details = document.createElement("div");
            details.className = "habit-details";

            const title = document.createElement("h3");
            title.textContent = habit.name;

            const streak = document.createElement("p");
            streak.className = "streak";
            streak.textContent = `🔥 ${habit.streak} day streak`;

            details.append(title, streak);

        
            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "remove-btn";
            deleteButton.textContent = "🗑";
            deleteButton.setAttribute("aria-label", `Delete ${habit.name}`);

            deleteButton.addEventListener("click", () => {
                habits = habits.filter(item => item.id !== habit.id);
                saveHabits();
                renderHabits();
            });

            info.append(icon, details, deleteButton);

            
            const completeButton = document.createElement("button");
            completeButton.type = "button";
            completeButton.className = habit.completed
                ? "complete-btn done"
                : "complete-btn pending";

            if (habit.completed) {
                const checkIcon = document.createElement("span");
                checkIcon.className = "check-icon";
                checkIcon.textContent = "✓";

                completeButton.append(
                    checkIcon,
                    document.createTextNode("Done today")
                );
            } else {
                const pendingIcon = document.createElement("span");
                pendingIcon.className = "pending-icon";

                completeButton.append(
                    pendingIcon,
                    document.createTextNode("Mark as done")
                );
            }

            completeButton.addEventListener("click", () => {
                habit.completed = !habit.completed;

                if (habit.completed) {
                    habit.streak += 1;
                } else {
                    habit.streak = Math.max(0, habit.streak - 1);
                }

                saveHabits();
                renderHabits();
            });

            card.append(info, completeButton);
            habitsGrid.appendChild(card);
        });

        updateStats();
    }

    habitForm.addEventListener("submit", event => {
        event.preventDefault();

        const habitName = habitInput.value.trim();

        if (!habitName) return;

        const newHabit = {
            id: Date.now(),
            name: habitName,
            emoji: selectedEmoji,
            streak: 0,
            completed: false
        };

        habits.push(newHabit);

        saveHabits();
        renderHabits();

        habitInput.value = "";
        habitInput.focus();
    });

    
    if (emojiSelector) {
        emojiSelector.addEventListener("click", event => {
            const button = event.target.closest(".emoji-btn");

            if (!button) return;

            selectedEmoji = button.dataset.emoji;

            document.querySelectorAll(".emoji-btn").forEach(item => {
                item.classList.remove("active");
            });

            button.classList.add("active");
        });
    }

    
    if (resetButton) {
        resetButton.addEventListener("click", event => {
            event.preventDefault();

            if (confirm("Reset all habits to the original demo data?")) {
                habits = defaultHabits.map(habit => ({ ...habit }));
                saveHabits();
                renderHabits();
            }
        });
    }

    async function loadDailyQuote() {
        const quoteElement = document.getElementById("dailyQuote");
        const authorElement = document.getElementById("quoteAuthor");

        if (!quoteElement || !authorElement) return;

        try {
            const response = await fetch(
                "https://dummyjson.com/quotes/random"
            );

            if (!response.ok) {
                throw new Error("Quote API request failed");
            }

            const data = await response.json();

            quoteElement.textContent = `"${data.quote}"`;
            authorElement.textContent = `— ${data.author}`;
        } catch (error) {
            console.error("Quote loading error:", error);

            quoteElement.textContent =
                '"Small steps every day lead to big changes."';

            authorElement.textContent = "— Habitly";
        }
    }

    renderHabits();
    loadDailyQuote();
});
