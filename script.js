let tg = window.Telegram.WebApp;
tg.expand();

let currentUser = null;

// Переключение темы
document.getElementById('themeToggle').addEventListener('click', () => {
    document.body.classList.toggle('dark');
    const isDark = document.body.classList.contains('dark');
    tg.themeParams = isDark ? { bg_color: '#1a1a1a' } : { bg_color: '#f5f5f5' };
});

// Табы
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const tabId = btn.dataset.tab;
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(tabId).classList.add('active');
        
        if (tabId === 'profile') loadProfile();
        if (tabId === 'deals') loadDeals();
    });
});

// Загрузка профиля
async function loadProfile() {
    tg.sendData(JSON.stringify({ action: 'get_profile' }));
}

// Загрузка сделок
async function loadDeals() {
    tg.sendData(JSON.stringify({ action: 'get_deals' }));
}

// Новая сделка
document.getElementById('newDealBtn')?.addEventListener('click', () => {
    document.getElementById('newDealModal').style.display = 'block';
});

document.getElementById('confirmDeal')?.addEventListener('click', () => {
    const seller = document.getElementById('sellerUsername').value;
    const type = document.getElementById('productType').value;
    const name = document.getElementById('productName').value;
    const price = document.getElementById('dealPrice').value;
    
    tg.sendData(JSON.stringify({
        action: 'create_deal',
        seller_username: seller,
        product_type: type,
        product_name: name,
        price: price
    }));
    closeModals();
});

// Пополнение
document.getElementById('depositBtn')?.addEventListener('click', () => {
    document.getElementById('depositModal').style.display = 'block';
});

// Вывод
document.getElementById('withdrawBtn')?.addEventListener('click', () => {
    document.getElementById('withdrawModal').style.display = 'block';
});

document.getElementById('confirmWithdraw')?.addEventListener('click', () => {
    const amount = document.getElementById('withdrawAmount').value;
    const method = document.getElementById('withdrawMethod').value;
    const address = document.getElementById('withdrawAddress').value;
    
    tg.sendData(JSON.stringify({
        action: 'withdraw',
        amount: amount,
        method: method,
        address: address
    }));
    closeModals();
});

// Обработка ответов от бота
tg.onEvent('message', (event) => {
    const data = JSON.parse(event.data);
    
    if (data.username) {
        // Профиль
        document.getElementById('fullName').innerText = data.full_name;
        document.getElementById('username').innerText = '@' + data.username;
        document.getElementById('rating').innerText = data.rating.toFixed(1);
        document.getElementById('totalDeals').innerText = data.total_deals;
        document.getElementById('balance').innerText = data.balance;
        
        if (data.reviews && data.reviews.length > 0) {
            let html = '';
            data.reviews.forEach(r => {
                html += `<div>⭐ ${r.stars} - ${r.text}</div>`;
            });
            document.getElementById('reviewsList').innerHTML = html;
        }
    }
    
    if (data.deals) {
        let html = '';
        data.deals.forEach(deal => {
            html += `
                <div class="deal-item">
                    <strong>${deal.name}</strong><br>
                    Цена: ${deal.price} руб.<br>
                    Статус: ${deal.status}<br>
                    ${deal.status === 'active' ? '<button onclick="confirmDeal(' + deal.id + ')">✅ Подтвердить получение</button>' : ''}
                </div>
            `;
        });
        document.getElementById('dealsList').innerHTML = html || 'Нет сделок';
    }
    
    if (data.success) {
        alert('✅ Успешно!');
        loadProfile();
        loadDeals();
        closeModals();
    }
    
    if (data.error) {
        alert('❌ Ошибка: ' + data.error);
    }
});

function confirmDeal(dealId) {
    tg.sendData(JSON.stringify({ action: 'confirm_deal', deal_id: dealId }));
}

function closeModals() {
    document.querySelectorAll('.modal').forEach(m => m.style.display = 'none');
}

// Закрытие модалок по клику на крестик
document.querySelectorAll('.close').forEach(close => {
    close.addEventListener('click', closeModals);
});

// Стартовая кнопка
document.getElementById('startBtn')?.addEventListener('click', () => {
    document.querySelector('[data-tab="deals"]').click();
});

// Проверка хеша для прямого открытия вкладки
if (window.location.hash === '#profile') {
    document.querySelector('[data-tab="profile"]').click();
} else if (window.location.hash === '#deals') {
    document.querySelector('[data-tab="deals"]').click();
}