
// ECO LIFE - MAIN JAVASCRIPT

const STORAGE_KEY = "ecoLifeDashboard";
const LOCAL_USERS_KEY = "ecoLifeLocalUsers";
const LOCAL_SESSION_KEY = "ecoLifeActiveLocalUser";
const PLEDGE_DATE_KEY = "ecoLifePledgeDate";
const AUTH_ENDPOINT = "backend/auth.php";

const defaultData = {
    name: "",
    college: "Your College",
    email: "",
    phone: "",
    points: 0,
    level: 1,
    stars: 0,
    activities: [],
    rewards: [],
    challenges: []
};

let currentUser = null;
let data = { ...defaultData, activities: [], rewards: [], challenges: [] };

const dailyTips = [
    "Carry a reusable water bottle and switch off unused classroom lights today.",
    "Bring a cloth tote bag for errands and skip single-use plastic bags.",
    "Unplug chargers when not in use and take the stairs or walk short trips.",
    "Separate recyclables from general waste and encourage a friend to join."
];

function saveData() {
    if (!currentUser) return;
    localStorage.setItem(STORAGE_KEY + ":" + currentUser.email.toLowerCase(), JSON.stringify(data));
}

function toast(message) {
    const box = document.getElementById("toast");
    box.textContent = message;
    box.classList.add("show");
    setTimeout(() => box.classList.remove("show"), 2500);
}

function updateHeaderAuthState() {
    const guestActions = document.getElementById("headerGuestActions");
    const userActions = document.getElementById("headerUserActions");
    if (!guestActions || !userActions) return;
    guestActions.classList.toggle("hidden", Boolean(currentUser));
    userActions.classList.toggle("hidden", !currentUser);
}

function setHeaderNavActive(view) {
    const landingBtn = document.getElementById("navLandingBtn");
    const welcomeBtn = document.getElementById("navWelcomeBtn");
    if (landingBtn) landingBtn.classList.toggle("active", view === "landing");
    if (welcomeBtn) welcomeBtn.classList.toggle("active", view === "welcome");
}

function showLanding() {
    document.getElementById("landingView").classList.remove("hidden");
    document.getElementById("welcomeView").classList.add("hidden");
    document.getElementById("dashboardView").classList.add("hidden");
    document.getElementById("siteHeader").classList.remove("hidden");
    setHeaderNavActive("landing");
    updateHeaderAuthState();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderWelcomePage(isNewUser = false) {
    const eyebrow = document.getElementById("welcomeEyebrow");
    const title = document.getElementById("welcomePageTitle");
    const subtitle = document.getElementById("welcomePageSubtitle");
    const pills = document.getElementById("welcomeUserPills");
    const guestActions = document.getElementById("welcomeGuestActions");
    const memberActions = document.getElementById("welcomeMemberActions");
    const logoutBtn = document.getElementById("welcomeLogoutBtn");
    const tipEl = document.getElementById("dailyEcoTip");

    if (tipEl) {
        const dayIndex = new Date().getDate() % dailyTips.length;
        tipEl.textContent = dailyTips[dayIndex];
    }

    if (currentUser) {
        eyebrow.textContent = isNewUser ? "WELCOME TO ECOLIFE" : "WELCOME BACK TO ECOLIFE";
        title.textContent = (isNewUser ? "Welcome to EcoLife, " : "Welcome back, ") + data.name + "! 🌿";
        subtitle.textContent = "Your green journey is ready. Track eco activities, unlock rewards, or jump straight into your dashboard.";
        document.getElementById("welcomeCollegePill").textContent = "🏫 " + (data.college || "EcoLife Member");
        document.getElementById("welcomeLevelPill").textContent = "⭐ Level " + data.level + " (" + data.stars + "/5 Stars)";
        document.getElementById("welcomePointsPill").textContent = "🌱 " + data.points + " Eco Points";
        pills.classList.remove("hidden");
        guestActions.classList.add("hidden");
        memberActions.classList.remove("hidden");
        logoutBtn.classList.remove("hidden");
    } else {
        eyebrow.textContent = "WELCOME TO ECOLIFE";
        title.textContent = "Welcome to EcoLife 🌍";
        subtitle.textContent = "Your campus sustainability hub where everyday green actions become measurable impact, stars, and real recognition.";
        pills.classList.add("hidden");
        guestActions.classList.remove("hidden");
        memberActions.classList.add("hidden");
        logoutBtn.classList.add("hidden");
    }

    updatePledgeButton();
}

function showWelcome(isNewUser = false) {
    renderWelcomePage(isNewUser);
    document.getElementById("landingView").classList.add("hidden");
    document.getElementById("welcomeView").classList.remove("hidden");
    document.getElementById("dashboardView").classList.add("hidden");
    document.getElementById("siteHeader").classList.remove("hidden");
    setHeaderNavActive("welcome");
    updateHeaderAuthState();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function switchAuthTab(mode) {
    const isLogin = mode === "login";
    document.getElementById("tabLogin").classList.toggle("active", isLogin);
    document.getElementById("tabLogin").setAttribute("aria-selected", String(isLogin));
    document.getElementById("tabSignup").classList.toggle("active", !isLogin);
    document.getElementById("tabSignup").setAttribute("aria-selected", String(!isLogin));
    document.getElementById("loginForm").classList.toggle("hidden", !isLogin);
    document.getElementById("signupForm").classList.toggle("hidden", isLogin);
}

function showAuth(mode = "login") {
    document.getElementById("landingView").classList.remove("hidden");
    document.getElementById("welcomeView").classList.add("hidden");
    document.getElementById("dashboardView").classList.add("hidden");
    document.getElementById("siteHeader").classList.remove("hidden");
    setHeaderNavActive("landing");
    updateHeaderAuthState();
    switchAuthTab(mode);

    const card = document.getElementById("frontAuthCard");
    if (card) {
        card.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    const focusInput = document.getElementById(mode === "signup" ? "regName" : "loginEmail");
    if (focusInput) {
        setTimeout(() => focusInput.focus(), 250);
    }
}

function goToLandingSection(sectionId) {
    document.getElementById("landingView").classList.remove("hidden");
    document.getElementById("welcomeView").classList.add("hidden");
    document.getElementById("dashboardView").classList.add("hidden");
    document.getElementById("siteHeader").classList.remove("hidden");
    setHeaderNavActive("landing");
    updateHeaderAuthState();
    const target = document.getElementById(sectionId);
    if (target) {
        target.scrollIntoView({ behavior: "smooth" });
    }
}

function togglePasswordVisibility(inputId, btn) {
    const input = document.getElementById(inputId);
    if (!input) return;
    const isPassword = input.type === "password";
    input.type = isPassword ? "text" : "password";
    btn.textContent = isPassword ? "Hide" : "Show";
}

function updatePledgeButton() {
    const btn = document.getElementById("pledgeBtn");
    if (!btn) return;
    const today = new Date().toLocaleDateString();
    const pledgedToday = localStorage.getItem(PLEDGE_DATE_KEY) === today;
    btn.textContent = pledgedToday ? "✓ Today's Pledge Taken" : "Take Today's Pledge 🌱";
    btn.disabled = pledgedToday;
}

function takeDailyPledge() {
    localStorage.setItem(PLEDGE_DATE_KEY, new Date().toLocaleDateString());
    updatePledgeButton();
    toast("Thank you for taking today's green pledge! 🌱");
}

function getLocalUsers() {
    try {
        return JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || "{}");
    } catch {
        return {};
    }
}

function saveLocalUsers(users) {
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
}

function localPreviewAuth(action, fields) {
    const users = getLocalUsers();

    if (action === "me") {
        try {
            const raw = localStorage.getItem(LOCAL_SESSION_KEY);
            return { success: true, user: raw ? JSON.parse(raw) : null };
        } catch {
            return { success: true, user: null };
        }
    }

    if (action === "logout") {
        localStorage.removeItem(LOCAL_SESSION_KEY);
        return { success: true };
    }

    if (action === "register") {
        const name = (fields.name || "").trim();
        const email = (fields.email || "").trim().toLowerCase();
        const phone = (fields.phone || "").trim();
        const college = (fields.college || "").trim();
        const password = fields.password || "";

        if (name.length < 2 || !email.includes("@") || phone.length < 3 || !college || password.length < 8) {
            throw new Error("Enter valid account details and a password of at least 8 characters.");
        }
        if (users[email]) {
            throw new Error("An account with this email already exists.");
        }

        const user = { id: Date.now(), name, email, phone, college };
        users[email] = { ...user, password };
        saveLocalUsers(users);
        localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(user));
        return { success: true, user, localPreview: true };
    }

    if (action === "login") {
        const email = (fields.email || "").trim().toLowerCase();
        const password = fields.password || "";
        const found = users[email];
        if (!found || found.password !== password) {
            throw new Error("Email or password is incorrect.");
        }
        const user = {
            id: found.id,
            name: found.name,
            email: found.email,
            phone: found.phone,
            college: found.college
        };
        localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(user));
        return { success: true, user, localPreview: true };
    }

    if (action === "profile") {
        if (!currentUser) {
            throw new Error("Please sign in again to update your profile.");
        }
        const email = currentUser.email.toLowerCase();
        const user = {
            ...currentUser,
            name: (fields.name || "").trim(),
            college: (fields.college || "").trim(),
            phone: (fields.phone || "").trim()
        };
        if (users[email]) {
            users[email] = { ...users[email], ...user };
            saveLocalUsers(users);
        }
        localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(user));
        return { success: true, user, localPreview: true };
    }

    throw new Error("Unknown authentication action.");
}

async function readAuthResponse(response) {
    const text = await response.text();
    try {
        return { parsed: true, data: JSON.parse(text) };
    } catch {
        return { parsed: false, data: null };
    }
}

async function postAuth(action, fields) {
    if (window.location.protocol === "file:" || (currentUser && currentUser.isLocal && (action === "profile" || action === "logout"))) {
        return localPreviewAuth(action, fields);
    }

    let response;
    try {
        const body = new URLSearchParams({ action, ...fields });
        response = await fetch(AUTH_ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
            credentials: "same-origin",
            body
        });
    } catch {
        return localPreviewAuth(action, fields);
    }

    const { parsed, data: result } = await readAuthResponse(response);
    if (!parsed) {
        return localPreviewAuth(action, fields);
    }

    if (!response.ok || !result.success) {
        throw new Error(result.message || "Authentication failed. Please try again.");
    }

    return result;
}

function loadUserData(user) {
    currentUser = user;
    const saved = localStorage.getItem(STORAGE_KEY + ":" + user.email.toLowerCase());
    data = saved
        ? { ...defaultData, ...JSON.parse(saved) }
        : { ...defaultData, activities: [], rewards: [], challenges: [] };
    data.name = user.name;
    data.college = user.college || "";
    data.email = user.email;
    data.phone = user.phone || "";
    saveData();

    updateDashboard();
    renderCategories();
    renderRewards();
    renderChallenges();
    updateProfile();
    updateHeaderAuthState();
}

function showDashboard(page = "dashboard") {
    if (!currentUser) {
        showAuth("login");
        toast("Please sign in first to open your dashboard.");
        return;
    }
    document.getElementById("landingView").classList.add("hidden");
    document.getElementById("welcomeView").classList.add("hidden");
    document.getElementById("dashboardView").classList.remove("hidden");
    document.getElementById("siteHeader").classList.add("hidden");
    showPage(page);
}

function openWelcomeDestination(page) {
    if (!currentUser) {
        showAuth("login");
        toast("Sign in or try Student Demo to explore " + page + ".");
        return;
    }
    showDashboard(page);
}

function enterDashboard(user, options = {}) {
    loadUserData(user);
    if (options.destination === "dashboard") {
        showDashboard("dashboard");
    } else {
        showWelcome(Boolean(options.isNewUser));
    }
}

function quickDemoSignIn() {
    const demoUser = {
        id: 9001,
        name: "Alex Green",
        email: "demo@ecolife.edu",
        phone: "555-0148",
        college: "Green Valley College",
        isLocal: true
    };
    const key = STORAGE_KEY + ":" + demoUser.email;
    if (!localStorage.getItem(key)) {
        const starter = {
            ...defaultData,
            name: demoUser.name,
            college: demoUser.college,
            email: demoUser.email,
            phone: demoUser.phone,
            points: 70,
            level: 1,
            stars: 1,
            activities: [
                {
                    title: "Campus Recycling Drive",
                    description: "Sorted paper and plastic bottles in the student center.",
                    category: "Waste Management & Recycling",
                    image: "",
                    date: new Date().toLocaleDateString()
                }
            ],
            rewards: [],
            challenges: [1]
        };
        localStorage.setItem(key, JSON.stringify(starter));
    }
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(demoUser));
    enterDashboard(demoUser, { destination: "welcome", isNewUser: false });
    toast("Signed in with Student Demo!");
}

function guestSignIn() {
    const guestUser = {
        id: 9002,
        name: "Guest Explorer",
        email: "guest@ecolife.local",
        phone: "000-000-0000",
        college: "Guest Campus",
        isLocal: true
    };
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(guestUser));
    enterDashboard(guestUser, { destination: "welcome", isNewUser: true });
    toast("Welcome, Guest Explorer!");
}

document.getElementById("loginForm").addEventListener("submit", async function(event) {
    event.preventDefault();
    const submit = this.querySelector('button[type="submit"]');
    submit.disabled = true;
    try {
        const result = await postAuth("login", {
            email: document.getElementById("loginEmail").value.trim(),
            password: document.getElementById("loginPassword").value
        });
        enterDashboard(result.user, { destination: "welcome", isNewUser: false });
        toast("Welcome back, " + result.user.name + "!");
    } catch (error) {
        toast(error.message);
    } finally {
        submit.disabled = false;
    }
});

document.getElementById("signupForm").addEventListener("submit", async function(event) {
    event.preventDefault();
    const submit = this.querySelector('button[type="submit"]');
    submit.disabled = true;
    try {
        const result = await postAuth("register", {
            name: document.getElementById("regName").value.trim(),
            email: document.getElementById("regEmail").value.trim(),
            phone: document.getElementById("regPhone").value.trim(),
            college: document.getElementById("regCollege").value.trim(),
            password: document.getElementById("regPassword").value
        });
        enterDashboard(result.user, { destination: "welcome", isNewUser: true });
        toast("Welcome to EcoLife, " + result.user.name + "!");
    } catch (error) {
        toast(error.message);
    } finally {
        submit.disabled = false;
    }
});

async function restoreSession() {
    if (window.location.protocol !== "file:") {
        try {
            const response = await fetch(AUTH_ENDPOINT + "?action=me", { credentials: "same-origin" });
            const { parsed, data: result } = await readAuthResponse(response);
            if (parsed && response.ok && result.success && result.user) {
                enterDashboard(result.user, { destination: "welcome", isNewUser: false });
                return;
            }
        } catch {
            // Fall through to local preview session check
        }
    }

    const localResult = localPreviewAuth("me", {});
    if (localResult.user) {
        enterDashboard(localResult.user, { destination: "welcome", isNewUser: false });
        return;
    }

    showLanding();
}

// PAGE NAVIGATION

function showPage(page) {
    document.querySelectorAll(".page").forEach(section => {
        section.classList.remove("active");
    });

    document.querySelectorAll(".nav-link[data-page]").forEach(button => {
        button.classList.remove("active");
    });

    document.getElementById(page).classList.add("active");

    document.querySelector(`[data-page="${page}"]`).classList.add("active");

    document.getElementById("sidebar").classList.remove("open");

    if (page === "dashboard") updateDashboard();
    if (page === "categories") renderCategories();
    if (page === "rewards") renderRewards();
    if (page === "challenges") renderChallenges();
    if (page === "profile") updateProfile();

    window.scrollTo(0, 0);
}

document.querySelectorAll(".nav-link[data-page]").forEach(button => {
    button.addEventListener("click", () => showPage(button.dataset.page));
});

function toggleMenu() {
    document.getElementById("sidebar").classList.toggle("open");
}

// DASHBOARD

function updateDashboard() {
    document.getElementById("topName").textContent = "Welcome, " + data.name;
    document.getElementById("topCollege").textContent = data.college;
    document.getElementById("topLevel").textContent = "Level " + data.level;
    document.getElementById("topPoints").textContent = data.points + " Eco Points";

    document.getElementById("welcomeName").textContent = data.name;
    document.getElementById("points").textContent = data.points;
    document.getElementById("level").textContent = data.level;
    document.getElementById("activities").textContent = data.activities.length;
    document.getElementById("completedChallenges").textContent = data.challenges.length;

    document.getElementById("stars").textContent =
        "★".repeat(data.stars) + "☆".repeat(5 - data.stars);

    document.getElementById("starProgress").style.width =
        (data.stars / 5 * 100) + "%";

    document.getElementById("starText").textContent =
        data.stars + " / 5 Stars Completed";

    const rewards = [
        "Eco Starter Badge",
        "Plant a Tree Certificate",
        "10% Sustainable Store Coupon",
        "Green Champion Badge",
        "Eco Life Tote Bag"
    ];

    document.getElementById("nextReward").textContent =
        rewards[Math.min(data.level - 1, rewards.length - 1)];

    const recent = document.getElementById("recentActivities");

    if (data.activities.length === 0) {
        recent.innerHTML = '<p class="empty">No activities yet. Start your green journey!</p>';
    } else {
        recent.innerHTML = [...data.activities].reverse().slice(0, 5).map(item => `
            <div class="activity-item">
                <strong>🌱 ${escapeHTML(item.title)}</strong>
                <span>${escapeHTML(item.category)} · ${item.date} · +20 points</span>
            </div>
        `).join("");
    }

    updateProfileStats();
}

// CATEGORY DATA

const categories = [
    {
        icon: "♻️",
        name: "Waste Management & Recycling",
        description: "Reduce waste, recycle materials and keep your surroundings clean."
    },
    {
        icon: "🚯",
        name: "Plastic Reduction",
        description: "Reduce single-use plastic and choose reusable alternatives."
    },
    {
        icon: "💧",
        name: "Water Conservation",
        description: "Protect water resources through simple daily actions."
    },
    {
        icon: "🚲",
        name: "Green Transportation",
        description: "Choose cleaner ways to travel and reduce avoidable vehicle use."
    },
    {
        icon: "🌳",
        name: "Tree Plantation",
        description: "Plant, protect, and care for trees and native plants."
    },
    {
        icon: "💡",
        name: "Energy Conservation",
        description: "Use electricity thoughtfully and avoid unnecessary energy use."
    },
    {
        icon: "🧹",
        name: "Campus Cleanliness",
        description: "Help keep shared campus spaces clean and welcoming."
    },
    {
        icon: "📢",
        name: "Environmental Awareness",
        description: "Help others understand environmental issues and positive actions."
    }
];

let selectedCategory = "";
let selectedImage = "";

function renderCategories() {
    const grid = document.getElementById("categoryGrid");

    grid.innerHTML = categories.map(category => {
        const count = data.activities.filter(
            item => item.category === category.name
        ).length;

        return `
            <div class="category-card">
                <div class="category-icon">${category.icon}</div>
                <h3>${category.name}</h3>
                <p>${category.description}</p>
                <p><strong>${count}</strong> activities completed</p>
                <button onclick="openCategory('${category.name}')">Explore →</button>
            </div>
        `;
    }).join("");
}

function renderLandingCategories() {
    document.getElementById("landingCategories").innerHTML = categories.map(category => `
        <article class="landing-category">
            <span>${category.icon}</span>
            <h3>${escapeHTML(category.name)}</h3>
            <p>${escapeHTML(category.description)}</p>
        </article>
    `).join("");
}

function openCategory(name) {
    selectedCategory = name;

    document.getElementById("activityCategory").textContent =
        "Submit Activity - " + name;

    document.getElementById("activityPanel").hidden = false;

    document.getElementById("activityForm").reset();
    document.getElementById("photoPreview").hidden = true;
    selectedImage = "";

    document.getElementById("activityPanel").scrollIntoView({
        behavior: "smooth"
    });
}

// PHOTO PREVIEW

document.getElementById("activityPhoto").addEventListener("change", function(event) {
    const file = event.target.files[0];
    const preview = document.getElementById("photoPreview");

    selectedImage = "";

    if (!file) {
        preview.hidden = true;
        return;
    }

    if (!file.type.startsWith("image/")) {
        toast("Please select an image file.");
        this.value = "";
        return;
    }

    if (file.size > 2 * 1024 * 1024) {
        toast("Image must be smaller than 2 MB.");
        this.value = "";
        return;
    }

    const reader = new FileReader();

    reader.onload = function(e) {
        selectedImage = e.target.result;
        preview.src = selectedImage;
        preview.hidden = false;
    };

    reader.readAsDataURL(file);
});

// ACTIVITY SUBMISSION

document.getElementById("activityForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    const title = document.getElementById("activityTitle").value.trim();
    const description = document.getElementById("activityDescription").value.trim();

    if (!title || !description || !selectedImage) {
        toast("Please fill all fields and upload a photo.");
        return;
    }

    if (window.location.protocol !== "file:") {
        try {
            await fetch(this.action, {
                method: "POST",
                body: new FormData(this),
                credentials: "same-origin"
            });
        } catch {
            // Continue with local dashboard persistence if PHP backend is unavailable
        }
    }

    data.activities.push({
        title,
        description,
        category: selectedCategory,
        image: selectedImage,
        date: new Date().toLocaleDateString()
    });

    data.points += 20;
    data.stars++;

    if (data.stars === 5) {
        const badge = {
            title: "Level " + data.level + " Green Champion",
            icon: "🏅",
            date: new Date().toLocaleDateString(),
            description: "Completed five sustainable activities!"
        };

        data.rewards.push(badge);
        alert("🎉 Level Complete! You earned a new reward!");
        data.level++;
        data.stars = 0;
    }

    saveData();
    updateDashboard();
    renderCategories();

    this.reset();
    document.getElementById("photoPreview").hidden = true;
    selectedImage = "";

    document.getElementById("activityPanel").hidden = true;

    toast("Activity submitted! +20 Eco Points 🌱");
    window.scrollTo({ top: 0, behavior: "smooth" });
});

// REWARDS

const rewardSamples = [
    { title: "Eco Starter Badge", icon: "🌱", level: 1 },
    { title: "Plant a Tree Certificate", icon: "🌳", level: 2 },
    { title: "10% Sustainable Store Coupon", icon: "🎟️", level: 3 },
    { title: "Green Champion Badge", icon: "🏆", level: 4 },
    { title: "Eco Life Tote Bag", icon: "👜", level: 5 }
];

function renderRewards() {
    const grid = document.getElementById("rewardGrid");

    grid.innerHTML = rewardSamples.map((reward, index) => {
        const earned = data.rewards.some(item => item.title === reward.title) ||
                       data.level > reward.level;

        const earnedReward = data.rewards.find(item => item.title === reward.title);

        return `
            <div class="reward-card ${earned ? "" : "locked"}">
                <div class="badge-icon">${reward.icon}</div>
                <h3>${reward.title}</h3>
                <p>${earned ? "Congratulations! This reward is unlocked." :
                    "Complete more activities to unlock this reward."}</p>
                <strong>${earned ? "✓ Unlocked" : "🔒 Unlock at Level " + reward.level}</strong>
                ${earnedReward ? `<p>Earned: ${earnedReward.date}</p>` : ""}
            </div>
        `;
    }).join("");
}

// CHALLENGES

const challengeData = [
    ["Eco Beginner", "Learn the basics of sustainable living.", "Easy"],
    ["Water Saver", "Practice responsible water conservation.", "Easy"],
    ["Energy Hero", "Save energy in your daily routine.", "Easy"],
    ["Waste Warrior", "Reduce and recycle waste.", "Medium"],
    ["Green Traveller", "Choose eco-friendly transport.", "Medium"],
    ["Plant Protector", "Care for plants and trees.", "Medium"],
    ["Eco Shopper", "Make sustainable shopping choices.", "Medium"],
    ["Nature Guardian", "Encourage others to protect nature.", "Hard"],
    ["Green Leader", "Lead a sustainability activity.", "Hard"],
    ["Eco Champion", "Complete your ultimate eco mission.", "Hard"]
];

function renderChallenges() {
    const list = document.getElementById("challengeList");
    const completed = data.challenges.length;

    document.getElementById("challengeProgress").innerHTML =
        challengeData.map((item, index) => `
            <div class="challenge-dot ${index < completed ? "done" :
                index === completed ? "current" : ""}">
                ${index < completed ? "✓" : index + 1}
            </div>
        `).join("");

    list.innerHTML = challengeData.map((challenge, index) => {
        const done = index < completed;
        const available = index === completed;

        return `
            <div class="challenge-card">
                <div>
                    <h3>Level ${index + 1}: ${challenge[0]}</h3>
                    <p>${challenge[1]}</p>
                    <p>Difficulty: ${challenge[2]} · Reward: 50 Eco Points</p>
                    <strong>${done ? "✓ Completed" :
                        available ? "🟢 Available" : "🔒 Locked"}</strong>
                </div>
                <button ${!available ? "disabled" : ""}
                    onclick="completeChallenge(${index})">
                    ${done ? "Completed" :
                        available ? "Complete Challenge" : "Locked"}
                </button>
            </div>
        `;
    }).join("");

    document.getElementById("certificate").hidden = completed !== 10;
}

function completeChallenge(index) {
    if (index !== data.challenges.length) return;

    data.challenges.push(index + 1);
    data.points += 50;

    saveData();
    updateDashboard();
    renderChallenges();

    toast("Challenge completed! +50 Eco Points 🏆");
}

function printCertificate() {
    if (data.challenges.length !== 10) return;

    const certificateWindow = window.open("", "_blank");

    if (!certificateWindow) {
        toast("Please allow pop-ups to print your certificate.");
        return;
    }

    const certificateId = "ECO-" + data.email.replace(/[^a-z0-9]/gi, "").slice(0, 5).toUpperCase() + "-2026";

    certificateWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Eco Life Certificate</title>
            <style>
                body { font-family: Georgia, serif; text-align: center; padding: 50px; color: #174b32; }
                .frame { border: 10px double #258451; padding: 50px 20px; }
                h1 { font-size: 38px; }
                h2 { font-size: 28px; }
            </style>
        </head>
        <body>
            <div class="frame">
                <h1>🌿 ECO LIFE 🌿</h1>
                <h2>Certificate of Achievement</h2>
                <p>This certificate is proudly presented to</p>
                <h1>${escapeHTML(data.name)}</h1>
                <p>${escapeHTML(data.college)}</p>
                <h2>Certified Eco Life Champion</h2>
                <p>For successfully completing all 10 Eco Challenges.</p>
                <p>Completion Date: ${new Date().toLocaleDateString()}</p>
                <p>Certificate ID: ${certificateId}</p>
            </div>
            <script>window.onload = () => window.print();<\/script>
        </body>
        </html>
    `);

    certificateWindow.document.close();
}

// PROFILE

function updateProfile() {
    document.getElementById("profileName").value = data.name;
    document.getElementById("profileCollege").value = data.college;
    document.getElementById("profileEmail").value = data.email;
    document.getElementById("profilePhone").value = data.phone;
    document.getElementById("profileHeading").textContent = data.name;
    document.getElementById("avatar").textContent =
        data.name.charAt(0).toUpperCase();

    updateProfileStats();
}

function updateProfileStats() {
    if (!document.getElementById("profilePoints")) return;

    document.getElementById("profilePoints").textContent = data.points;
    document.getElementById("profileStars").textContent = data.stars;
    document.getElementById("profileActivities").textContent =
        data.activities.length;
}

document.getElementById("profileForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    const submit = this.querySelector('button[type="submit"]');
    submit.disabled = true;
    try {
        const result = await postAuth("profile", {
            name: document.getElementById("profileName").value.trim(),
            college: document.getElementById("profileCollege").value.trim(),
            phone: document.getElementById("profilePhone").value.trim()
        });
        currentUser = result.user;
        data.name = result.user.name;
        data.college = result.user.college;
        data.phone = result.user.phone;

        saveData();
        updateProfile();
        updateDashboard();

        toast("Profile updated successfully!");
    } catch (error) {
        toast(error.message);
    } finally {
        submit.disabled = false;
    }
});

// RESET PROGRESS

function resetProgress() {
    if (!confirm("Are you sure? All your Eco Life progress will be reset.")) return;

    data.points = 0;
    data.level = 1;
    data.stars = 0;
    data.activities = [];
    data.rewards = [];
    data.challenges = [];

    saveData();
    updateDashboard();
    updateProfile();
    renderCategories();
    renderRewards();
    renderChallenges();

    toast("Your progress has been reset.");
}

// LOGOUT

async function logout() {
    if (!confirm("Are you sure you want to logout?")) return;
    try {
        await postAuth("logout", {});
    } catch {
        localStorage.removeItem(LOCAL_SESSION_KEY);
    }
    currentUser = null;
    updateHeaderAuthState();
    showLanding();
    toast("You have been signed out.");
}

// SAFE TEXT DISPLAY

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// INITIAL LOAD

renderLandingCategories();
showLanding();
restoreSession();
