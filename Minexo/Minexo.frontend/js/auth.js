const loginForm = document.getElementById('loginFormElement');
const signupForm = document.getElementById('signupFormElement');

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;

  try {
    const response = await api.auth.login(email, password);
    token = response.token;
    localStorage.setItem('authToken', token);
    localStorage.setItem('userEmail', email);

    showDashboard();
    loadDashboard();
  } catch (error) {
    alert('Login Failed: ' + error.message);
  }
});

signupForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const email = document.getElementById('signupEmail').value;
  const password = document.getElementById('signupPassword').value;
  const referralCode = document.getElementById('referralCode').value;

  if (password.length < 6) {
    alert('Password must be at least 6 characters');
    return;
  }

  try {
    const response = await api.auth.signup(email, password, referralCode);
    token = response.token;
    localStorage.setItem('authToken', token);
    localStorage.setItem('userEmail', email);

    showDashboard();
    loadDashboard();
  } catch (error) {
    alert('Signup Failed: ' + error.message);
  }
});

function switchForm(e) {
  e.preventDefault();
  document.getElementById('loginForm').classList.toggle('active');
  document.getElementById('signupForm').classList.toggle('active');
}

function showDashboard() {
  document.getElementById('authContainer').style.display = 'none';
  document.getElementById('dashboardContainer').style.display = 'flex';
}

function showAuthContainer() {
  document.getElementById('authContainer').style.display = 'flex';
  document.getElementById('dashboardContainer').style.display = 'none';
}

document.getElementById('logoutBtn').addEventListener('click', () => {
  token = null;
  localStorage.removeItem('authToken');
  localStorage.removeItem('userEmail');
  showAuthContainer();
});

// Check if user is already logged in
if (localStorage.getItem('authToken')) {
  token = localStorage.getItem('authToken');
  showDashboard();
  loadDashboard();
}