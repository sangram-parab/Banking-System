// Database simulation using localStorage
let users = JSON.parse(localStorage.getItem('nansUsers')) || [];
let currentUser = JSON.parse(localStorage.getItem('nansCurrentUser')) || null;

// Initialize on page load
window.onload = function() {
  if (currentUser) {
    showDashboard();
    loadUserData();
  }
};

// Generate random account number
function generateAccountNumber() {
  return Math.floor(1000000000 + Math.random() * 9000000000).toString();
}

// Register function
function register() {
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const password = document.getElementById('regPass').value;
  const confirmPass = document.getElementById('regPassConfirm').value;

  // Validation
  if (!name || !email || !password) {
    alert('⚠️ Please fill in all fields');
    return;
  }

  if (password.length < 8) {
    alert('⚠️ Password must be at least 8 characters long');
    return;
  }

  if (password !== confirmPass) {
    alert('⚠️ Passwords do not match');
    return;
  }

  // Check if email already exists
  if (users.find(u => u.email === email)) {
    alert('⚠️ Email already registered. Please login.');
    return;
  }

  // Create new user
  const newUser = {
    name: name,
    email: email,
    password: password,
    accountNumber: generateAccountNumber(),
    balance: 50000,
    transactions: [
      {
        type: 'credit',
        amount: 50000,
        description: 'Initial Deposit',
        date: new Date().toLocaleString()
      }
    ]
  };

  users.push(newUser);
  localStorage.setItem('nansUsers', JSON.stringify(users));

  alert('✅ Account created successfully! Please login.');
  
  // Clear form
  document.getElementById('regName').value = '';
  document.getElementById('regEmail').value = '';
  document.getElementById('regPass').value = '';
  document.getElementById('regPassConfirm').value = '';
}

// Login function
function login() {
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPass').value;

  if (!email || !password) {
    alert('⚠️ Please enter both email and password');
    return;
  }

  const user = users.find(u => u.email === email && u.password === password);

  if (user) {
    currentUser = user;
    localStorage.setItem('nansCurrentUser', JSON.stringify(currentUser));
    showDashboard();
    loadUserData();
    
    // Clear login form
    document.getElementById('loginEmail').value = '';
    document.getElementById('loginPass').value = '';
  } else {
    alert('❌ Invalid email or password');
  }
}

// Load user data into dashboard
function loadUserData() {
  document.getElementById('userName').textContent = currentUser.name;
  document.getElementById('accNo').textContent = currentUser.accountNumber;
  document.getElementById('balance').textContent = currentUser.balance.toLocaleString();
}

// Show dashboard
function showDashboard() {
  document.getElementById('auth').classList.add('hidden');
  document.getElementById('dashboard').classList.remove('hidden');
  document.getElementById('transfer').classList.add('hidden');
  document.getElementById('transactions').classList.add('hidden');
  document.getElementById('profile').classList.add('hidden');
}

// Show transfer section
function showTransfer() {
  document.getElementById('dashboard').classList.add('hidden');
  document.getElementById('transfer').classList.remove('hidden');
  document.getElementById('transferMsg').textContent = '';
}

// Transfer money
function transferMoney() {
  const toAccount = document.getElementById('toAcc').value.trim();
  const amount = parseFloat(document.getElementById('amount').value);
  const msgEl = document.getElementById('transferMsg');

  // Validation
  if (!toAccount || !amount) {
    msgEl.textContent = '⚠️ Please fill in all fields';
    msgEl.className = 'error';
    return;
  }

  if (amount <= 0) {
    msgEl.textContent = '⚠️ Amount must be greater than 0';
    msgEl.className = 'error';
    return;
  }

  if (amount > currentUser.balance) {
    msgEl.textContent = '❌ Insufficient balance';
    msgEl.className = 'error';
    return;
  }

  if (toAccount === currentUser.accountNumber) {
    msgEl.textContent = '⚠️ Cannot transfer to your own account';
    msgEl.className = 'error';
    return;
  }

  // Find receiver
  const receiver = users.find(u => u.accountNumber === toAccount);

  if (!receiver) {
    msgEl.textContent = '❌ Receiver account not found';
    msgEl.className = 'error';
    return;
  }

  // Process transfer
  currentUser.balance -= amount;
  receiver.balance += amount;

  // Add transaction to sender
  currentUser.transactions.push({
    type: 'debit',
    amount: amount,
    description: `Transfer to ${receiver.name} (${toAccount})`,
    date: new Date().toLocaleString()
  });

  // Add transaction to receiver
  receiver.transactions.push({
    type: 'credit',
    amount: amount,
    description: `Transfer from ${currentUser.name} (${currentUser.accountNumber})`,
    date: new Date().toLocaleString()
  });

  // Update database
  const userIndex = users.findIndex(u => u.email === currentUser.email);
  users[userIndex] = currentUser;
  
  const receiverIndex = users.findIndex(u => u.email === receiver.email);
  users[receiverIndex] = receiver;
  
  localStorage.setItem('nansUsers', JSON.stringify(users));
  localStorage.setItem('nansCurrentUser', JSON.stringify(currentUser));

  // Show success message
  msgEl.textContent = `✅ Successfully transferred ₹${amount.toLocaleString()} to ${receiver.name}`;
  msgEl.className = 'success';

  // Clear form
  document.getElementById('toAcc').value = '';
  document.getElementById('amount').value = '';

  // Update balance display
  loadUserData();
}

// Show transactions
function showTransactions() {
  document.getElementById('dashboard').classList.add('hidden');
  document.getElementById('transactions').classList.remove('hidden');

  const txList = document.getElementById('txList');
  txList.innerHTML = '';

  if (currentUser.transactions.length === 0) {
    txList.innerHTML = '<li>No transactions found</li>';
    return;
  }

  // Display transactions in reverse order (newest first)
  currentUser.transactions.slice().reverse().forEach(tx => {
    const li = document.createElement('li');
    const sign = tx.type === 'credit' ? '+' : '-';
    const color = tx.type === 'credit' ? '#10b981' : '#ef4444';
    
    li.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <strong>${tx.description}</strong><br>
          <small style="color:#6b7280;">${tx.date}</small>
        </div>
        <div style="font-size:16px;font-weight:600;color:${color};">
          ${sign}₹${tx.amount.toLocaleString()}
        </div>
      </div>
    `;
    txList.appendChild(li);
  });
}

// Show profile
function showProfile() {
  document.getElementById('dashboard').classList.add('hidden');
  document.getElementById('profile').classList.remove('hidden');
  
  document.getElementById('newName').value = currentUser.name;
}

// Update profile
function updateProfile() {
  const newName = document.getElementById('newName').value.trim();
  const newPassword = document.getElementById('newPass').value;

  if (!newName) {
    alert('⚠️ Name cannot be empty');
    return;
  }

  // Update name
  currentUser.name = newName;

  // Update password if provided
  if (newPassword) {
    if (newPassword.length < 8) {
      alert('⚠️ Password must be at least 8 characters long');
      return;
    }
    currentUser.password = newPassword;
  }

  // Update database
  const userIndex = users.findIndex(u => u.email === currentUser.email);
  users[userIndex] = currentUser;
  
  localStorage.setItem('nansUsers', JSON.stringify(users));
  localStorage.setItem('nansCurrentUser', JSON.stringify(currentUser));

  alert('✅ Profile updated successfully!');
  
  // Clear password field
  document.getElementById('newPass').value = '';
  
  // Refresh dashboard
  showDashboard();
  loadUserData();
}

// Forgot password
function forgotPassword() {
  const email = prompt('Enter your registered email:');
  
  if (!email) return;
  
  const user = users.find(u => u.email === email);
  
  if (user) {
    alert(`Your password is: ${user.password}\n\n⚠️ In a real banking application, password recovery would be done securely via email.`);
  } else {
    alert('❌ Email not found in our records');
  }
}

// Logout
function logout() {
  if (confirm('Are you sure you want to logout?')) {
    currentUser = null;
    localStorage.removeItem('nansCurrentUser');
    
    document.getElementById('auth').classList.remove('hidden');
    document.getElementById('dashboard').classList.add('hidden');
    document.getElementById('transfer').classList.add('hidden');
    document.getElementById('transactions').classList.add('hidden');
    document.getElementById('profile').classList.add('hidden');
    
    alert('✅ Logged out successfully');
  }
}