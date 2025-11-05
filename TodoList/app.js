// To-Do List 应用核心逻辑

// 获取DOM元素
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const taskCount = document.getElementById('taskCount');
const filterBtns = document.querySelectorAll('.filter-btn');
const clearCompletedBtn = document.getElementById('clearCompleted');

// 常量定义
const STORAGE_KEY = 'todo_list_tasks';
const FILTER_KEY = 'todo_list_filter';

// 任务数据
let tasks = [];
let currentFilter = 'all';

// 初始化应用
function init() {
    // 从本地存储加载数据
    loadFromStorage();
    
    // 绑定事件监听器
    addTaskBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });
    
    // 绑定过滤器按钮事件
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            currentFilter = btn.getAttribute('data-filter');
            updateFilterButtons();
            renderTasks();
            saveFilterToStorage();
        });
    });
    
    // 绑定清除已完成按钮事件
    clearCompletedBtn.addEventListener('click', clearCompletedTasks);
    
    // 更新过滤器按钮状态
    updateFilterButtons();
    
    // 初始化渲染
    renderTasks();
}

// 从本地存储加载任务数据
function loadFromStorage() {
    try {
        // 加载任务数据
        const savedTasks = localStorage.getItem(STORAGE_KEY);
        if (savedTasks) {
            tasks = JSON.parse(savedTasks);
        }
        
        // 加载过滤状态
        const savedFilter = localStorage.getItem(FILTER_KEY);
        if (savedFilter) {
            currentFilter = savedFilter;
        }
    } catch (error) {
        console.error('加载本地存储数据失败:', error);
        // 如果加载失败，使用空数组
        tasks = [];
    }
}

// 保存任务数据到本地存储
function saveToStorage() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
        console.error('保存到本地存储失败:', error);
    }
}

// 保存过滤状态到本地存储
function saveFilterToStorage() {
    try {
        localStorage.setItem(FILTER_KEY, currentFilter);
    } catch (error) {
        console.error('保存过滤状态失败:', error);
    }
}

// 添加新任务
function addTask() {
    const taskText = taskInput.value.trim();
    
    if (taskText) {
        const newTask = {
            id: Date.now(),
            text: taskText,
            completed: false
        };
        
        tasks.push(newTask);
        taskInput.value = '';
        saveToStorage(); // 保存到本地存储
        renderTasks();
    }
}

// 删除任务
function deleteTask(taskId) {
    tasks = tasks.filter(task => task.id !== taskId);
    saveToStorage(); // 保存到本地存储
    renderTasks();
}

// 切换任务完成状态
function toggleTaskStatus(taskId) {
    tasks = tasks.map(task => {
        if (task.id === taskId) {
            return { ...task, completed: !task.completed };
        }
        return task;
    });
    saveToStorage(); // 保存到本地存储
    renderTasks();
}

// 清除已完成任务
function clearCompletedTasks() {
    tasks = tasks.filter(task => !task.completed);
    saveToStorage(); // 保存到本地存储
    renderTasks();
}

// 更新过滤器按钮状态
function updateFilterButtons() {
    filterBtns.forEach(btn => {
        if (btn.getAttribute('data-filter') === currentFilter) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

// 根据当前过滤器筛选任务
function getFilteredTasks() {
    switch (currentFilter) {
        case 'active':
            return tasks.filter(task => !task.completed);
        case 'completed':
            return tasks.filter(task => task.completed);
        default:
            return tasks;
    }
}

// 更新任务统计
function updateTaskCount() {
    const activeTasks = tasks.filter(task => !task.completed);
    taskCount.textContent = `待办任务: ${activeTasks.length}`;
}

// 渲染任务列表
function renderTasks() {
    taskList.innerHTML = '';
    const filteredTasks = getFilteredTasks();
    
    if (filteredTasks.length === 0) {
        const emptyMessage = document.createElement('div');
        emptyMessage.className = 'empty-message';
        emptyMessage.textContent = '暂无任务';
        emptyMessage.style.textAlign = 'center';
        emptyMessage.style.padding = '20px';
        emptyMessage.style.color = '#888';
        taskList.appendChild(emptyMessage);
    } else {
        filteredTasks.forEach(task => {
            const taskItem = document.createElement('div');
            taskItem.className = `task-item ${task.completed ? 'completed' : ''}`;
            
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.className = 'task-checkbox';
            checkbox.checked = task.completed;
            checkbox.addEventListener('change', () => toggleTaskStatus(task.id));
            
            const taskTextElement = document.createElement('span');
            taskTextElement.className = 'task-text';
            taskTextElement.textContent = task.text;
            
            const deleteButton = document.createElement('button');
            deleteButton.className = 'delete-btn';
            deleteButton.textContent = '删除';
            deleteButton.addEventListener('click', () => deleteTask(task.id));
            
            taskItem.appendChild(checkbox);
            taskItem.appendChild(taskTextElement);
            taskItem.appendChild(deleteButton);
            
            taskList.appendChild(taskItem);
        });
    }
    
    updateTaskCount();
}

// 启动应用
init();