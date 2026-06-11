// 文档数据存储
let documents = JSON.parse(localStorage.getItem('documents')) || [];
let currentEditId = null;
let lastSelectedCategory = localStorage.getItem('lastSelectedCategory') || '成品图';

// DOM元素
const serialInput = document.getElementById('serial-input');
const partInput = document.getElementById('part-input');
const versionInput = document.getElementById('version-input');
const categorySelect = document.getElementById('category-select');
const exportCategory = document.getElementById('export-category');
const addBtn = document.getElementById('add-btn');
const exportBtn = document.getElementById('export-btn');
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const clearBtn = document.getElementById('clear-btn');
const filterCategory = document.getElementById('filter-category');
const documentContainer = document.getElementById('document-container');

// 默认示例数据
const defaultDocuments = [
    { id: 1, serial: '001', part: 'A1001', version: 'V1.0', category: '成品图', addDate: '2024/1/10 10:30:00' },
    { id: 2, serial: '002', part: 'A1002', version: 'V2.1', category: '成品图', addDate: '2024/1/11 14:20:00' },
    { id: 3, serial: '003', part: 'B2001', version: 'V1.5', category: '工序图', addDate: '2024/1/12 09:15:00' },
    { id: 4, serial: '004', part: 'B2002', version: 'V3.0', category: '工序图', addDate: '2024/1/13 16:45:00' },
    { id: 5, serial: '005', part: 'C3001', version: 'V1.0', category: '加工图', addDate: '2024/1/14 11:00:00' },
    { id: 6, serial: '006', part: 'C3002', version: 'V2.0', category: '加工图', addDate: '2024/1/15 13:30:00' },
    { id: 7, serial: '007', part: 'A1003', version: 'V1.2', category: '成品图', addDate: '2024/1/16 10:00:00' },
    { id: 8, serial: '008', part: 'B2003', version: 'V1.0', category: '工序图', addDate: '2024/1/17 15:20:00' },
    { id: 9, serial: '009', part: 'C3003', version: 'V1.1', category: '加工图', addDate: '2024/1/18 09:45:00' },
    { id: 10, serial: '010', part: 'A1004', version: 'V2.0', category: '成品图', addDate: '2024/1/19 14:00:00' }
];

// 初始化页面
function init() {
    if (documents.length === 0) {
        documents = [...defaultDocuments];
        saveDocuments();
    }
    updateExistingCategories();
    categorySelect.value = lastSelectedCategory;
    renderDocuments();
    setupEventListeners();
}

// 更新现有数据中的分类
function updateExistingCategories() {
    let updated = false;
    documents.forEach(doc => {
        if (doc.category === '其他') {
            doc.category = '加工图';
            updated = true;
        }
    });
    if (updated) {
        saveDocuments();
    }
}

// 设置事件监听器
function setupEventListeners() {
    // 添加按钮点击事件
    addBtn.addEventListener('click', handleAdd);
    
    // 导出Excel按钮点击事件
    exportBtn.addEventListener('click', exportToExcel);
    
    // 搜索按钮点击事件
    searchBtn.addEventListener('click', handleSearch);
    
    // 搜索输入框回车事件
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });
    
    // 分类选择事件
    categorySelect.addEventListener('change', handleSearch);
    
    // 筛选分类事件
    filterCategory.addEventListener('change', handleFilter);
    
    // 清除按钮点击事件
    clearBtn.addEventListener('click', function() {
        searchInput.value = '';
        serialInput.value = '';
        partInput.value = '';
        versionInput.value = '';
        categorySelect.value = 'all';
        currentEditId = null;
        addBtn.textContent = '添加';
        handleSearch();
    });
    
    // 料号输入框自动大写
    partInput.addEventListener('input', function(e) {
        this.value = this.value.toUpperCase();
    });
    
    // 版本号输入框自动大写
    versionInput.addEventListener('input', function(e) {
        this.value = this.value.toUpperCase();
    });
    
    // 料号输入框回车事件
    partInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleAdd();
        }
    });
    
    // 版本号输入框回车事件
    versionInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleAdd();
        }
    });
    
    // 序号输入框回车事件
    serialInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleAdd();
        }
    });
    
    // 版本号输入框backspace事件
    versionInput.addEventListener('keydown', function(e) {
        if (e.key === 'Backspace' && this.value.length === 0) {
            e.preventDefault();
            partInput.focus();
            partInput.select();
        }
    });
    
    // 料号输入框backspace事件
    partInput.addEventListener('keydown', function(e) {
        if (e.key === 'Backspace' && this.value.length === 0) {
            e.preventDefault();
            serialInput.focus();
            serialInput.select();
        }
    });
}

// 处理添加或更新项目
function handleAdd() {
    const serial = serialInput.value.trim();
    const part = partInput.value.trim();
    const version = versionInput.value.trim();
    const category = categorySelect.value;
    
    if (!part) {
        alert('请输入料号');
        return;
    }
    
    if (!serial) {
        alert('请输入序号');
        return;
    }
    
    // 检查是否存在重复项（序号、料号、分类都相同）
    const normalizedCategory = category === 'all' ? '加工图' : category;
    const duplicate = documents.find(doc => 
        doc.serial === serial && 
        doc.part === part && 
        doc.category === normalizedCategory
    );
    
    if (duplicate && !currentEditId) {
        // 存在重复项且不是更新操作
        alert('序号、料号和分类都重复，无法添加');
        return;
    }
    
    if (currentEditId) {
        // 更新模式
        const index = documents.findIndex(d => d.id === currentEditId);
        if (index !== -1) {
            documents[index] = {
                ...documents[index],
                part: part,
                serial: serial,
                version: version,
                category: normalizedCategory,
                addDate: new Date().toLocaleString()
            };
            
            saveDocuments();
            // 保存最后选择的分类
            localStorage.setItem('lastSelectedCategory', normalizedCategory);
            lastSelectedCategory = normalizedCategory;
            renderDocuments();
            resetInputForm();
            alert('成功更新项目');
        }
    } else {
        // 添加模式
        const newDoc = {
            id: Date.now(),
            part: part,
            serial: serial,
            version: version,
            category: normalizedCategory,
            addDate: new Date().toLocaleString()
        };
        
        documents.push(newDoc);
        
        // 保存到本地存储
        saveDocuments();
        // 保存最后选择的分类
        localStorage.setItem('lastSelectedCategory', normalizedCategory);
        lastSelectedCategory = normalizedCategory;
        // 重新渲染文档列表
        renderDocuments();
        
        // 滚动到新添加的项目
        setTimeout(() => {
            const cards = document.querySelectorAll('.document-card');
            let newCard = null;
            cards.forEach(card => {
                const deleteBtn = card.querySelector('.delete-btn');
                if (deleteBtn) {
                    const onclickAttr = deleteBtn.getAttribute('onclick');
                    const cardId = parseInt(onclickAttr.match(/deleteDocument\((\d+)\)/)[1]);
                    if (cardId === newDoc.id) {
                        newCard = card;
                    }
                }
            });
            if (newCard) {
                newCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }, 100);
        
        // 自动筛选到当前添加的分类
        filterCategory.value = normalizedCategory;
        handleFilter();
        
        // 重置表单
        resetInputForm();
        
        alert('成功添加项目');
    }
}

// 处理搜索
function handleSearch() {
    const searchTerm = searchInput.value.toLowerCase();
    const category = categorySelect.value;
    
    const filteredDocuments = documents.filter(doc => {
        const matchesSearch = doc.part.toLowerCase().includes(searchTerm) || 
                           doc.serial.includes(searchTerm) ||
                           doc.version.toLowerCase().includes(searchTerm) ||
                           doc.category.toLowerCase().includes(searchTerm);
        const matchesCategory = category === 'all' || doc.category === category;
        return matchesSearch && matchesCategory;
    });
    
    renderDocuments(filteredDocuments);
}

// 处理筛选
function handleFilter() {
    const filter = filterCategory.value;
    
    if (filter === 'all') {
        renderDocuments();
    } else {
        const filteredDocuments = documents.filter(doc => doc.category === filter);
        renderDocuments(filteredDocuments);
    }
}

// 获取所有重复项的ID列表
function getDuplicateIds(docs) {
    const seen = new Map();
    const duplicateIds = [];
    
    docs.forEach(doc => {
        const key = `${doc.serial}-${doc.part}-${doc.category}`;
        if (seen.has(key)) {
            if (!duplicateIds.includes(seen.get(key))) {
                duplicateIds.push(seen.get(key));
            }
            if (!duplicateIds.includes(doc.id)) {
                duplicateIds.push(doc.id);
            }
        } else {
            seen.set(key, doc.id);
        }
    });
    
    return duplicateIds;
}

// 渲染文档列表
function renderDocuments(docs = documents) {
    // 按序号排序
    const sortedDocs = [...docs].sort((a, b) => parseInt(a.serial) - parseInt(b.serial));
    
    // 获取重复项ID列表
    const duplicateIds = getDuplicateIds(sortedDocs);
    
    documentContainer.innerHTML = '';
    
    if (sortedDocs.length === 0) {
        documentContainer.innerHTML = '<p class="no-documents">暂无文档</p>';
        return;
    }
    
    sortedDocs.forEach(doc => {
        const card = createDocumentCard(doc, duplicateIds.includes(doc.id));
        documentContainer.appendChild(card);
    });
}

// 创建文档卡片
function createDocumentCard(doc, isDuplicate = false) {
    const card = document.createElement('div');
    card.className = 'document-card';
    card.onclick = function() { selectDocument(doc); };
    
    if (isDuplicate) {
        card.style.backgroundColor = '#fff3cd';
        card.style.borderColor = '#ffeeba';
    }
    
    card.innerHTML = `
        <div class="info">
            <p class="serial">${doc.serial}</p>
            <h3>${doc.part}</h3>
            <p class="version">${doc.version || '-'}</p>
            <p class="add-date">${doc.addDate}</p>
        </div>
        <span class="category">${doc.category}</span>
        <div class="actions">
            <button class="delete-btn" onclick="event.stopPropagation(); deleteDocument(${doc.id})">删除</button>
        </div>
    `;
    
    return card;
}

// 选择文档
function selectDocument(doc) {
    serialInput.value = doc.serial;
    partInput.value = doc.part;
    versionInput.value = doc.version || '';
    categorySelect.value = doc.category;
    
    currentEditId = doc.id;
    addBtn.textContent = '更新';
}

// 重置输入表单
function resetInputForm() {
    serialInput.value = '';
    partInput.value = '';
    versionInput.value = '';
    categorySelect.value = lastSelectedCategory;
    currentEditId = null;
    addBtn.textContent = '添加';
    serialInput.focus();
}



// 删除文档
function deleteDocument(id) {
    if (confirm('确定要删除这个文档吗？')) {
        documents = documents.filter(d => d.id !== id);
        saveDocuments();
        renderDocuments();
    }
}

// 保存文档到本地存储
function saveDocuments() {
    localStorage.setItem('documents', JSON.stringify(documents));
}



// 导出到Excel
function exportToExcel() {
    // 获取导出分类
    const exportCat = exportCategory.value;
    
    // 按序号排序并根据分类筛选
    let sortedDocs = [...documents].sort((a, b) => parseInt(a.serial) - parseInt(b.serial));
    
    if (exportCat !== 'all') {
        sortedDocs = sortedDocs.filter(doc => doc.category === exportCat);
    }
    
    // 创建CSV内容，添加BOM标记以确保中文显示正常
    let csvContent = "\ufeff序号,料号,版本号,分类\n";
    
    sortedDocs.forEach(doc => {
        const row = [
            doc.serial,
            `"${doc.part}"`, // 用引号包围料号，防止包含逗号时出现问题
            `"${doc.version || ''}"`, // 用引号包围版本号
            `"${doc.category}"`
        ].join(',');
        csvContent += row + "\n";
    });
    
    // 创建Blob对象，使用utf-8编码
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    
    // 创建下载链接
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    const filename = exportCat === 'all' ? `文书管理_${new Date().toISOString().slice(0, 10)}.csv` : 
                   `文书管理_${exportCat}_${new Date().toISOString().slice(0, 10)}.csv`;
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    alert('导出成功！');
}

// 初始化应用
init();