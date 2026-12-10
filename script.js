let workingDays = [
    {
        id: "22.11.2026",
        timeStart: "23:24",
        timeEnd: '23:25'
    },
    {
        id: "24.11.2026",
        timeStart: "23:24",
        timeEnd: '23:25'
    },
    {
        id: "26.11.2026",
        timeStart: "07:24",
        timeEnd: '23:25'
    },
    {
        id: "10.11.2026",
        timeStart: "07:24",
        timeEnd: '18:13'
    },
];

let resTime = 0;

// Значение input о начале смены
let timeStart = document.getElementById('timeStart');
// Значение input о конце смены
let timeEnd = document.getElementById('timeEnd');

// Значение даты для листа отоброжение результатов
let inputDate = document.getElementById('inputDate');

//Кнопки отсечки начала и конца смены
const btnTimeStart = document.getElementById('btnTimeStart');
const btnTimeEnd = document.getElementById('btnTimeEnd');

// Кнопа "Сохранить" в модалке
const btnSave = document.getElementById('btnSave');

// инпут в модалке
const timeStartModal = document.getElementById('timeStartModal');
const timeEndModal = document.getElementById('timeEndModal');
// nav btn
const btnRes = document.getElementById('btnRes');
const btnMain = document.getElementById('btnMain');
// получение классов
const mainList = document.getElementsByClassName('main_list')[0];
const resList = document.getElementsByClassName('res_list')[0];


const calendar = document.getElementById('calendar');
const resTabl = document.getElementById('resTabl');
const modalForm = document.getElementById('modalForm');


calendar.classList.add('grid', 'grid-cols-7', 'gap-0');


let inputDateValue = 0;

function formatTime(date) {
    const h = String(date.getHours()).padStart(2, '0');
    const m = String(date.getMinutes()).padStart(2, '0');
    return `${h}:${m}`;
}


//обработка кнопки главная
btnMain.addEventListener('click', () => {
    resList.classList.add('hidden');
    mainList.classList.remove('hidden');
    modalForm.innerHTML = '';
    getNoteFunction();
});


// обработка кнопки просмотра результатов
btnRes.addEventListener('click', () => {
    const currentDate = new Date();
    const month = currentDate.getMonth();
    const year = currentDate.getFullYear();

    const date = `${year}-${month + 1}`;
    inputDate.value = String(date);


    createGrid(date);
    mainList.classList.add('hidden');
    resList.classList.remove('hidden');
});


// обработка кнопки начала смены
btnTimeStart.addEventListener('click', (event,) => {
    const value = timeStart.value
        ? timeStart.value : formatTime(new Date());

    const date = new Date().toLocaleDateString('ru-RU');
    const getNote = workingDays.find(d => d.id === date);

    if (getNote) {
        getNote.timeStart = value
    } else {
        const newDate = {
            id: date,
            timeStart: value,
            timeEnd: ''
        };
        workingDays.push(newDate);
    };
    getNoteFunction();
    savedData();
    console.log(workingDays);
});


// обработка кнопки конца смены
btnTimeEnd.addEventListener('click', (event) => {
    const value = timeEnd.value
        ? timeEnd.value : formatTime(new Date());

    const date = new Date().toLocaleDateString('ru-RU');

    const day = workingDays.find(d => d.id === date);
    if (day) {
        day.timeEnd = value;
    } else {
        alert('Запись не найдена');
    };
    getNoteFunction();
    savedData();
    console.log(workingDays);
});


// обработка ввода таблицы результатов
inputDate.addEventListener('change', (event) => {
    inputDateValue = event.target.value;
    createGrid(inputDateValue);
});

// обработка клика для редактирования
calendar.addEventListener('click', (event) => {
    const dayEl = event.target.closest('.day');
    console.log('ok')
    if (!dayEl) return;
    const id = dayEl.id;
    editingCell(id);
})

// обработка кнопки save в модалке
modalForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const id = modalForm.querySelector('#modalId').textContent;
    const timeStart = modalForm.querySelector('#timeStartModal').value
    const timeEnd = modalForm.querySelector('#timeEndModal').value;
    const existing = workingDays.find(d => d.id === id);

    if (!timeStart && !timeEnd) {
        alert('Введите хотя бы одно значение');
        return
    }

    if (existing) {
        if (timeStart) { existing.timeStart = timeStart };
        if (timeEnd) { existing.timeEnd = timeEnd };
    } else {
        workingDays.push({
            id: id,
            timeStart: timeStart || '',
            timeEnd: timeEnd || ''
        })
    }
    modalForm.innerHTML = '';
    savedData();
    createGrid(inputDateValue);
    console.log(workingDays)

});




// создание таблицы отображения
function createGrid(inputDate) {
    calendar.innerHTML = '';
    resTabl.innerHTML = '';
    resTime = '';

    // выбранная дата
    const [year, month] = inputDate.split('-');

    // получение списка записей по выбранному месяцу
    const daysList = workingDays.filter(d => {
        const parts = d.id.split('.')
        return parts[2] === year && parts[1] === month && (d.timeStart || d.timeEnd)
    });

    const firstDayOfMonth = new Date(
        Number(year),
        Number(month) - 1,
    );
    // получение первого дня недели в выбранном методе
    const firstWeekDay = (firstDayOfMonth.getDay() + 6) % 7;
    // сколько дней в месяце
    const daysInMonth = new Date(year, month, 0).getDate();


    // добавление пустых ячеек вначлае календаря
    for (let emptyCell = 0; emptyCell < firstWeekDay; emptyCell++) {
        const cell = document.createElement('div');
        cell.className = 'day';
        cell.textContent = '-';
        calendar.appendChild(cell);
    };
    // добавление ячеек
    for (let day = 1; day <= daysInMonth; day++) {
        let currentDay = daysList.find((d) => {
            const date = d.id.split('.');
            return day === Number(date[0])
        });

        if (currentDay) {
            calendar.insertAdjacentHTML('beforeend', `
                <div class="day [container-type:inline-size]" id="${currentDay.id}">
                    <div class="date ml-1">
                        ${day}
                    </div>
                    <div class="content text-[30cqi] mx-auto">
                        ${diffMinutes(currentDay.timeStart, currentDay.timeEnd)}
                    </div>
                </div >
            `
            );
            const dayEl = document.getElementById(currentDay.id);
            if (dayEl) {
                markCurrent(dayEl, currentDay.id.split('.')[0], currentDay.id.split('.')[1], currentDay.id.split('.')[2]);
            };
        } else {
            const cell = document.createElement('div');
            cell.className = 'day';
            cell.id = `${day}.${month}.${year}`;

            const date = document.createElement('div');
            date.className = 'date ml-1';
            date.textContent = day;

            const content = document.createElement('div');
            content.className = 'content mx-auto'
            content.textContent = '-'

            cell.append(date, content);
            calendar.appendChild(cell);
            markCurrent(cell, day, month, year);
        };
    };

    // добавление итогов за месяц
    console.log(resTime)
    const resHours = Math.floor(resTime / 60);
    const resMinutes = resTime % 60;
    resTabl.insertAdjacentHTML('beforeend', `
            <div class ="res_content mt-[90px] bg-[#3D619B] h-[120px] rounded-xl flex flex-col justify-center p-3">
                <p class="m-1.5">Отработанных дней за месяц: ${(daysList.length)}</p>
                <p class="m-1.5">Отработанных часов за месяц: ${resHours} ч. ${resMinutes} м.</p>
            </div>
    `);
};

function diffMinutes(start, end) {
    if (start && end) {
        const [sh, sm] = start.split(':').map(Number);
        const [eh, em] = end.split(':').map(Number);
        const hm = ((eh * 60 + em) - (sh * 60 + sm));
        resTime = Number(resTime) + Number(hm);
        const h = Math.floor(hm / 60);
        const m = hm % 60;
        const th = twoNomber(h);
        const tm = twoNomber(m);
        return (`${th} : ${tm} `)
    } else {
        return '-'
    }
};

function twoNomber(num) {
    const str = String(num);
    if (str.length === 1) {
        return '0' + str;
    }
    return str;
};

function editingCell(id) {
    modalForm.innerHTML = '';
    const note = workingDays.find(d => d.id === id);
    const timeStart = note ? note.timeStart : '';
    const timeEnd = note ? note.timeEnd : '';



    modalForm.insertAdjacentHTML('afterbegin', `
        <div class="modal_cell" id="modalCell">
            <div class="modal_block">
                <div class="modal_content hidden" id = 'modalContent'>
                    <div class="modal_date" id="modalId">${id}</div>
                        <div class="input_list__modal">
                            <div>
                                <label>Начало</label>
                                <input type="time" class="time" id="timeStartModal" value="${timeStart}"></input>
                            </div>
                            <div>
                                <label>Конец</label>
                                <input type="time" class="time" id="timeEndModal" value="${timeEnd}"></input>
                            </div>
                        </div>
                        <div class="modal_btn"> 
                            <button type="button" id="btnCancel" onclick="modalForm.innerHTML= ''" >Отмена</button>
                            <button type="submit" id="btnSave">Сохранить</button>
                        </div>
                </div>
            </div>
        </div>
            `);
    const modalContent = modalForm.querySelector('.modal_content');
    modalContent.classList.remove('hidden');
};

// вывод на главную страницу запись
function getNoteFunction() {
    const getDate = new Date().toLocaleDateString('ru-RU');
    const getNote = workingDays.find((d) => d.id === getDate);
    if (getNote) {
        timeStart.value = getNote.timeStart;
        timeEnd.value = getNote.timeEnd;
    }
};

function markCurrent(cell, day, month, year) {
    const now = new Date();
    if (Number(day) === now.getDate()
        && Number(month) === now.getMonth() + 1
        && Number(year) === now.getFullYear()) {
        cell.classList.add('current');
    };
};

function savedData() {
    localStorage.setItem('workingDays', JSON.stringify(workingDays));
};

function loadData() {
    const saved = localStorage.getItem('workingDays');
    if (saved) {
        try {
            workingDays = JSON.parse(saved);
        } catch (e) {
            console.error('Ошибка занрузки LocalStorage');
        };
    };
};

loadData();
getNoteFunction();