// app.js
import { startNetworkMonitor } from "./network.js";




let balance = 1500;
let online = false;
let pendingTxns = [];


function generateOTP() {
    return Math.floor(1000 + Math.random() * 9000);
}


const statusEl = document.getElementById('netStatus');
const balanceEl = document.getElementById('balance');
const txnList = document.getElementById('txnList');
const syncIcon = document.getElementById('syncIcon');

/* ---- STATUS ---- */
function updateStatus() {
    statusEl.textContent = online ? 'Online' : 'Offline Mode';
    statusEl.className = online ? 'online' : 'offline';
}

/* ---- TRANSACTIONS ---- */
function sendMoney() {
    const phone = document.getElementById('phoneInput').value.trim();
    if (!phone) {
        alert('Please enter a phone number');
        return;
    }

    if (balance < 100) {
        alert('Insufficient balance');
        return;
    }

    const otp = generateOTP();
    const enteredOtp = prompt(
        `OTP sent to ${phone}\n(Demo OTP: ${otp})`
    );

    if (enteredOtp != otp) {
        alert('Invalid OTP. Transaction cancelled.');
        return;
    }

    // Deduct balance immediately
    balance -= 100;
    balanceEl.textContent = balance;

    const txn = {
        direction: 'sent',
        amount: 100,
        settled: online,
        party: phone
    };

    addTxn(txn);

    if (!online) {
        pendingTxns.push(txn);
        alert(
            'Money has been deducted and will be sent once you are online.'
        );
    } else {
        alert('Money sent successfully');
    }
}



function receiveMoney() {
    const sender = '9876543210'; // demo sender

    const txn = {
        direction: 'received',
        amount: 200,
        settled: online,
        party: sender
    };

    addTxn(txn);

    if (online) {
        balance += 200;
        balanceEl.textContent = balance;
        alert(`Received ₹200 from ${sender}`);
    } else {
        pendingTxns.push(txn);
        alert(
            `₹200 sent by ${sender}. You will receive it once you are online.`
        );
    }
}



/* ---- SYNC ---- */
function syncWallet() {
    if (!online) {
        alert('No internet connection');
        return;
    }

    if (pendingTxns.length === 0) {
        alert('Nothing to sync');
        return;
    }

    startSyncAnimation();

    setTimeout(() => {
        pendingTxns.forEach(txn => {
            txn.settled = true;

            if (txn.direction === 'received') {
                balance += txn.amount;
            }

            txn.el.textContent = `₹${txn.amount}`;
        });

        balanceEl.textContent = balance;
        pendingTxns = [];
        stopSyncAnimation();
        alert('Transactions synced successfully');
    }, 2000);
}


/* ---- UI HELPERS ---- */
function addTxn(txn) {
    const div = document.createElement('div');
    div.className = 'txn';

    const label = document.createElement('span');
    label.textContent =
        txn.direction === 'sent'
            ? `Sent to ${txn.party}`
            : `Received from ${txn.party}`;

    const amount = document.createElement('span');
    amount.textContent = `₹${txn.amount}${txn.settled ? '' : ' (Pending)'}`;

    div.appendChild(label);
    div.appendChild(amount);

    txn.el = amount; // for sync update
    txnList.prepend(div);
}




function startSyncAnimation() {
    syncIcon.classList.add('syncing');
}

function stopSyncAnimation() {
    syncIcon.classList.remove('syncing');
}

/* ---- NETWORK MONITOR (ACTUALLY USED NOW) ---- */
startNetworkMonitor((isOnline) => {
    online = isOnline;
    updateStatus();
});

/* ---- EXPOSE FOR INLINE HTML ---- */
window.sendMoney = sendMoney;
window.receiveMoney = receiveMoney;
window.syncWallet = syncWallet;

updateStatus();
