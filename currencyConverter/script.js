const amountInput = document.getElementById('amount');
const convertedAmountInput = document.getElementById('convertedAmount');
const fromCurrencySelect = document.getElementById('fromCurrency');
const toCurrencySelect = document.getElementById('toCurrency');
const switchBtn = document.getElementById('switchCurrencies');
const exchangeRateText = document.getElementById('exchangeRateText');
const resultDisplay = document.getElementById('resultDisplay');

let exchangeRates = {};

// Fetch currency rates on initial load
async function fetchCurrencies() {
    resultDisplay.classList.add('loading');
    try {
        const response = await fetch('https://open.er-api.com/v6/latest/USD');
        if (!response.ok) throw new Error('API Error');
        const data = await response.json();
        
        exchangeRates = data.rates;
        populateSelects(Object.keys(exchangeRates));
        calculate();
    } catch (error) {
        exchangeRateText.innerText = 'Failed to fetch live rates. Please check your connection.';
        console.error(error);
    } finally {
        resultDisplay.classList.remove('loading');
    }
}

// Populate the dropdowns with currencies
function populateSelects(currencies) {
    currencies.forEach(currency => {
        const option1 = document.createElement('option');
        option1.value = currency;
        option1.innerText = currency;
        fromCurrencySelect.appendChild(option1);

        const option2 = document.createElement('option');
        option2.value = currency;
        option2.innerText = currency;
        toCurrencySelect.appendChild(option2);
    });

    // Set intelligent defaults
    fromCurrencySelect.value = 'USD';
    
    // Default to EUR or the first available if not found
    if (currencies.includes('EUR')) {
        toCurrencySelect.value = 'EUR';
    } else {
        toCurrencySelect.value = currencies[1] || currencies[0];
    }
}

// Format numbers nicely
function formatNumber(num) {
    // Show up to 4 decimal places for precision, but avoid trailing zeros
    return new Intl.NumberFormat('en-US', { 
        minimumFractionDigits: 0,
        maximumFractionDigits: 4 
    }).format(num);
}

// Perform calculation
function calculate() {
    const amount = parseFloat(amountInput.value);
    const fromCur = fromCurrencySelect.value;
    const toCur = toCurrencySelect.value;

    if (isNaN(amount) || amount === 0) {
        convertedAmountInput.value = '0';
        exchangeRateText.innerHTML = `Enter an amount to convert`;
        return;
    }

    if (!exchangeRates[fromCur] || !exchangeRates[toCur]) {
        return;
    }

    // Convert from 'fromCur' to 'USD' (base), then to 'toCur'
    const amountInBase = amount / exchangeRates[fromCur];
    const finalAmount = amountInBase * exchangeRates[toCur];
    
    // Calculate unit exchange rate (1 fromCur = X toCur)
    const unitRate = (1 / exchangeRates[fromCur]) * exchangeRates[toCur];

    // Update the UI
    convertedAmountInput.value = formatNumber(finalAmount);
    exchangeRateText.innerHTML = `1 <span class="highlight">${fromCur}</span> = ${formatNumber(unitRate)} <span class="highlight">${toCur}</span>`;
}

// Event Listeners
amountInput.addEventListener('input', calculate);
fromCurrencySelect.addEventListener('change', calculate);
toCurrencySelect.addEventListener('change', calculate);

switchBtn.addEventListener('click', () => {
    // Swap currencies
    const temp = fromCurrencySelect.value;
    fromCurrencySelect.value = toCurrencySelect.value;
    toCurrencySelect.value = temp;
    
    // Add a small rotation animation to the icon
    const icon = switchBtn.querySelector('svg');
    icon.style.transform = `rotate(180deg) scale(1.1)`;
    setTimeout(() => {
        icon.style.transition = 'none';
        icon.style.transform = `rotate(0deg) scale(1)`;
        // Restore transition after reset
        setTimeout(() => icon.style.transition = 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)', 50);
    }, 300);

    calculate();
});

// Initialize app
fetchCurrencies();
