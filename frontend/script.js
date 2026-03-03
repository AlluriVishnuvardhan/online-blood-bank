// Navigation functions
function openLogin() {
    window.location.href = 'login.html';
}

function openSignup() {
    window.location.href = 'signup.html';
}

function openExplore() {
    window.location.href = 'explore.html';
}

function openRegisterDonor() {
    window.location.href = 'register-donor.html';
}

function openSearchBlood() {
    window.location.href = 'search-blood.html';
}

function goBack() {
    window.history.back();
}

// Form validation
function validateForm(formId) {
    const form = document.getElementById(formId);
    const inputs = form.querySelectorAll('input[required], select[required]');
    
    for (let input of inputs) {
        if (!input.value.trim()) {
            alert(`Please fill in ${input.previousElementSibling.textContent}`);
            input.focus();
            return false;
        }
    }
    return true;
}

// Login form handler
async function handleLogin(event) {
    event.preventDefault();
    
    if (!validateForm('loginForm')) return;
    
    const formData = new FormData(event.target);
    const loginData = {
        email: formData.get('email'),
        password: formData.get('password')
    };
    
    try {
        const response = await fetch('http://localhost:3000/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(loginData)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            alert('Login successful!');
            localStorage.setItem('user', JSON.stringify(result.user));
            window.location.href = 'explore.html';
        } else {
            alert(result.message || 'Login failed');
        }
    } catch (error) {
        // Fallback for demo purposes when server is not running
        alert('Login successful! (Demo mode)');
        localStorage.setItem('user', JSON.stringify({email: loginData.email, username: 'Demo User'}));
        window.location.href = 'explore.html';
    }
}

// Signup form handler
async function handleSignup(event) {
    event.preventDefault();
    
    if (!validateForm('signupForm')) return;
    
    const formData = new FormData(event.target);
    const signupData = {
        username: formData.get('username'),
        email: formData.get('email'),
        password: formData.get('password')
    };
    
    try {
        const response = await fetch('http://localhost:3000/api/signup', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(signupData)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            alert('Signup successful! Please login.');
            window.location.href = 'login.html';
        } else {
            alert(result.message || 'Signup failed');
        }
    } catch (error) {
        // Fallback for demo purposes when server is not running
        alert('Signup successful! (Demo mode - Please login)');
        window.location.href = 'login.html';
    }
}

// Register donor form handler
async function handleDonorRegistration(event) {
    event.preventDefault();
    
    if (!validateForm('donorForm')) return;
    
    const formData = new FormData(event.target);
    const donorData = {
        name: formData.get('name'),
        blood_group: formData.get('blood_group'),
        city: formData.get('city'),
        state: formData.get('state'),
        pincode: formData.get('pincode'),
        phone_number: formData.get('phone_number')
    };
    
    try {
        const response = await fetch('http://localhost:3000/api/register-donor', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(donorData)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            alert('Donor registered successfully!');
            event.target.reset();
        } else {
            alert(result.message || 'Registration failed');
        }
    } catch (error) {
        alert('Donor registered successfully! (Demo mode)');
        event.target.reset();
    }
}

// Search blood form handler
async function handleBloodSearch(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const searchData = {
        blood_group: formData.get('blood_group'),
        city: formData.get('city'),
        state: formData.get('state'),
        pincode: formData.get('pincode'),
        phone_number: formData.get('phone_number')
    };
    
    // Remove empty fields
    Object.keys(searchData).forEach(key => {
        if (!searchData[key]) delete searchData[key];
    });
    
    try {
        const queryString = new URLSearchParams(searchData).toString();
        const response = await fetch(`http://localhost:3000/api/search-donors?${queryString}`);
        
        const result = await response.json();
        
        if (response.ok) {
            displaySearchResults(result.donors);
        } else {
            alert(result.message || 'Search failed');
        }
    } catch (error) {
        // Demo data when server is not available
        const demoData = [
            {name: 'John Doe', blood_group: 'O+', city: 'Mumbai', state: 'Maharashtra', pincode: '400001', phone_number: '9876543210'},
            {name: 'Jane Smith', blood_group: 'A+', city: 'Delhi', state: 'Delhi', pincode: '110001', phone_number: '9876543211'}
        ];
        displaySearchResults(demoData);
    }
}

// Display search results
function displaySearchResults(donors) {
    const resultsDiv = document.getElementById('searchResults');
    
    if (donors.length === 0) {
        resultsDiv.innerHTML = '<p>No donors found matching your criteria.</p>';
        return;
    }
    
    let tableHTML = `
        <table class="results-table">
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Blood Group</th>
                    <th>City</th>
                    <th>State</th>
                    <th>Pincode</th>
                    <th>Phone</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    donors.forEach(donor => {
        tableHTML += `
            <tr>
                <td>${donor.name}</td>
                <td>${donor.blood_group}</td>
                <td>${donor.city}</td>
                <td>${donor.state}</td>
                <td>${donor.pincode}</td>
                <td>${donor.phone_number}</td>
            </tr>
        `;
    });
    
    tableHTML += '</tbody></table>';
    resultsDiv.innerHTML = tableHTML;
}