const STORAGE_KEY = "studypulse_isit607_tasks_v1";

// Начальные задачи группы ИСиТ 607-51 (точно как на скриншотах)
function getDefaultTasks() {
  const now = Date.now();
  const hour = 3600 * 1000;
  const day = 24 * hour;

  return [
    {
      id: "t1",
      subject: "Веб-программирование",
      title: "Защита проекта веб-приложения",
      desc: "Документация (.doc), макеты, презентация и рабочее демо.",
      deadline: new Date(now + 6 * day + 22 * hour).toISOString().slice(0, 16),
      status: "warning",
      link: "https://github.com/isit607-51/studypulse"
    },
    {
      id: "t2",
      subject: "Дискретная математика",
      title: "РГР №3: Полиномы Жегалкина",
      desc: "Построить таблицу истинности, СДНФ, СКНФ и полином.",
      deadline: new Date(now + 1 * day + 14 * hour).toISOString().slice(0, 16),
      status: "urgent",
      link: ""
    },
    {
      id: "t3",
      subject: "Базы данных",
      title: "Лабораторная работа №4 (SQL)",
      desc: "Нормализация до 3НФ, сложные JOIN-запросы и индексы.",
      deadline: new Date(now + 4 * day + 5 * hour).toISOString().slice(0, 16),
      status: "active",
      link: ""
    },
    {
      id: "t4",
      subject: "Операционные системы",
      title: "Контрольная работа: Потоки",
      desc: "Синхронизация потоков, мьютексы и семафоры в Linux.",
      deadline: new Date(now + 9 * day + 11 * hour).toISOString().slice(0, 16),
      status: "pending",
      link: ""
    },
    {
      id: "t5",
      subject: "Физическая культура",
      title: "Теоретический кроссворд",
      desc: "Составить кроссворд на 20 терминов по истории спорта.",
      deadline: new Date(now - 1 * day).toISOString().slice(0, 16),
      status: "done",
      link: ""
    },
    {
      id: "t6",
      subject: "Английский язык",
      title: "Перевод технической статьи",
      desc: "Статья про архитектуру микросервисов (12 000 знаков).",
      deadline: new Date(now + 11 * day + 3 * hour).toISOString().slice(0, 16),
      status: "pending",
      link: ""
    }
  ];
}

let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || getDefaultTasks();
let currentFilter = "all";

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Расчет оставшегося времени и автоматический статус "Срочно" если < 48ч
function getDeadlineInfo(task) {
  if (task.status === "done") {
    return {
      label: "Выполнено",
      badgeClass: "badge-done",
      cardClass: "status-done",
      timeText: "Сдано вовремя",
      isUrgent: false
    };
  }

  const diffMs = new Date(task.deadline).getTime() - Date.now();
  const hoursLeft = Math.floor(diffMs / (1000 * 60 * 60));
  const days = Math.floor(hoursLeft / 24);
  const hours = Math.max(0, hoursLeft % 24);

  if (diffMs <= 0) {
    return {
      label: "Просрочено",
      badgeClass: "badge-urgent",
      cardClass: "status-urgent",
      timeText: "Срок истёк",
      isUrgent: true
    };
  }

  const timeStr = `Осталось: ${days} дн. ${hours} ч.`;

  if (hoursLeft < 48) {
    return {
      label: "Срочно",
      badgeClass: "badge-urgent",
      cardClass: "status-urgent",
      timeText: timeStr,
      isUrgent: true
    };
  }

  if (task.status === "warning") {
    return {
      label: "В работе",
      badgeClass: "badge-warning",
      cardClass: "status-warning",
      timeText: timeStr,
      isUrgent: false
    };
  }

  if (task.status === "active") {
    return {
      label: "В работе",
      badgeClass: "badge-active",
      cardClass: "status-active",
      timeText: timeStr,
      isUrgent: false
    };
  }

  return {
    label: "Ожидает",
    badgeClass: "badge-pending",
    cardClass: "status-pending",
    timeText: timeStr,
    isUrgent: false
  };
}

// Обновление счетчиков на кнопках фильтров
function updateCounters() {
  const allCount = tasks.length;
  const doneCount = tasks.filter(t => t.status === "done").length;
  const urgentCount = tasks.filter(t => t.status !== "done" && getDeadlineInfo(t).isUrgent).length;
  const activeCount = tasks.filter(t => t.status === "active" || t.status === "warning").length;

  document.getElementById("count-all").textContent = allCount;
  document.getElementById("count-active").textContent = activeCount;
  document.getElementById("count-urgent").textContent = urgentCount;
  document.getElementById("count-done").textContent = doneCount;
}

// Отрисовка карточек
function renderTasks() {
  updateCounters();
  const grid = document.getElementById("cardsGrid");
  grid.innerHTML = "";

  const filtered = tasks.filter(task => {
    const info = getDeadlineInfo(task);
    if (currentFilter === "all") return true;
    if (currentFilter === "done") return task.status === "done";
    if (currentFilter === "urgent") return task.status !== "done" && info.isUrgent;
    if (currentFilter === "active") return task.status === "active" || task.status === "warning";
    return true;
  });

  filtered.forEach(task => {
    const info = getDeadlineInfo(task);
    const card = document.createElement("div");
    card.className = `task-card ${info.cardClass}`;

    const linkHtml = task.link
      ? `<a href="${task.link}" target="_blank" class="card-link">🔗 Материалы / GitHub</a>`
      : "";

    card.innerHTML = `
      <div>
        <div class="card-top">
          <span class="card-subject">${task.subject}</span>
          <span class="status-badge ${info.badgeClass}">${info.label}</span>
        </div>
        <div class="card-title">${task.title}</div>
        <div class="card-desc">${task.desc || "Без дополнительного описания"}</div>
        ${linkHtml}
      </div>
      <div class="card-footer">
        <div class="card-timer ${info.isUrgent ? "urgent-text" : ""} ${task.status === "done" ? "done-text" : ""}">
          ⏱ ${info.timeText}
        </div>
        <div class="card-actions">
          <button class="icon-btn check-btn" title="Отметить выполненным" onclick="toggleDone('${task.id}')">✓</button>
          <button class="icon-btn" title="Редактировать" onclick="editTask('${task.id}')">✎</button>
          <button class="icon-btn del-btn" title="Удалить" onclick="deleteTask('${task.id}')">🗑</button>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });
}

// Отрисовка календаря недели (как на 3-м скриншоте)
function renderCalendar() {
  const weekData = [
    { day: "Пн, 14 дек", events: [
      { time: "10:00", title: "Лекция: Веб-тех", type: "ev-lecture" },
      { time: "23:59", title: "ДМ: РГР №3", type: "ev-urgent" }
    ]},
    { day: "Вт, 15 дек", events: [
      { time: "12:00", title: "Лаб: Базы данных", type: "ev-lecture" }
    ]},
    { day: "Ср, 16 дек", events: [
      { time: "14:00", title: "Семинар: ОС", type: "ev-lecture" },
      { time: "23:59", title: "БД: Лаба №4", type: "ev-warning" }
    ]},
    { day: "Чт, 17 дек", events: [
      { time: "10:00", title: "Английский язык", type: "ev-lecture" }
    ]},
    { day: "Пт, 18 дек", events: [
      { time: "16:00", title: "Консультация", type: "ev-consult" },
      { time: "23:59", title: "Веб: Лаба №5", type: "ev-warning" }
    ]},
    { day: "Сб, 19 дек", events: [
      { time: "11:00", title: "Тест по ОС", type: "ev-neutral" }
    ]},
    { day: "Вс, 20 дек", highlight: true, events: [
      { time: "12:00", title: "ЗАЩИТА ПРОЕКТА", type: "ev-defense" }
    ]}
  ];

  const calGrid = document.getElementById("calendarGrid");
  calGrid.innerHTML = weekData.map(col => `
    <div class="day-col ${col.highlight ? "highlight-day" : ""}">
      <div class="day-header">${col.day}</div>
      <div class="day-events">
        ${col.events.map(ev => `
          <div class="cal-event ${ev.type}">
            <div class="cal-event-time">${ev.time}</div>
            <div class="cal-event-title">${ev.title}</div>
          </div>
        `).join("")}
      </div>
    </div>
  `).join("");
}

// Отрисовка статистики
function renderStats() {
  const total = tasks.length;
  const done = tasks.filter(t => t.status === "done").length;
  const urgent = tasks.filter(t => t.status !== "done" && getDeadlineInfo(t).isUrgent).length;
  const percent = total ? Math.round((done / total) * 100) : 0;

  document.getElementById("statsGrid").innerHTML = `
    <div class="stat-card">
      <div class="stat-value">${total}</div>
      <div class="stat-label">Всего учебных задач</div>
    </div>
    <div class="stat-card">
      <div class="stat-value" style="color:#16a34a;">${done}</div>
      <div class="stat-label">Успешно сдано</div>
    </div>
    <div class="stat-card">
      <div class="stat-value" style="color:#dc2626;">${urgent}</div>
      <div class="stat-label">Горящих дедлайнов (&lt;48ч)</div>
    </div>
    <div class="stat-card">
      <div class="stat-value">${percent}%</div>
      <div class="stat-label">Прогресс закрытия сессии</div>
    </div>
  `;
}

// Действия с карточками
window.toggleDone = function(id) {
  const t = tasks.find(item => item.id === id);
  if (!t) return;
  t.status = t.status === "done" ? "active" : "done";
  saveTasks();
  renderTasks();
  renderStats();
};

window.deleteTask = function(id) {
  tasks = tasks.filter(item => item.id !== id);
  saveTasks();
  renderTasks();
  renderStats();
};

window.editTask = function(id) {
  const t = tasks.find(item => item.id === id);
  if (!t) return;
  document.getElementById("modalTitle").textContent = "Редактировать задачу";
  document.getElementById("taskId").value = t.id;
  document.getElementById("taskSubject").value = t.subject;
  document.getElementById("taskTitle").value = t.title;
  document.getElementById("taskDesc").value = t.desc || "";
  document.getElementById("taskDeadline").value = t.deadline;
  document.getElementById("taskStatus").value = t.status === "urgent" ? "active" : t.status;
  document.getElementById("taskLink").value = t.link || "";
  modal.classList.add("open");
};

// Модальное окно
const modal = document.getElementById("taskModal");
const taskForm = document.getElementById("taskForm");

document.getElementById("openModalBtn").addEventListener("click", () => {
  taskForm.reset();
  document.getElementById("taskId").value = "";
  document.getElementById("modalTitle").textContent = "Новая задача / дедлайн";
  document.getElementById("taskSubject").value = "Веб-программирование";
  document.getElementById("taskTitle").value = "Лабораторная работа №5 (REST API)";
  document.getElementById("taskDeadline").value = "2026-12-18T23:59";
  document.getElementById("taskLink").value = "https://github.com/isit607-51/studypulse";
  modal.classList.add("open");
});

function closeModal() {
  modal.classList.remove("open");
}

document.getElementById("closeModalBtn").addEventListener("click", closeModal);
document.getElementById("cancelModalBtn").addEventListener("click", closeModal);
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});

taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const id = document.getElementById("taskId").value;
  const newTaskData = {
    id: id || "t_" + Date.now(),
    subject: document.getElementById("taskSubject").value.trim(),
    title: document.getElementById("taskTitle").value.trim(),
    desc: document.getElementById("taskDesc").value.trim(),
    deadline: document.getElementById("taskDeadline").value,
    status: document.getElementById("taskStatus").value,
    link: document.getElementById("taskLink").value.trim()
  };

  if (id) {
    const idx = tasks.findIndex(t => t.id === id);
    if (idx !== -1) tasks[idx] = newTaskData;
  } else {
    tasks.unshift(newTaskData);
  }

  saveTasks();
  renderTasks();
  renderStats();
  closeModal();
});

// Переключение фильтров
document.querySelectorAll(".filter-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

// Переключение вкладок (Дашборд / Календарь / Статистика)
document.querySelectorAll(".nav-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".nav-tab").forEach(t => t.classList.remove("active"));
    tab.classList.add("active");

    const viewName = tab.dataset.view;
    document.querySelectorAll(".view-section").forEach(sec => sec.classList.remove("active"));
    document.getElementById(`view-${viewName}`).classList.add("active");
  });
});

// Первый запуск
renderTasks();
renderCalendar();
renderStats();
// Отрисовка календаря недели с учётом добавленных задач и кликом по дню
function renderCalendar() {
  const weekDays = [
    { dateStr: "2026-12-14", label: "Пн, 14 дек", baseEvents: [
      { time: "10:00", title: "Лекция: Веб-тех", type: "ev-lecture" },
      { time: "23:59", title: "ДМ: РГР №3", type: "ev-urgent" }
    ]},
    { dateStr: "2026-12-15", label: "Вт, 15 дек", baseEvents: [
      { time: "12:00", title: "Лаб: Базы данных", type: "ev-lecture" }
    ]},
    { dateStr: "2026-12-16", label: "Ср, 16 дек", baseEvents: [
      { time: "14:00", title: "Семинар: ОС", type: "ev-lecture" },
      { time: "23:59", title: "БД: Лаба №4", type: "ev-warning" }
    ]},
    { dateStr: "2026-12-17", label: "Чт, 17 дек", baseEvents: [
      { time: "10:00", title: "Английский язык", type: "ev-lecture" }
    ]},
    { dateStr: "2026-12-18", label: "Пт, 18 дек", baseEvents: [
      { time: "16:00", title: "Консультация", type: "ev-consult" },
      { time: "23:59", title: "Веб: Лаба №5", type: "ev-warning" }
    ]},
    { dateStr: "2026-12-19", label: "Сб, 19 дек", baseEvents: [
      { time: "11:00", title: "Тест по ОС", type: "ev-neutral" }
    ]},
    { dateStr: "2026-12-20", label: "Вс, 20 дек", highlight: true, baseEvents: [
      { time: "12:00", title: "ЗАЩИТА ПРОЕКТА", type: "ev-defense" }
    ]}
  ];

  // Преобразуем пользовательские задачи (кроме дефолтных t1..t6, чтобы не дублировать) в события календаря
  const customTaskEvents = tasks
    .filter(t => !["t1", "t2", "t3", "t4", "t5", "t6"].includes(t.id) && t.deadline)
    .map(t => {
      const [dPart, tPart] = t.deadline.split("T");
      return {
        dateStr: dPart,
        time: (tPart || "23:59").slice(0, 5),
        title: `${t.subject.slice(0, 12)}: ${t.title}`,
        type: t.status === "done" ? "ev-defense" : "ev-warning"
      };
    });

  const calGrid = document.getElementById("calendarGrid");
  calGrid.innerHTML = weekDays.map(col => {
    const extraEvents = customTaskEvents.filter(ev => ev.dateStr === col.dateStr);
    const allEvents = [...col.baseEvents, ...extraEvents];

    return `
      <div class="day-col ${col.highlight ? "highlight-day" : ""}" onclick="openModalForDate('${col.dateStr}')" title="Нажми, чтобы добавить задачу на этот день">
        <div class="day-header">${col.label}</div>
        <div class="day-events">
          ${allEvents.map(ev => `
            <div class="cal-event ${ev.type}">
              <div class="cal-event-time">${ev.time}</div>
              <div class="cal-event-title">${ev.title}</div>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }).join("");
}

// Открытие модалки с уже подставленной датой выбранного дня недели
window.openModalForDate = function(dateStr) {
  taskForm.reset();
  document.getElementById("taskId").value = "";
  document.getElementById("modalTitle").textContent = "Новая задача / дедлайн";
  document.getElementById("taskDeadline").value = `${dateStr}T23:59`;
  modal.classList.add("open");
};