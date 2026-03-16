// 頁籤切換 (主關卡)
function openTab(tabName) {
    let tabcontent = document.getElementsByClassName("tab-content");
    for (let i = 0; i < tabcontent.length; i++) {
        tabcontent[i].style.display = "none";
    }
    let tablinks = document.getElementsByClassName("tab-btn");
    for (let i = 0; i < tablinks.length; i++) {
        tablinks[i].classList.remove("active");
    }

    let targetTab = document.getElementById(tabName);
    targetTab.style.display = "block";

    // 🌟 關鍵修正：自動找到這個主關卡裡的第一個子頁籤，並觸發點擊！
    let firstSubTabBtn = targetTab.querySelector('.sub-tab-btn');
    if (firstSubTabBtn) {
        firstSubTabBtn.click();
    }
    // 確保按鈕顏色會正確切換 (加上 .classList 防呆檢查，避免載入時當機！)
    if (window.event && window.event.currentTarget && window.event.currentTarget.classList) {
        window.event.currentTarget.classList.add("active");
    }
}
// 變數與元素
let currentBoxCount = 2;
let currentWeightCount = 1;

const beam = document.getElementById('beam');
const objR = document.getElementById('obj-resistance');
const objE = document.getElementById('obj-effort');
const boxStack = document.getElementById('box-stack');
const weightStack = document.getElementById('weight-stack');
const fulcrum = document.getElementById('fulcrum');

const sliderF = document.getElementById('slider-fulcrum');
const sliderR = document.getElementById('slider-resistance');
const sliderE = document.getElementById('slider-effort');

// 數量調整：箱子上限5，砝碼上限3
function changeQty(type, delta) {
    if (type === 'box') {
        currentBoxCount = Math.max(1, Math.min(5, currentBoxCount + delta));
        document.getElementById('display-box-count').innerText = currentBoxCount;
    } else {
        currentWeightCount = Math.max(1, Math.min(3, currentWeightCount + delta));
        document.getElementById('display-weight-count').innerText = currentWeightCount;
    }
    fullUpdate();
}

function updateItemStacks() {
    boxStack.innerHTML = '';
    for (let i = 0; i < currentBoxCount; i++) {
        const box = document.createElement('div');
        box.className = 'box-item';
        box.innerText = '1kg';
        boxStack.appendChild(box);
    }
    weightStack.innerHTML = '';
    for (let i = 0; i < currentWeightCount; i++) {
        const weight = document.createElement('div');
        weight.className = 'weight-mini';
        weight.innerText = '2kg';
        weightStack.appendChild(weight);
    }
}

function updateSeesaw() {
    let weightL = currentBoxCount * 1;
    let weightR = currentWeightCount * 2;

    let posF = parseInt(sliderF.value);
    let posL = parseInt(sliderR.value);
    let posR = parseInt(sliderE.value);

    // 更新視覺位置：支點與物品
    fulcrum.style.left = (posF * 10) + '%';
    objR.style.left = (posL * 10) + '%';
    objE.style.left = (posR * 10) + '%';

    // 計算力臂
    let armL = Math.abs(posL - posF);
    let armR = Math.abs(posR - posF);

    // 計算力矩 [cite: 10]
    let torqueL = weightL * armL;
    let torqueR = weightR * armR;

    // 計算旋轉角度
    let netTorque = 0;
    if (posL < posF) netTorque -= torqueL; else netTorque += torqueL;
    if (posR > posF) netTorque += torqueR; else netTorque -= torqueR;

    let angle = Math.max(-20, Math.min(20, netTorque * 1.5));
    beam.style.transformOrigin = `${posF * 10}% 50%`;
    beam.style.transform = `rotate(${angle}deg)`;

    // 更新儀表板
    document.getElementById('val-r-weight').innerText = weightL;
    document.getElementById('val-r-arm').innerText = armL;
    document.getElementById('val-r-torque').innerText = torqueL;
    document.getElementById('val-e-weight').innerText = weightR;
    document.getElementById('val-e-arm').innerText = armR;
    document.getElementById('val-e-torque').innerText = torqueR;

    const statusText = document.getElementById('balance-status');
    if (netTorque === 0) {
        statusText.innerText = "✨ 完美平衡！";
        statusText.style.color = "#52c41a";
    } else {
        statusText.innerText = netTorque < 0 ? "向左傾斜 📦" : "向右傾斜 ⚖️";
        statusText.style.color = netTorque < 0 ? "#ff4d4f" : "#1890ff";
    }
}
// 1. 定義整合版工具資料庫 (新增圖示與動畫類型)
// 1. 定義整合版工具資料庫 (調整了拔釘錘等工具的目標次數，讓漸進效果更明顯)
const toolsData = {
    // 【第一類：支點在中間】
    'scissors': { name: '剪刀', desc: '最常見的槓桿工具。轉軸是支點。', f: '轉軸處', e: '手把處', r: '刀刃處', formula: '施力臂 ≈ 抗力臂（不省力也不費力）', type: '第一類槓桿', target: 3, action: '剪斷紙張', icon: '✂️', targetIcon: '📄', animClass: 'chop' },
    'hammer': { name: '拔釘錘', desc: '長長的握柄讓施力臂變很大，產生極大省力效果。', f: '鎚頭圓弧處', e: '長柄末端', r: '夾釘子處', formula: '施力臂 ≫ 抗力臂（極度省力）', type: '第一類槓桿', target: 1, action: '拔出鐵釘', icon: '🔨', targetIcon: '📍', animClass: 'pry' },
    'pliers': { name: '老虎鉗', desc: '手柄比夾口長很多，用來剪斷堅硬金屬。', f: '轉動軸心', e: '長把手處', r: '鉗口處', formula: '施力臂 > 抗力臂（省力）', type: '第一類槓桿', target: 2, action: '剪斷鐵絲', icon: '✂️', targetIcon: '📎', animClass: 'chop' },

    // 【第二類：抗力點在中間】
    'opener': { name: '開瓶器', desc: '施力臂永遠大於抗力臂，是必定省力的設計。', f: '頂住瓶蓋中心處', e: '手柄末端', r: '鉤住瓶蓋邊緣處', formula: '施力臂 > 抗力臂（必定省力）', type: '第二類槓桿', target: 1, action: '撬開瓶蓋', icon: '🥄', targetIcon: '🍾', animClass: 'pry' },
    'wheelbarrow': { name: '獨輪車', desc: '把重物放靠近輪子（支點），操作起來更輕鬆。', f: '前方輪胎軸心', e: '後方把手', r: '車斗放重物處', formula: '施力臂 > 抗力臂（省力）', type: '第二類槓桿', target: 3, action: '抬起重物', icon: '🛒', targetIcon: '🧱', animClass: 'lift' },
    'cutter': { name: '裁紙刀', desc: '利用長柄來增加施力臂，切開厚紙更容易。', f: '刀刃連接處', e: '長把手處', r: '切紙位置', formula: '施力臂 > 抗力臂（省力）', type: '第二類槓桿', target: 3, action: '切開厚紙', icon: '🔪', targetIcon: '📦', animClass: 'chop' },

    // 【第三類：施力點在中間】
    'tongs': { name: '麵包夾', desc: '為了夾取方便，犧牲了省力，施力點離支點很近。', f: '頂部 U 型轉折處', e: '按壓夾子中間', r: '接觸麵包處', formula: '施力臂 < 抗力臂（費力但方便）', type: '第三類槓桿', target: 5, action: '夾起麵包', icon: '🥢', targetIcon: '🥐', animClass: 'pinch' },
    'tweezers': { name: '鑷子', desc: '雖然費力，但能進行極小零件的精細操作。', f: '最上方連接處', e: '捏住鑷子中間', r: '前端尖頭處', formula: '施力臂 < 抗力臂（費力但精密）', type: '第三類槓桿', target: 5, action: '夾取零件', icon: '🥢', targetIcon: '🔩', animClass: 'pinch' },
    'chopsticks': { name: '筷子', desc: '典型「延伸手指」設計，雖然最費力，但最靈活。', f: '虎口支撐點', e: '手指撥動處', r: '夾取食物處', formula: '施力臂 < 抗力臂（費力但極度靈活）', type: '第三類槓桿', target: 5, action: '夾起滷蛋', icon: '🥢', targetIcon: '🥚', animClass: 'pinch' }
};
// 2. 遊戲狀態變數 (不變)
let currentClicks = 0;
let targetClicks = 0;
let currentToolName = "";

// 3. 統一的工具選擇函式
function selectTool(toolKey) {
    const data = toolsData[toolKey];
    if (!data) return;

    // --- A. 更新上方簡略說明區 ---
    document.getElementById('analysis-info').style.display = 'block';
    document.getElementById('placeholder-text').style.display = 'none';

    // 簡化標題與原理
    document.getElementById('info-title').innerText = data.name;
    document.getElementById('formula-text').innerText = data.formula.split('（')[1].replace('）', ''); // 只取「省力」、「費力」等關鍵字

    // 簡化描述 (精簡化)
    document.getElementById('info-summary').innerText = `💡 ${data.desc}`;

    // 更新三點位置
    document.getElementById('point-f').innerText = data.f;
    document.getElementById('point-e').innerText = data.e;
    document.getElementById('point-r').innerText = data.r;

    // --- B. 渲染動畫舞台 (維持原邏輯) ---
    const displayArea = document.getElementById('active-tool-display');
    displayArea.innerHTML = `
        <div id="anim-stage" class="anim-container" style="--progress: 0;">
            <div id="tool-emoji" class="tool-part anim-${data.animClass}">${data.icon}</div>
            <div id="target-emoji" class="target-obj anim-target-${data.animClass}">
                <div class="target-half target-left">${data.targetIcon}</div>
                <div class="target-half target-right">${data.targetIcon}</div>
            </div>
        </div>
    `;

    currentToolName = data.name;
    targetClicks = data.target;
    currentClicks = 0;
    updateProgressBar();

    document.getElementById('tool-name').innerText = `使用工具：${data.name}`;
    document.getElementById('click-hint').innerText = `目標：按滿 ${targetClicks} 下來 ${data.action}！`;
    updateProgressBar();
}

// 4. 點擊出力按鈕的邏輯
function handleActionClick() {
    if (targetClicks === 0) {
        alert("請先從上方選擇一種工具喔！");
        return;
    }

    if (currentClicks < targetClicks) {
        currentClicks++;
        updateProgressBar();

        const stage = document.getElementById('anim-stage');
        let progress = currentClicks / targetClicks;

        if (stage) {
            stage.style.setProperty('--progress', progress);
            stage.classList.add('is-acting');
            setTimeout(() => {
                stage.classList.remove('is-acting');
            }, 150);
        }

        // 當點擊次數達標時
        if (currentClicks >= targetClicks) {
            if (stage) stage.classList.add('is-finished');

            // 🌟 1. 播放完 0.6 秒的完成動畫後，顯示自訂視窗
            setTimeout(() => {
                showSuccessModal(currentToolName, targetClicks);

                // 🌟 2. 視窗停留 1 秒後，自動關閉並重置畫面
                setTimeout(() => {
                    closeSuccessModal();

                    // 重置進度與畫面，讓學生可以選下一個
                    currentClicks = 0;
                    updateProgressBar();
                    if (stage) {
                        stage.classList.remove('is-finished');
                        stage.style.setProperty('--progress', 0);
                    }
                }, 1000); // 1000 毫秒 = 1 秒

            }, 600);
        }
    }
}

// ==========================================
// 🌟 控制自訂彈出視窗的函式
// ==========================================
function showSuccessModal(toolName, clicks) {
    const modal = document.getElementById('success-modal');
    // 動態更新視窗內的文字
    document.getElementById('modal-desc').innerText = `使用 ${toolName} 順利完成了任務！\n(總共出力了 ${clicks} 次)`;
    modal.classList.add('show');
}

function closeSuccessModal() {
    const modal = document.getElementById('success-modal');
    modal.classList.remove('show');
}

// 5. 更新能量條畫面
function updateProgressBar() {
    const percentage = (targetClicks === 0) ? 0 : (currentClicks / targetClicks) * 100;

    const bar = document.getElementById('energy-bar-fill');
    if (bar) bar.style.width = percentage + '%';

    const statusEl = document.getElementById('click-status');
    if (statusEl) statusEl.innerText = `已出力：${currentClicks} / ${targetClicks}`;
}

// 子頁籤切換函式 (修正隱藏範圍)
function openSubTab(subTabId) {
    let targetSubTab = document.getElementById(subTabId);

    // 🌟 關鍵修正：先找到這個子頁籤所屬的「主關卡」，把影響範圍限制在裡面
    let parentTab = targetSubTab.closest('.tab-content');
    if (!parentTab) return;

    // 1. 只隱藏「該主關卡內」的子頁內容
    let subContents = parentTab.getElementsByClassName("sub-tab-content");
    for (let i = 0; i < subContents.length; i++) {
        subContents[i].style.display = "none";
        subContents[i].classList.remove("active");
    }

    // 2. 只取消「該主關卡內」子頁按鈕的 active 狀態
    let subBtns = parentTab.getElementsByClassName("sub-tab-btn");
    for (let i = 0; i < subBtns.length; i++) {
        subBtns[i].classList.remove("active");
    }

    // 3. 顯示點選的子頁並啟動按鈕顏色
    targetSubTab.style.display = "block";
    targetSubTab.classList.add("active");

    // 確保按鈕顏色會正確切換 (加上 .classList 防呆檢查，避免載入時當機！)
    if (window.event && window.event.currentTarget && window.event.currentTarget.classList) {
        window.event.currentTarget.classList.add("active");
    }
}

function fullUpdate() {
    updateItemStacks();
    updateSeesaw();
}

sliderF.addEventListener('input', updateSeesaw);
sliderR.addEventListener('input', updateSeesaw);
sliderE.addEventListener('input', updateSeesaw);

// 初始執行
fullUpdate();

// ==========================================
// 🌟 第二關：輪軸魔法鎮邏輯
// ==========================================

// --- 方案一：魔法城門 ---
let gateMode = "";
let gateProgress = 0;
let gateCurrentRotation = 0;

function setGateMode(mode) {
    gateMode = mode;
    gateProgress = 0;
    gateCurrentRotation = 0;

    // 重置畫面
    document.getElementById('gate-progress-bar').style.width = '0%';
    document.getElementById('gate-progress-text').innerText = '0%';
    document.getElementById('magic-wheel').style.transform = `rotate(0deg)`;

    const title = document.getElementById('gate-status-title');
    const hint = document.getElementById('gate-hint');
    const btnTurn = document.getElementById('btn-turn-gate');

    // 依據選擇改變設定
    if (mode === 'wheel') {
        title.innerText = "【省力模式】施力在輪";
        title.style.color = "#4caf50";
        hint.innerText = "輕鬆，但需要轉很多次 (距離長)！";
        btnTurn.style.backgroundColor = "#4caf50";
        btnTurn.innerText = "轉動城門！ (輕鬆點擊)";
    } else {
        title.innerText = "【費力模式】施力在軸";
        title.style.color = "#f44336";
        hint.innerText = "很重！但只要轉幾次就能開門 (距離短)！";
        btnTurn.style.backgroundColor = "#f44336";
        btnTurn.innerText = "用力推！！ (需要大力點擊)";
    }
}

function turnGate() {
    if (!gateMode) {
        alert("請先選擇要抓「外圈」還是「中心」！");
        return;
    }
    if (gateProgress >= 100) return;

    let increment = 0;
    let rotationStep = 0;

    if (gateMode === 'wheel') {
        increment = 10; // 要點 10 次
        rotationStep = 36; // 每次轉 36 度
        // 按鈕視覺回饋 (輕鬆)
        const btn = document.getElementById('btn-turn-gate');
        btn.style.transform = "scale(0.95)";
        setTimeout(() => btn.style.transform = "scale(1)", 100);
    } else if (gateMode === 'axle') {
        increment = 34; // 要點 3 次 (34*3 = 102)
        rotationStep = 120; // 每次轉 120 度
        // 按鈕視覺回饋 (費力震動)
        const btn = document.getElementById('btn-turn-gate');
        btn.classList.add('shake-anim');
        setTimeout(() => btn.classList.remove('shake-anim'), 400);
    }

    gateProgress += increment;
    gateCurrentRotation += rotationStep;

    if (gateProgress > 100) gateProgress = 100;

    // 更新畫面
    document.getElementById('gate-progress-bar').style.width = gateProgress + '%';
    document.getElementById('gate-progress-text').innerText = Math.floor(gateProgress) + '%';
    document.getElementById('magic-wheel').style.transform = `rotate(${gateCurrentRotation}deg)`;

    // 完成判定
    if (gateProgress >= 100) {
        setTimeout(() => {
            let msg = gateMode === 'wheel' ? "雖然按了很多次，但手一點都不痠！這就是省力！" : "手好痠啊！但只按了三次門就開了！這就是省時方便！";
            document.getElementById('modal-desc').innerText = msg;

            const modal = document.getElementById('success-modal');
            modal.classList.add('show');
            setTimeout(() => { modal.classList.remove('show'); }, 2000);
        }, 500);
    }
}


// --- 方案三：生活工具分類 ---
const wheelTools = [
    // 施力在「輪」 (省力)
    { id: 'w1', name: '🚰 水龍頭', type: 'wheel' },
    { id: 'w2', name: '🪛 螺絲起子', type: 'wheel' },
    { id: 'w3', name: '🏎️ 方向盤', type: 'wheel' },
    { id: 'w4', name: '🚪 喇叭鎖門把', type: 'wheel' },
    { id: 'w5', name: '✏️ 削鉛筆機', type: 'wheel' }, // 🌟 新增

    // 施力在「軸」 (費力但方便/省時)
    { id: 'a1', name: '🥖 擀麵棍', type: 'axle' },
    { id: 'a2', name: '🚁 竹蜻蜓', type: 'axle' },
    { id: 'a3', name: '🎡 摩天輪', type: 'axle' },
    { id: 'a4', name: '💨 電風扇', type: 'axle' },
    { id: 'a5', name: '🚲 腳踏車', type: 'axle' }   // 🌟 新增
];

let selectedToolId = null;
let correctlyPlacedCount = 0;

// 請確認這段程式碼存在於 leverscript.js
function initWheelLifeGame() {
    const pool = document.getElementById('unassigned-tools');
    if (!pool) return;

    pool.innerHTML = '';
    document.getElementById('zone-wheel').innerHTML = '';
    document.getElementById('zone-axle').innerHTML = '';
    correctlyPlacedCount = 0;
    selectedToolId = null;

    // 重新隨機排序工具
    const shuffledTools = [...wheelTools].sort(() => Math.random() - 0.5);

    shuffledTools.forEach(tool => {
        const btn = document.createElement('div');
        btn.className = 'wheel-tool-item';
        btn.id = tool.id;
        btn.innerText = tool.name;
        btn.onclick = () => selectWheelTool(tool.id);
        pool.appendChild(btn);
    });
}

function selectWheelTool(id) {
    // 移除其他項目的選取狀態
    document.querySelectorAll('.wheel-tool-item').forEach(el => el.classList.remove('selected'));

    selectedToolId = id;
    document.getElementById(id).classList.add('selected');
}

function placeTool(targetZone) {
    if (!selectedToolId) return;

    const toolData = wheelTools.find(t => t.id === selectedToolId);
    const toolElement = document.getElementById(selectedToolId);

    if (toolData.type === targetZone) {
        // 答對了！移動元素
        toolElement.classList.remove('selected');
        toolElement.onclick = null; // 放置後不可再點擊
        document.getElementById(`zone-${targetZone}`).appendChild(toolElement);
        selectedToolId = null;
        correctlyPlacedCount++;

        if (correctlyPlacedCount === wheelTools.length) {
            setTimeout(() => {
                document.getElementById('modal-desc').innerText = "太厲害了！你已經完全掌握輪軸的分類了！";
                const modal = document.getElementById('success-modal');
                modal.classList.add('show');
                setTimeout(() => { modal.classList.remove('show'); }, 2000);
            }, 300);
        }
    } else {
        // 答錯了！震動提示
        toolElement.classList.add('shake-anim');
        setTimeout(() => toolElement.classList.remove('shake-anim'), 400);
    }
}

// 網頁載入時初始化分類遊戲
window.addEventListener('DOMContentLoaded', (event) => {
    initWheelLifeGame();
});
// ==========================================
// 🏗️ 第三關：滑輪營邏輯
// ==========================================

// --- 第一關：升旗大作戰 ---
let flagClicks = 0;
const flagTarget = 5;

function pullFlag() {
    if (flagClicks >= flagTarget) return;

    flagClicks++;
    let progress = flagClicks / flagTarget;

    // 更新畫面
    document.querySelector('.flag-stage').style.setProperty('--flag-progress', progress);
    document.getElementById('flag-progress-bar').style.width = (progress * 100) + '%';
    document.getElementById('flag-progress-text').innerText = `${flagClicks} / ${flagTarget}`;

    if (flagClicks === flagTarget) {
        setTimeout(() => {
            document.getElementById('modal-desc').innerText = "升旗成功！\n你有發現嗎？手往下拉，旗子卻往上升，這就是定滑輪「改變施力方向」的魔法！";
            showSuccessModal('定滑輪', flagClicks);
            setTimeout(closeSuccessModal, 2000);

            // 2秒後自動重置
            setTimeout(() => {
                flagClicks = 0;
                document.querySelector('.flag-stage').style.setProperty('--flag-progress', 0);
                document.getElementById('flag-progress-bar').style.width = '0%';
                document.getElementById('flag-progress-text').innerText = `0 / ${flagTarget}`;
            }, 2000);
        }, 300);
    }
}

// --- 第二關：工地拉力賽 ---
let fixedRaceClicks = 0;
const fixedRaceTarget = 5; // 定滑輪比較費力，但只要點 5 次 (距離短)

let movableRaceClicks = 0;
const movableRaceTarget = 10; // 動滑輪省力，但要點 10 次 (距離長，要拉兩倍繩子)

function pullRace(type) {
    if (type === 'fixed') {
        if (fixedRaceClicks >= fixedRaceTarget) return;

        fixedRaceClicks++;
        let progress = fixedRaceClicks / fixedRaceTarget;

        // ✨ 視覺回饋強化：強烈震動與沉重紅底閃爍
        event.currentTarget.classList.add('shake-anim');
        const box = document.getElementById('stage-fixed');
        box.style.backgroundColor = "#ffebee"; // 淺紅色
        setTimeout(() => {
            event.target.classList.remove('shake-anim');
            box.style.backgroundColor = "#f5f5f5";
        }, 200);

        document.getElementById('stage-fixed').style.setProperty('--race-progress', progress);
        document.getElementById('txt-race-fixed').innerText = `${fixedRaceClicks} / ${fixedRaceTarget} 次`;

        // 在 pullRace(type === 'fixed') 裡面找到這行並替換：
        if (fixedRaceClicks === fixedRaceTarget) {
            checkRaceWin('定滑輪', '雖然拉得很辛苦，但只拉了一點點距離就到了！', fixedRaceClicks);
        }
    }
    else if (type === 'movable') {
        if (movableRaceClicks >= movableRaceTarget) return;

        movableRaceClicks++;
        let progress = movableRaceClicks / movableRaceTarget;

        // ✨ 視覺回饋強化：輕快縮放與省力綠底閃爍
        event.currentTarget.style.transform = "scale(0.95)";
        const box = document.getElementById('stage-movable');
        box.style.backgroundColor = "#e8f5e9"; // 淺綠色
        setTimeout(() => {
            event.target.style.transform = "scale(1)";
            box.style.backgroundColor = "#f5f5f5";
        }, 100);

        document.getElementById('stage-movable').style.setProperty('--race-progress', progress);
        document.getElementById('txt-race-movable').innerText = `${movableRaceClicks} / ${movableRaceTarget} 次`;

        // 在 pullRace(type === 'movable') 裡面找到這行並替換：
        if (movableRaceClicks === movableRaceTarget) {
            checkRaceWin('動滑輪', '拉起來好輕鬆！可是拉了好久才把水泥袋升到頂端！', movableRaceClicks);
        }
    }
}

function checkRaceWin(toolName, msg, clicks) {
    setTimeout(() => {
        showSuccessModal(toolName, clicks);
        // ✨ 將自訂訊息與正確的出力次數結合在一起顯示
        document.getElementById('modal-desc').innerText = `${msg}\n(總共拉了 ${clicks} 次繩子)`;

        // ⏱️ 要調整視窗顯示的時間，請修改這裡的數字！
        // 2000 代表 2000毫秒 (也就是 2秒) 後自動關閉
        setTimeout(closeSuccessModal, 2000);
    }, 300);
}
// --- 重置工地拉力賽 ---
function resetRace() {
    // 歸零定滑輪
    fixedRaceClicks = 0;
    document.getElementById('stage-fixed').style.setProperty('--race-progress', 0);
    document.getElementById('txt-race-fixed').innerText = `0 / ${fixedRaceTarget} 次`;

    // 歸零動滑輪
    movableRaceClicks = 0;
    document.getElementById('stage-movable').style.setProperty('--race-progress', 0);
    document.getElementById('txt-race-movable').innerText = `0 / ${movableRaceTarget} 次`;
}
// ==========================================
// ⚙️ 第四關：齒輪坊邏輯
// ==========================================

// --- 關卡一：方向大偵測 ---
function toggleGearConnection(type) {
    const gear1 = document.getElementById('dir-gear-1');
    const gear2 = document.getElementById('dir-gear-2');
    const gear2Arrow = document.getElementById('dir-gear-2-arrow');
    const chain = document.getElementById('dir-chain');
    const btnDirect = document.getElementById('btn-dir-direct');
    const btnChain = document.getElementById('btn-dir-chain');

    // 重置樣式
    btnDirect.classList.remove('active');
    btnDirect.style.backgroundColor = '';
    btnChain.classList.remove('active');
    btnChain.style.backgroundColor = '';
    gear2.classList.remove('spin-cw', 'spin-ccw');

    if (type === 'direct') {
        // 直接扣合模式
        btnDirect.classList.add('active');
        btnDirect.style.backgroundColor = '#e0f7fa';
        gear2.style.left = '145px';
        gear2Arrow.style.left = '200px';
        chain.style.display = 'none';

        void gear2.offsetWidth;
        gear2.classList.add('spin-ccw');

        // 箭頭翻轉：向左
        gear2Arrow.style.transform = 'translateX(-50%) scaleX(-1)';
    } else {
        // 鏈條連接模式
        btnChain.classList.add('active');
        btnChain.style.backgroundColor = '#e0f7fa';

        gear2.style.left = '180px';
        gear2Arrow.style.left = '235px';

        // ✨ 修正：顯示鏈條並將寬度設為 250px，才能連接兩顆齒輪
        chain.style.display = 'block';
        chain.style.width = '250px';

        void gear2.offsetWidth;
        gear2.classList.add('spin-cw');

        // 箭頭轉回正向：向右
        gear2Arrow.style.transform = 'translateX(-50%) scaleX(1)';
    }
}
// --- 關卡二：單車變速器 ---
let bikeGearRatio = 2; // 預設 2檔 (前大後小，比值2)
let currentPedalAngle = 0;
let currentWheelAngle = 0;

function shiftBikeGear(level) {
    const frontGear = document.getElementById('bike-front');
    const rearGear = document.getElementById('bike-rear');
    const desc = document.getElementById('bike-desc-speed');
    const btnPedal = document.getElementById('btn-pedal');

    // ✨ 修正點 1：獲取所有檔位按鈕
    const btns = [
        document.getElementById('btn-bike-1'),
        document.getElementById('btn-bike-2'),
        document.getElementById('btn-bike-3')
    ];

    // ✨ 修正點 2：重置所有按鈕的類別與背景
    btns.forEach(btn => {
        btn.classList.remove('active');
        btn.style.backgroundColor = '';
    });

    // 重置動畫與計數
    currentPedalAngle = 0;
    currentWheelAngle = 0;
    frontGear.style.transform = `rotate(0deg)`;
    rearGear.style.transform = `rotate(0deg)`;
    document.getElementById('front-rotations').innerText = `前：0 圈`;
    document.getElementById('rear-rotations').innerText = `後：0 圈`;

    // 取得當前選中的按鈕
    const activeBtn = document.getElementById(`btn-bike-${level}`);
    activeBtn.classList.add('active'); // 加入下沉類別
    activeBtn.style.backgroundColor = '#e8f5e9'; // 加入綠色背景

    if (level === 1) {
        bikeGearRatio = 0.5;
        frontGear.style.width = '60px'; frontGear.style.height = '60px'; frontGear.style.top = '70px';
        rearGear.style.width = '100px'; rearGear.style.height = '100px'; rearGear.style.top = '50px';
        desc.innerHTML = '<b>爬坡模式 (前小後大)</b>：踩一圈，後輪只轉半圈。速度慢，但是<b>非常省力</b>！';
        btnPedal.innerText = '🚴 輕鬆踩！';
    } else if (level === 2) {
        bikeGearRatio = 2;
        frontGear.style.width = '100px'; frontGear.style.height = '100px'; frontGear.style.top = '50px';
        rearGear.style.width = '60px'; rearGear.style.height = '60px'; rearGear.style.top = '70px';
        desc.innerHTML = '<b>平地模式 (前大後小)</b>：踩一圈，後輪轉兩圈。速度快，但比較<b>費力</b>！';
        btnPedal.innerText = '🚴 費力踩！';
    } else if (level === 3) {
        bikeGearRatio = 4;
        frontGear.style.width = '120px'; frontGear.style.height = '120px'; frontGear.style.top = '40px';
        rearGear.style.width = '40px'; rearGear.style.height = '40px'; rearGear.style.top = '80px';
        desc.innerHTML = '<b>衝刺模式 (前超大後極小)</b>：踩一圈，後輪狂轉四圈！速度極快，但也<b>最費力</b>！';
        btnPedal.innerText = '🚴 拼命踩！！';
    }
}

function pedalBike() {
    const frontGear = document.getElementById('bike-front');
    const rearGear = document.getElementById('bike-rear');
    const btnPedal = document.getElementById('btn-pedal');

    // 視覺回饋：越費力震動越大
    if (bikeGearRatio > 1) {
        btnPedal.classList.add('shake-anim');
        setTimeout(() => btnPedal.classList.remove('shake-anim'), 300);
    }

    // 每次踩踏，前輪轉 90 度 (四分之一圈)
    currentPedalAngle += 90;
    // 後輪轉動角度 = 前輪角度 * 齒輪比
    currentWheelAngle += (90 * bikeGearRatio);

    frontGear.style.transform = `rotate(${currentPedalAngle}deg)`;
    rearGear.style.transform = `rotate(${currentWheelAngle}deg)`;

    // ✨ 新增：計算並更新顯示圈數 (將角度除以 360，並處理小數點)
    let frontRotations = currentPedalAngle / 360;
    let rearRotations = currentWheelAngle / 360;

    // 使用 parseFloat 確保如果剛好是整數 (例如 1.0) 會直接顯示 1
    document.getElementById('front-rotations').innerText = `前：${parseFloat(frontRotations.toFixed(3))} 圈`;
    document.getElementById('rear-rotations').innerText = `後：${parseFloat(rearRotations.toFixed(3))} 圈`;
}

// --- 關卡三：齒輪鐘挑戰 ---
function checkClockGear(teeth) {
    const targetDiv = document.getElementById('clock-target');
    const mainGear = document.getElementById('clock-main-gear');
    const descText = document.getElementById('clock-desc');

    // 1. 計算轉速比 (大齒數 / 小齒數)
    const ratio = 60 / teeth;

    // 2. 更新目標區域的外觀，放上小齒輪與秒針，並在中心顯示齒數
    targetDiv.style.border = 'none';
    targetDiv.style.background = 'none';
    targetDiv.innerHTML = `
        <div class="gear gear-orange" id="clock-sub-gear" style="width: 60px; height: 60px; position:relative; left:-3px; top:-3px;">
            <div class="gear-center" style="font-size: 11px; color: white; line-height: 20px;">${teeth}齒</div>
            <div class="clock-hand-second"></div>
        </div>`;

    // 3. 設定大齒輪的無限旋轉動畫 (固定 6 秒轉一圈，順時針)
    mainGear.style.transition = 'none';
    mainGear.style.animation = 'spinRight 6s linear infinite';

    // 4. 動態設定小齒輪的動畫速度
    const subDuration = 6 / ratio;
    // 找到這行（大約在 checkClockGear 函式中間偏下的位置）
    const subGear = document.getElementById('clock-sub-gear');

    // 將 spinRight 改為 spinLeft，讓它呈現真實的物理現象（相鄰齒輪方向相反）
    subGear.style.animation = `spinLeft ${subDuration}s linear infinite`;

    // 在 checkClockGear 函式中，修改這段顯示文字
    let effectMsg = "";
    if (teeth === 30) effectMsg = "小齒輪轉了 <b>2 圈</b>！當秒針還是有點慢呢。";
    else if (teeth === 20) effectMsg = "小齒輪轉了 <b>3 圈</b>！速度配得剛剛好！✨";
    else if (teeth === 10) effectMsg = "小齒輪狂轉 <b>6 圈</b>！轉得太快啦，眼睛都花了！";

    descText.innerHTML = `
        大齒輪有 60 齒，就像 <b>1 分鐘有 60 秒</b> ⏱️<br>
        👉 60 ÷ ${teeth} ＝ <b>${ratio} 圈</b><br><br>
        <span style="color: #e65100; font-size: 1.05em;">${effectMsg}</span>
        <br><br>
        <span style="color: #1565c0; font-size: 0.9em;">
        🕵️‍♂️ <b>偵測員請注意：</b><br>
        你有發現現在秒針是「逆時針」轉的嗎？<br>
        想一想，真實的時鐘工匠會怎麼解決這個問題呢？
        </span>
    `;
}

function resetClock() {
    const targetDiv = document.getElementById('clock-target');
    const mainGear = document.getElementById('clock-main-gear');
    const descText = document.getElementById('clock-desc');

    // 1. 停止大齒輪的無限旋轉動畫並歸零角度
    mainGear.style.animation = 'none';
    mainGear.style.transform = 'rotate(0deg)';

    // 2. 恢復虛線問號狀態
    targetDiv.style.border = '3px dashed #ff9800';
    targetDiv.style.background = 'rgba(255,255,255,0.5)';
    targetDiv.innerHTML = '?';

    // 3. 🌟 配合新的教學引導，更新初始的說明文字
    descText.innerHTML = `
        大齒輪有 <b>60 齒</b>，就像 <b>1 分鐘有 60 秒</b> ⏱️<br><br>
        請選擇下方不同的橘色齒輪，看看一分鐘內它們能轉幾圈！
    `;
}

// ==========================================
// ⏳ 第五關：時光機邏輯 (金字塔搬磚 - V7 真實物理完美版)
// ==========================================

let pyramidClicks = 0;
let pyramidTarget = 10;
let currentSlopeLevel = 2;
let currentSlopeWidth = 150; // 預設適中斜面的寬度 (配合新版畫面縮小)

function initPyramid() {
    const slider = document.getElementById('slider-slope');
    if (slider) {
        // 同時綁定 input 與 change，確保所有瀏覽器都能即時反應
        slider.addEventListener('input', updatePyramidSlope);
        slider.addEventListener('change', updatePyramidSlope);
        updatePyramidSlope();
    }
}

function updatePyramidSlope() {
    const slider = document.getElementById('slider-slope');
    currentSlopeLevel = parseInt(slider.value);
    const btn = document.getElementById('btn-push-stone');
    const slopeWrapper = document.getElementById('pyramid-slope-wrapper');

    // 歸零進度
    pyramidClicks = 0;

    // 依據坡度改變：目標次數、按鈕樣式、以及【斜面的物理寬度】
    if (currentSlopeLevel === 1) {
        pyramidTarget = 15;
        currentSlopeWidth = 220; // 平緩
        btn.innerText = "🧱 輕鬆推 (要推很遠)";
        btn.style.backgroundColor = "#4caf50";
    } else if (currentSlopeLevel === 2) {
        pyramidTarget = 10;
        currentSlopeWidth = 150; // 適中
        btn.innerText = "🧱 用力推 (距離中等)";
        btn.style.backgroundColor = "#ff9800";
    } else if (currentSlopeLevel === 3) {
        pyramidTarget = 5;
        currentSlopeWidth = 90; // 陡峭
        btn.innerText = "🧱 拼命推！！ (距離超短)";
        btn.style.backgroundColor = "#f44336";
    }

    // ✨ 1. 動態改變斜面容器的寬度
    slopeWrapper.style.width = currentSlopeWidth + 'px';

    // ✨ 2. 重新計算石頭與工人的傾斜角度與位置
    updateStonePosition();
}

function pushStone() {
    if (pyramidClicks >= pyramidTarget) return;

    pyramidClicks++;
    const btn = document.getElementById('btn-push-stone');

    // 動態視覺回饋
    if (currentSlopeLevel === 3) {
        btn.classList.add('shake-anim');
        setTimeout(() => btn.classList.remove('shake-anim'), 300);
    } else {
        btn.style.transform = "scale(0.95)";
        setTimeout(() => btn.style.transform = "scale(1)", 100);
    }

    updateStonePosition();

    // 抵達終點的判定
    if (pyramidClicks >= pyramidTarget) {
        setTimeout(() => {
            let msg = "";
            if (currentSlopeLevel === 1) msg = "太棒了！雖然推了很久才抵達，但推起來很輕鬆！\n這就是斜面「省力但費時」的原理。";
            if (currentSlopeLevel === 2) msg = "完成任務！適中的角度，力量和距離都剛剛好。";
            if (currentSlopeLevel === 3) msg = "太猛了！雖然推得氣喘吁吁，但是一下子就抵達終點了！\n這就是斜面角度越大越「費力但省時」的特性。";

            showSuccessModal('金字塔搬磚', pyramidTarget);
            document.getElementById('modal-desc').innerText = `${msg}\n(總共出力了 ${pyramidTarget} 次)`;

            // 2.5秒後自動重置
            setTimeout(() => {
                closeSuccessModal();
                pyramidClicks = 0;
                updateStonePosition();
            }, 2500);
        }, 400);
    }
}

function updateStonePosition() {
    const stoneGroupV2 = document.getElementById('stone-group-v2');
    const progressText = document.getElementById('pyramid-progress-text');

    let percentage = (pyramidClicks / pyramidTarget);

    const rampWidth = currentSlopeWidth;
    const rampHeight = 200;

    const angleRad = Math.atan2(rampHeight, rampWidth);
    const angleDeg = angleRad * (180 / Math.PI);

    const moveX = percentage * rampWidth;
    const moveY = percentage * rampHeight;

    // 強制綁定左下角 (剛才修復遁地 bug 的那行保留)
    stoneGroupV2.style.transformOrigin = "bottom left";

    // ✨ 終點平行防超框邏輯
    if (percentage >= 1) {
        stoneGroupV2.style.transform = `translate(${rampWidth + 5}px, ${-rampHeight}px) rotate(0deg)`;
    } else {
        stoneGroupV2.style.transform = `translate(${moveX}px, ${-moveY}px) rotate(${-angleDeg}deg)`;
    }

    if (progressText) {
        progressText.innerText = `進度：${pyramidClicks} / ${pyramidTarget}`;
    }
}
// --- 2. 防衛投石器 ---
// --- 2. 防衛投石器邏輯 ---
let catapultSetting = 'mid'; 
let isFiring = false;

function setCatapultFulcrum(position) {
    if (isFiring) return; // 發射中不可調整
    catapultSetting = position;

    // 1. 切換按鈕樣式
    document.getElementById('btn-cata-near').classList.remove('active');
    document.getElementById('btn-cata-mid').classList.remove('active');
    document.getElementById('btn-cata-far').classList.remove('active');
    document.getElementById('btn-cata-near').style.backgroundColor = '';
    document.getElementById('btn-cata-mid').style.backgroundColor = '';
    document.getElementById('btn-cata-far').style.backgroundColor = '';

    const activeBtn = document.getElementById(`btn-cata-${position}`);
    activeBtn.classList.add('active');
    activeBtn.style.backgroundColor = '#eee';

    // 2. 移動支點的視覺位置與投石臂的旋轉中心
    const fulcrum = document.getElementById('cata-fulcrum');
    const arm = document.getElementById('cata-arm');

    if (position === 'near') {
        fulcrum.style.left = '65px'; // 支點靠近右側石頭
        arm.style.transformOrigin = '75px center';
    } else if (position === 'mid') {
        fulcrum.style.left = '35px'; // 支點在中間
        arm.style.transformOrigin = '45px center';
    } else if (position === 'far') {
        fulcrum.style.left = '10px'; // 支點靠近左側重物
        arm.style.transformOrigin = '20px center';
    }
}

function fireCatapult() {
    if (isFiring) return;
    isFiring = true;

    const arm = document.getElementById('cata-arm');
    const stone = document.getElementById('cata-stone');
    const btn = document.getElementById('btn-fire');

    // 禁用按鈕，避免重複發射
    btn.disabled = true;
    btn.style.backgroundColor = '#ccc';

    // 1. 投石臂向下壓 (發射動作)
    arm.style.transition = "transform 0.15s ease-in";
    arm.style.transform = "rotate(-45deg)";

    // 2. 準備飛行參數 (控制距離與高度)
    let duration, targetX, targetY, peakH, spins, targetMsg;

    if (catapultSetting === 'near') {
        duration = 500;   // 飛行時間 (毫秒)
        targetX = 60;     // X軸位移：落在投石機前
        targetY = 45;     // 🌟 修正：從 100 改為 45，精準降落在草地上
        peakH = 20;       // 拋物線最高點：很低
        spins = 1;        // 石頭旋轉圈數
        targetMsg = "哎呀！石頭只飛了一點點距離，落在投石機前。\n(施力臂 > 抗力臂：省力但位移短)";
    } else if (catapultSetting === 'mid') {
        duration = 750; 
        targetX = 140;    // X軸位移：落在畫面中間
        targetY = 65;     // 🌟 修正：從 100 改為 65，精準降落在草地上
        peakH = 60;       // 拋物線最高點：中等
        spins = 2;
        targetMsg = "不錯的拋射！石頭呈現完美的拋物線，落在畫面草地中間。\n(施力臂 = 抗力臂：力量與位移平衡)";
    } else if (catapultSetting === 'far') {
        duration = 900; 
        targetX = 240;    // X軸位移：打中右側城堡
        targetY = 40;     // 保持 40，因為城堡有高度，剛好砸在城牆上
        peakH = 100;      // 拋物線最高點：飛超高
        spins = 3;
        targetMsg = "命中目標！石頭劃過高空的拋物線，精準砸中城堡！\n(施力臂 < 抗力臂：費力但位移最長)";
    }

    // 停止石頭的 CSS 漸變，改由 JS 逐格接管物理動畫
    stone.style.transition = "none";
    let startTime = null;

    // 3. 核心物理引擎：繪製拋物線
    function animateFlight(timestamp) {
        if (!startTime) startTime = timestamp;
        let progress = (timestamp - startTime) / duration;
        if (progress > 1) progress = 1;

        // 真實拋物線數學公式
        let currentX = targetX * progress;
        let currentY = (targetY * progress) - (4 * peakH * progress * (1 - progress));
        let currentRot = progress * spins * 360;

        // 巧妙利用 rotate(45deg) 抵銷投石臂的傾斜，讓 X 軸與 Y 軸回歸水平與垂直
        stone.style.transform = `rotate(45deg) translate(${currentX}px, ${currentY}px) rotate(${currentRot}deg)`;

        if (progress < 1) {
            // 只要時間還沒到，就呼叫瀏覽器畫下一格
            requestAnimationFrame(animateFlight);
        } else {
            // 4. 飛行結束，落地觸發事件！
            setTimeout(() => {
                showSuccessModal('防衛投石器', 1);
                document.getElementById('modal-desc').innerText = targetMsg;

                // 5. 等待 3 秒後，重置投石器狀態，自動裝填下一顆石頭
                setTimeout(() => {
                    closeSuccessModal();
                    
                    // 手臂緩慢抬起
                    arm.style.transition = "transform 0.5s ease-out";
                    arm.style.transform = "rotate(0deg)";
                    
                    // 石頭瞬間歸位
                    stone.style.transition = "none";
                    stone.style.transform = "translate(0, 0) rotate(0deg)";
                    
                    isFiring = false;
                    btn.disabled = false;
                    btn.style.backgroundColor = '#ff5722';
                }, 2000); 
            }, 200);
        }
    }

    // 在投石臂壓到最低點的瞬間 (150ms)，石頭脫離並開始飛行
    setTimeout(() => {
        requestAnimationFrame(animateFlight);
    }, 150);
}

// --- 3. 馬桶透視鏡 ---
function flushToilet() {
    const btn = document.getElementById('btn-flush');
    const waterBar = document.getElementById('water-level-bar'); // UI 進度條

    // 取得所有動畫零件
    const outerHandle = document.getElementById('toilet-outer-handle');
    const innerLever = document.getElementById('toilet-inner-lever');
    const flapper = document.getElementById('toilet-flapper');
    const waterFill = document.getElementById('tank-water-fill');
    const floatArm = document.getElementById('toilet-float-arm');
    const chain = document.getElementById('toilet-chain');

    // 鎖定按鈕，防止重複點擊
    btn.disabled = true;
    btn.style.backgroundColor = '#ccc';
    btn.innerText = "🔄 沖水中...";

    // 【階段一：啟動】壓下把手，連桿翹起，鏈條拉開止水閥
    outerHandle.style.transform = 'rotate(35deg)';   // 外把手往下壓
    innerLever.style.transform = 'rotate(25deg)';    // 內連桿往上抬 (第一類槓桿)
    flapper.style.transform = 'rotate(-60deg)';      // 橡膠蓋被拉開
    chain.style.transform = 'translateY(-20px)';     // 鏈條跟著往上提

    setTimeout(() => {
        // 【階段二：排水】水位迅速下降，浮球受重力跟著落下
        waterBar.style.width = '10%';                // UI 進度條下降
        waterFill.style.height = '10%';              // 水箱水位下降
        floatArm.style.transform = 'rotate(45deg)';  // 浮球連桿掉落，開啟進水閥

        setTimeout(() => {
            // 【階段三：止水】水排空後，止水閥蓋上，把手與鏈條回正
            flapper.style.transform = 'rotate(0deg)';
            outerHandle.style.transform = 'rotate(0deg)';
            innerLever.style.transform = 'rotate(0deg)';
            chain.style.transform = 'translateY(0px)';
            
            btn.innerText = "🚰 注水中...";

            setTimeout(() => {
                // 【階段四：回填】水位慢慢回升，浮力將浮球推回原位
                waterBar.style.width = '100%';
                waterFill.style.height = '80%';
                floatArm.style.transform = 'rotate(0deg)';

                setTimeout(() => {
                    // 完成循環，按鈕恢復，並彈出成功視窗
                    btn.disabled = false;
                    btn.style.backgroundColor = '#03a9f4';
                    btn.innerText = "🚽 壓下沖水把手！";

                    showSuccessModal('馬桶透視鏡', 1);
                    document.getElementById('modal-desc').innerText = "觀察到了嗎？\n槓桿拉開水閥 ➔ 重力讓水流出 ➔ 浮力讓浮球隨水位上升，讓把手恢復位置！";
                    setTimeout(closeSuccessModal, 4000);

                }, 2000); // 等待注水與浮球升起的動畫時間
            }, 500); // 止水閥蓋上後，稍微停頓一下再開始注水
        }, 2000); // 等待水排空的時間
    }, 300); // 把手壓下到水開始流出的反應時間
}

// ==========================================
// 🌟 網頁統一載入事件 (整合所有初始化動作，避免打架)
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    openTab('lever');               // 修正了拼字錯誤，預設開啟槓桿島
    initWheelLifeGame();            // 初始化分類遊戲
    shiftBikeGear(2);               // 初始化腳踏車檔位
    toggleGearConnection('direct'); // 初始化齒輪方向
    initPyramid();                  // 初始化金字塔
});
