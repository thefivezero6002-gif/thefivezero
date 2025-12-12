// Google Apps Script Web App URL - 請替換為您的實際URL
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzQTiJtXyhdG1ZGAk-zhtUHNAS4hCz_Nxw2PJts5nXUcq3cxEPec0Bwl2bJ_pmpXDkO/exec';

let currentPage = 1;
const totalPages = 2;

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    updateProgress();
    
    // 表單提交處理
    document.getElementById('surveyForm2').addEventListener('submit', handleSubmit);
    
    // 驗證複選框至少選擇一個
    setupCheckboxValidation();
});

// 下一頁
function nextPage() {
    const form1 = document.getElementById('surveyForm');
    
    // 驗證第一頁表單
    if (form1.checkValidity()) {
        currentPage = 2;
        showPage(2);
        updateProgress();
    } else {
        // 顯示驗證錯誤
        form1.reportValidity();
    }
}

// 上一頁
function prevPage() {
    currentPage = 1;
    showPage(1);
    updateProgress();
}

// 顯示指定頁面
function showPage(page) {
    const pages = document.querySelectorAll('.form-page');
    pages.forEach(p => {
        if (parseInt(p.dataset.page) === page) {
            p.classList.add('active');
        } else {
            p.classList.remove('active');
        }
    });
}

// 更新進度條
function updateProgress() {
    const progressFill = document.getElementById('progressFill');
    const currentPageSpan = document.getElementById('currentPage');
    
    const progress = (currentPage / totalPages) * 100;
    progressFill.style.width = progress + '%';
    currentPageSpan.textContent = currentPage;
}

// 設置複選框驗證
function setupCheckboxValidation() {
    const checkboxGroups = ['food', 'drink', 'stay', 'travel'];
    
    checkboxGroups.forEach(groupName => {
        const checkboxes = document.querySelectorAll(`input[name="${groupName}"]`);
        checkboxes.forEach(checkbox => {
            checkbox.addEventListener('change', function() {
                // 移除之前的錯誤標記
                const group = this.closest('.form-group');
                const errorMsg = group.querySelector('.error-message');
                if (errorMsg) {
                    errorMsg.remove();
                }
            });
        });
    });
}

// 驗證複選框組
function validateCheckboxGroup(groupName) {
    const checkboxes = document.querySelectorAll(`input[name="${groupName}"]:checked`);
    return checkboxes.length > 0;
}

// 獲取複選框值（多選）
function getCheckboxValues(groupName) {
    const checkboxes = document.querySelectorAll(`input[name="${groupName}"]:checked`);
    return Array.from(checkboxes).map(cb => cb.value).join(', ');
}

// 處理表單提交
async function handleSubmit(e) {
    e.preventDefault();
    
    // 驗證所有必填的複選框組
    const checkboxGroups = [
        { name: 'food', label: '飲食習慣' },
        { name: 'drink', label: '飲品偏好' },
        { name: 'stay', label: '住宿偏好' },
        { name: 'travel', label: '旅遊偏好' }
    ];
    
    let isValid = true;
    checkboxGroups.forEach(group => {
        if (!validateCheckboxGroup(group.name)) {
            isValid = false;
            showCheckboxError(group.name, `${group.label}至少需要選擇一項`);
        }
    });
    
    if (!isValid) {
        return;
    }
    
    // 收集表單數據
    const formData = collectFormData();
    
    // 顯示載入狀態
    const submitBtn = document.querySelector('.btn-submit');
    submitBtn.disabled = true;
    submitBtn.classList.add('loading');
    submitBtn.textContent = '提交中...';
    
    try {
        // 發送到Google Apps Script
        const response = await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });
        
        // 由於使用no-cors模式，無法直接讀取響應
        // 但數據應該已經發送成功
        showSuccessMessage();
        
        // 重置表單
        setTimeout(() => {
            resetForm();
        }, 3000);
        
    } catch (error) {
        console.error('提交錯誤:', error);
        showErrorMessage('提交失敗，請檢查網路連線或稍後再試。');
    } finally {
        submitBtn.disabled = false;
        submitBtn.classList.remove('loading');
        submitBtn.textContent = '提交問卷';
    }
}

// 收集表單數據
function collectFormData() {
    const form1 = document.getElementById('surveyForm');
    const form2 = document.getElementById('surveyForm2');
    
    // 生成ID（使用時間戳和隨機數）
    const id = 'ID_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    
    // 獲取時間戳
    const timestamp = new Date().toLocaleString('zh-TW', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });
    
    return {
        id: id,
        name: form1.querySelector('#name').value.trim(),
        email: form1.querySelector('#email').value.trim(),
        gender: form1.querySelector('#gender').value,
        age: form1.querySelector('#age').value,
        transportation: form1.querySelector('#transportation').value,
        interest: form1.querySelector('#interest').value.trim(),
        feedback: form1.querySelector('#feedback').value.trim(),
        food: getCheckboxValues('food'),
        drink: getCheckboxValues('drink'),
        stay: getCheckboxValues('stay'),
        travel: getCheckboxValues('travel'),
        timestamp: timestamp
    };
}

// 顯示複選框錯誤
function showCheckboxError(groupName, message) {
    const group = document.querySelector(`input[name="${groupName}"]`).closest('.form-group');
    const existingError = group.querySelector('.error-message');
    
    if (!existingError) {
        const errorMsg = document.createElement('div');
        errorMsg.className = 'error-message';
        errorMsg.style.color = '#ff006e';
        errorMsg.style.fontSize = '0.9em';
        errorMsg.style.marginTop = '5px';
        errorMsg.textContent = message;
        group.appendChild(errorMsg);
    }
}

// 顯示成功訊息
function showSuccessMessage() {
    const successMsg = document.getElementById('successMessage');
    const errorMsg = document.getElementById('errorMessage');
    const forms = document.querySelectorAll('.form-page');
    
    forms.forEach(form => form.classList.remove('active'));
    errorMsg.classList.remove('active');
    successMsg.classList.add('active');
}

// 顯示錯誤訊息
function showErrorMessage(message) {
    const successMsg = document.getElementById('successMessage');
    const errorMsg = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');
    
    errorText.textContent = message;
    successMsg.classList.remove('active');
    errorMsg.classList.add('active');
}

// 重置表單
function resetForm() {
    document.getElementById('surveyForm').reset();
    document.getElementById('surveyForm2').reset();
    
    // 清除所有錯誤訊息
    document.querySelectorAll('.error-message').forEach(msg => {
        if (msg.parentElement.classList.contains('form-group')) {
            msg.remove();
        }
    });
    
    // 回到第一頁
    currentPage = 1;
    showPage(1);
    updateProgress();
    
    // 隱藏成功/錯誤訊息
    document.getElementById('successMessage').classList.remove('active');
    document.getElementById('errorMessage').classList.remove('active');
    
    // 顯示表單
    document.getElementById('surveyForm').classList.add('active');
}

