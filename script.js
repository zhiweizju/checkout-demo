// Enhanced Payment Processing with Checkout.com API Simulation

class CheckoutAPI {
    constructor() {
        this.baseURL = 'https://api.sandbox.checkout.com';
        this.publicKey = 'pk_test_4296fd52-efba-4a38-b6ce-cf0d93639d8a';
        this.sessionId = this.generateSessionId();

        // Card BIN database simulation
        this.cardBinData = {
            '4242': { scheme: 'Visa', type: 'Credit', country: 'US', issuer: 'Chase Bank' },
            '4000': { scheme: 'Visa', type: 'Credit', country: 'US', issuer: 'Test Bank' },
            '5555': { scheme: 'Mastercard', type: 'Credit', country: 'US', issuer: 'Mastercard' },
            '3782': { scheme: 'American Express', type: 'Credit', country: 'US', issuer: 'Amex' },
            '3714': { scheme: 'American Express', type: 'Credit', country: 'US', issuer: 'Amex' }
        };
    }

    generateSessionId() {
        return 'sid_' + Math.random().toString(36).substr(2, 16);
    }

    async tokenizeCard(cardData) {
        // Simulate API delay
        await this.delay(800);

        const bin = cardData.number.replace(/\s/g, '').substring(0, 4);
        const cardInfo = this.cardBinData[bin] || { scheme: 'Unknown', type: 'Credit', country: 'Unknown', issuer: 'Unknown Bank' };

        return {
            type: 'card',
            token: 'tok_' + Math.random().toString(36).substr(2, 16),
            expires_on: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
            scheme: cardInfo.scheme,
            last4: cardData.number.replace(/\s/g, '').slice(-4),
            bin: bin,
            card_type: cardInfo.type,
            card_category: 'Consumer',
            issuer: cardInfo.issuer,
            issuer_country: cardInfo.country,
            product_id: 'A',
            product_type: cardInfo.scheme + ' Traditional'
        };
    }

    async createPayment(paymentData) {
        // Simulate API delay
        await this.delay(1500);

        // Enhanced payment simulation based on card number
        const cardNumber = paymentData.source.number?.replace(/\s/g, '') || '';

        // 3D Secure simulation
        if (cardNumber.startsWith('4000000000003220')) {
            return {
                id: 'pay_' + Math.random().toString(36).substr(2, 16),
                status: 'Pending',
                approved: false,
                response_code: '20001',
                response_summary: '3D Secure authentication required',
                _links: {
                    redirect: {
                        href: 'https://checkout.com/3ds-redirect'
                    }
                },
                requires_3ds: true
            };
        }

        // Declined cards
        if (cardNumber.startsWith('4000000000000002')) {
            return {
                id: 'pay_' + Math.random().toString(36).substr(2, 16),
                status: 'Declined',
                approved: false,
                response_code: '20005',
                response_summary: 'Insufficient funds',
                decline_reason: 'insufficient_funds'
            };
        }

        if (cardNumber.startsWith('4000000000000119')) {
            return {
                id: 'pay_' + Math.random().toString(36).substr(2, 16),
                status: 'Declined',
                approved: false,
                response_code: '20014',
                response_summary: 'Invalid card number',
                decline_reason: 'invalid_card_number'
            };
        }

        // Successful payment
        return {
            id: 'pay_' + Math.random().toString(36).substr(2, 16),
            action_id: 'act_' + Math.random().toString(36).substr(2, 16),
            amount: paymentData.amount,
            currency: paymentData.currency,
            approved: true,
            status: 'Authorized',
            auth_code: Math.random().toString(36).substr(2, 6).toUpperCase(),
            response_code: '10000',
            response_summary: 'Approved',
            risk: { flagged: false },
            source: {
                type: 'card',
                id: 'src_' + Math.random().toString(36).substr(2, 16),
                last4: cardNumber.slice(-4),
                scheme: this.getCardScheme(cardNumber)
            },
            customer: {
                id: 'cus_' + Math.random().toString(36).substr(2, 16)
            },
            processed_on: new Date().toISOString(),
            reference: 'ORD-' + Math.random().toString(36).substr(2, 9).toUpperCase()
        };
    }

    getCardScheme(cardNumber) {
        const bin = cardNumber.substring(0, 4);
        const cardInfo = this.cardBinData[bin];
        return cardInfo ? cardInfo.scheme : 'Unknown';
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

class EnhancedCheckoutPage {
    constructor() {
        this.api = new CheckoutAPI();
        this.currentStep = 1;
        this.paymentToken = null;
        this.paymentSession = null;

        // Demo data sets
        this.demoData = {
            success: {
                card: {
                    number: '4242424242424242',
                    expiry: '12/28',
                    cvv: '123',
                    name: 'John Smith'
                },
                billing: {
                    firstName: 'John',
                    lastName: 'Smith',
                    address: 'Damrak 70',
                    city: 'Amsterdam',
                    postalCode: '1012 LM',
                    country: 'NL'
                }
            },
            threeds: {
                card: {
                    number: '4000000000003220',
                    expiry: '01/30',
                    cvv: '737',
                    name: 'Sarah Johnson'
                },
                billing: {
                    firstName: 'Sarah',
                    lastName: 'Johnson',
                    address: 'Central Plaza 1',
                    city: 'Hong Kong',
                    postalCode: '999077',
                    country: 'HK'
                }
            },
            declined: {
                card: {
                    number: '4000000000000002',
                    expiry: '03/27',
                    cvv: '456',
                    name: 'Mike Wilson'
                },
                billing: {
                    firstName: 'Mike',
                    lastName: 'Wilson',
                    address: 'Prinsengracht 263',
                    city: 'Amsterdam',
                    postalCode: '1016 GV',
                    country: 'NL'
                }
            }
        };

        this.initializeEventListeners();
        this.setupPaymentMethodToggle();
        this.setupEnhancedValidation();
        this.setupDigitalWallets();
        this.checkFormCompletion();
    }

    initializeEventListeners() {
        // Card input formatting and validation
        const cardNumberInput = document.getElementById('card-number');
        cardNumberInput.addEventListener('input', this.handleCardNumberInput.bind(this));
        cardNumberInput.addEventListener('blur', this.validateCardNumber.bind(this));

        const expiryInput = document.getElementById('expiry');
        expiryInput.addEventListener('input', this.formatExpiryDate.bind(this));
        expiryInput.addEventListener('blur', this.validateExpiryDate.bind(this));

        const cvvInput = document.getElementById('cvv');
        cvvInput.addEventListener('input', this.formatCVV.bind(this));
        cvvInput.addEventListener('blur', this.validateCVV.bind(this));

        const nameInput = document.getElementById('cardholder-name');
        nameInput.addEventListener('blur', this.validateCardholderName.bind(this));

        // Terms agreement
        const termsCheckbox = document.getElementById('terms-agreement');
        termsCheckbox.addEventListener('change', this.checkFormCompletion.bind(this));

        // Complete payment
        const completePaymentBtn = document.getElementById('complete-payment');
        completePaymentBtn.addEventListener('click', this.handlePayment.bind(this));

        // 3DS verification
        const verifyThreeDSBtn = document.getElementById('verify-threeds');
        verifyThreeDSBtn?.addEventListener('click', this.handleThreeDSVerification.bind(this));

        // Error modal actions
        const retryBtn = document.getElementById('retry-payment');
        retryBtn?.addEventListener('click', this.retryPayment.bind(this));

        const changeMethodBtn = document.getElementById('change-payment-method');
        changeMethodBtn?.addEventListener('click', this.changePaymentMethod.bind(this));

        // Real-time validation for all inputs
        const allInputs = document.querySelectorAll('input[required]');
        allInputs.forEach(input => {
            input.addEventListener('input', this.checkFormCompletion.bind(this));
            input.addEventListener('blur', this.validateField.bind(this));
        });

        // Demo data buttons
        const fillSuccessBtn = document.getElementById('fill-success-data');
        const fill3DSBtn = document.getElementById('fill-3ds-data');
        const fillDeclinedBtn = document.getElementById('fill-declined-data');
        const clearDataBtn = document.getElementById('clear-data');

        console.log('Demo buttons found:', {
            success: !!fillSuccessBtn,
            threeds: !!fill3DSBtn,
            declined: !!fillDeclinedBtn,
            clear: !!clearDataBtn
        });

        if (fillSuccessBtn) {
            fillSuccessBtn.addEventListener('click', () => {
                console.log('Success button clicked');
                this.fillDemoData('success');
            });
        }

        if (fill3DSBtn) {
            fill3DSBtn.addEventListener('click', () => {
                console.log('3DS button clicked');
                this.fillDemoData('threeds');
            });
        }

        if (fillDeclinedBtn) {
            fillDeclinedBtn.addEventListener('click', () => {
                console.log('Declined button clicked');
                this.fillDemoData('declined');
            });
        }

        if (clearDataBtn) {
            clearDataBtn.addEventListener('click', () => {
                console.log('Clear button clicked');
                this.clearAllData();
            });
        }

        // Initialize demo data info
        this.showDemoInfo();
    }

    // Demo Data Management

    fillDemoData(scenario) {
        console.log('fillDemoData called with scenario:', scenario);
        const data = this.demoData[scenario];
        if (!data) {
            console.error('No data found for scenario:', scenario);
            return;
        }
        console.log('Using data:', data);

        // Fill card data
        this.fillFieldWithEffect('card-number', data.card.number);
        setTimeout(() => this.fillFieldWithEffect('expiry', data.card.expiry), 200);
        setTimeout(() => this.fillFieldWithEffect('cvv', data.card.cvv), 400);
        setTimeout(() => this.fillFieldWithEffect('cardholder-name', data.card.name), 600);

        // Fill billing data
        setTimeout(() => {
            this.fillFieldWithEffect('first-name', data.billing.firstName);
            this.fillFieldWithEffect('last-name', data.billing.lastName);
            this.fillFieldWithEffect('address', data.billing.address);
            this.fillFieldWithEffect('city', data.billing.city);
            this.fillFieldWithEffect('postal-code', data.billing.postalCode);

            const countryField = document.getElementById('country');
            countryField.value = data.billing.country;

            // Check terms agreement
            const termsCheckbox = document.getElementById('terms-agreement');
            termsCheckbox.checked = true;

            // Trigger validation and form completion check
            this.checkFormCompletion();
        }, 800);

        // Show notification
        const scenarioNames = {
            success: 'Success Test Data',
            threeds: '3D Secure Test Data',
            declined: 'Declined Test Data'
        };

        this.showNotification(`Loaded ${scenarioNames[scenario]}`, 'success');
    }

    fillFieldWithEffect(fieldId, value) {
        console.log(`Filling field ${fieldId} with value: ${value}`);
        const field = document.getElementById(fieldId);
        if (!field) {
            console.error(`Field not found: ${fieldId}`);
            return;
        }

        // Add visual effect
        field.style.background = '#e8f5e8';
        field.style.transition = 'background 0.5s ease';

        // Fill value
        field.value = value;

        // Trigger input event for formatting and validation
        field.dispatchEvent(new Event('input', { bubbles: true }));
        field.dispatchEvent(new Event('blur', { bubbles: true }));

        // Remove effect
        setTimeout(() => {
            field.style.background = '';
        }, 1000);
    }

    clearAllData() {
        // Clear all form fields
        const fields = [
            'card-number', 'expiry', 'cvv', 'cardholder-name',
            'first-name', 'last-name', 'address', 'city', 'postal-code'
        ];

        fields.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field) {
                field.style.background = '#ffe6e6';
                field.style.transition = 'background 0.3s ease';
                field.value = '';
                field.classList.remove('valid', 'error');

                // Clear validation messages
                this.clearFieldValidation(fieldId);

                setTimeout(() => {
                    field.style.background = '';
                }, 500);
            }
        });

        // Reset country and terms
        document.getElementById('country').value = '';
        document.getElementById('terms-agreement').checked = false;

        // Clear card brand info
        this.clearCardBrandInfo();

        // Reset progress
        this.updateProgressStep(1);

        this.showNotification('All data cleared', 'info');
        this.checkFormCompletion();
    }

    showDemoInfo() {
        // Add demo info to console with more details
        console.log('\n🎯 DEMO DATA SCENARIOS:');
        console.log('────────────────────────────────────────');
        console.log('\n✅ SUCCESS SCENARIO:');
        console.log('   Card: 4242424242424242 (Visa)');
        console.log('   Result: Payment approved');
        console.log('   Location: Netherlands');

        console.log('\n🔐 3D SECURE SCENARIO:');
        console.log('   Card: 4000000000003220 (Visa)');
        console.log('   Result: Requires 3D Secure authentication');
        console.log('   Location: Hong Kong');
        console.log('   Note: Will show 3DS challenge modal');

        console.log('\n❌ DECLINED SCENARIO:');
        console.log('   Card: 4000000000000002 (Visa)');
        console.log('   Result: Insufficient funds');
        console.log('   Location: Netherlands');

        console.log('\n🎮 HOW TO USE:');
        console.log('   1. Click any demo button to auto-fill data');
        console.log('   2. Submit payment to see different outcomes');
        console.log('   3. Use "Clear All" to reset the form');
        console.log('────────────────────────────────────────\n');
    }

    setupPaymentMethodToggle() {
        const paymentMethods = document.querySelectorAll('input[name=\"payment-method\"]');\n        const cardPayment = document.getElementById('card-payment');\n        const walletPayment = document.getElementById('applepay-payment');\n        const selectedMethodDisplay = document.getElementById('selected-payment-method');\n\n        paymentMethods.forEach(method => {\n            method.addEventListener('change', (e) => {\n                if (e.target.value === 'card') {\n                    cardPayment.style.display = 'block';\n                    walletPayment.style.display = 'none';\n                    selectedMethodDisplay.textContent = 'Credit Card';\n                } else if (e.target.value === 'applepay') {\n                    cardPayment.style.display = 'none';\n                    walletPayment.style.display = 'block';\n                    selectedMethodDisplay.textContent = 'Digital Wallet';\n                }\n                this.checkFormCompletion();\n            });\n        });\n    }\n\n    async handleCardNumberInput(e) {\n        let value = e.target.value.replace(/\\s+/g, '').replace(/[^0-9]/gi, '');\n        \n        // Format with spaces\n        let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;\n        if (formattedValue !== e.target.value) {\n            e.target.value = formattedValue;\n        }\n\n        // Clear previous validation\n        this.clearFieldValidation('card-number');\n        \n        // Real-time card brand detection\n        if (value.length >= 4) {\n            this.detectCardBrand(value);\n            \n            // Show loading state\n            this.showFieldLoading('card-number');\n            \n            // Simulate BIN lookup\n            setTimeout(() => {\n                this.hideFieldLoading('card-number');\n                this.performBinLookup(value);\n            }, 500);\n        } else {\n            this.clearCardBrandInfo();\n        }\n    }\n\n    detectCardBrand(cardNumber) {\n        const cardBrandElement = document.getElementById('card-brand');\n        const bin = cardNumber.substring(0, 4);\n        \n        let brandClass = '';\n        if (cardNumber.startsWith('4')) {\n            brandClass = 'card-brand-visa';\n        } else if (cardNumber.startsWith('5') || cardNumber.startsWith('2')) {\n            brandClass = 'card-brand-mastercard';\n        } else if (cardNumber.startsWith('3')) {\n            brandClass = 'card-brand-amex';\n        }\n        \n        cardBrandElement.className = `card-brand-icon ${brandClass}`;\n    }\n\n    async performBinLookup(cardNumber) {\n        const bin = cardNumber.substring(0, 4);\n        const cardInfo = this.api.cardBinData[bin];\n        \n        const cardTypeDisplay = document.getElementById('card-type-display');\n        const cardCountryDisplay = document.getElementById('card-country');\n        \n        if (cardInfo) {\n            cardTypeDisplay.textContent = `${cardInfo.scheme} ${cardInfo.type}`;\n            cardCountryDisplay.textContent = cardInfo.country;\n        } else {\n            cardTypeDisplay.textContent = 'Unknown Card';\n            cardCountryDisplay.textContent = 'Unknown';\n        }\n    }\n\n    clearCardBrandInfo() {\n        document.getElementById('card-brand').className = 'card-brand-icon';\n        document.getElementById('card-type-display').textContent = '';\n        document.getElementById('card-country').textContent = '';\n    }\n\n    formatExpiryDate(e) {\n        let value = e.target.value.replace(/\\D/g, '');\n        if (value.length >= 2) {\n            value = value.substring(0, 2) + '/' + value.substring(2, 4);\n        }\n        e.target.value = value;\n    }\n\n    formatCVV(e) {\n        e.target.value = e.target.value.replace(/[^0-9]/g, '');\n    }\n\n    setupEnhancedValidation() {\n        // Enhanced real-time validation with visual feedback\n        const validationRules = {\n            'card-number': this.validateCardNumberField.bind(this),\n            'expiry': this.validateExpiryField.bind(this),\n            'cvv': this.validateCVVField.bind(this),\n            'cardholder-name': this.validateNameField.bind(this)\n        };\n\n        Object.keys(validationRules).forEach(fieldId => {\n            const field = document.getElementById(fieldId);\n            if (field) {\n                field.addEventListener('input', () => {\n                    if (field.value.trim()) {\n                        validationRules[fieldId](field);\n                    }\n                });\n            }\n        });\n    }\n\n    validateCardNumberField(field) {\n        const value = field.value.replace(/\\s/g, '');\n        const isValid = this.isValidCardNumber(value);\n        \n        this.showFieldValidation(field.id, isValid, isValid ? 'Valid card number' : 'Invalid card number');\n        \n        if (isValid) {\n            field.classList.add('valid');\n            field.classList.remove('error');\n        } else {\n            field.classList.remove('valid');\n            field.classList.add('error');\n        }\n        \n        return isValid;\n    }\n\n    validateExpiryField(field) {\n        const isValid = this.isValidExpiryDate(field.value);\n        \n        this.showFieldValidation(field.id, isValid, isValid ? 'Valid expiry date' : 'Invalid or expired date');\n        \n        if (isValid) {\n            field.classList.add('valid');\n            field.classList.remove('error');\n        } else {\n            field.classList.remove('valid');\n            field.classList.add('error');\n        }\n        \n        return isValid;\n    }\n\n    validateCVVField(field) {\n        const isValid = /^\\d{3,4}$/.test(field.value);\n        \n        this.showFieldValidation(field.id, isValid, isValid ? 'Valid security code' : 'Invalid security code');\n        \n        if (isValid) {\n            field.classList.add('valid');\n            field.classList.remove('error');\n        } else {\n            field.classList.remove('valid');\n            field.classList.add('error');\n        }\n        \n        return isValid;\n    }\n\n    validateNameField(field) {\n        const isValid = field.value.trim().length >= 2 && /^[a-zA-Z\\s]+$/.test(field.value.trim());\n        \n        this.showFieldValidation(field.id, isValid, isValid ? 'Valid name' : 'Enter valid cardholder name');\n        \n        if (isValid) {\n            field.classList.add('valid');\n            field.classList.remove('error');\n        } else {\n            field.classList.remove('valid');\n            field.classList.add('error');\n        }\n        \n        return isValid;\n    }\n\n    showFieldValidation(fieldId, isValid, message) {\n        const validationElement = document.getElementById(`${fieldId.replace('-', '')}-validation`);\n        if (validationElement) {\n            validationElement.textContent = message;\n            validationElement.className = `field-validation ${isValid ? 'valid' : 'invalid'}`;\n        }\n    }\n\n    clearFieldValidation(fieldId) {\n        const validationElement = document.getElementById(`${fieldId.replace('-', '')}-validation`);\n        if (validationElement) {\n            validationElement.textContent = '';\n            validationElement.className = 'field-validation';\n        }\n    }\n\n    showFieldLoading(fieldId) {\n        const field = document.getElementById(fieldId);\n        field.classList.add('field-loading');\n    }\n\n    hideFieldLoading(fieldId) {\n        const field = document.getElementById(fieldId);\n        field.classList.remove('field-loading');\n    }\n\n    isValidCardNumber(number) {\n        // Luhn algorithm\n        const cleaned = number.replace(/\\s/g, '');\n        if (!/^\\d{13,19}$/.test(cleaned)) return false;\n        \n        let sum = 0;\n        let alternate = false;\n        \n        for (let i = cleaned.length - 1; i >= 0; i--) {\n            let n = parseInt(cleaned.charAt(i), 10);\n            \n            if (alternate) {\n                n *= 2;\n                if (n > 9) {\n                    n = (n % 10) + 1;\n                }\n            }\n            \n            sum += n;\n            alternate = !alternate;\n        }\n        \n        return (sum % 10) === 0;\n    }\n\n    isValidExpiryDate(expiry) {\n        const pattern = /^(0[1-9]|1[0-2])\\/\\d{2}$/;\n        if (!pattern.test(expiry)) return false;\n\n        const [month, year] = expiry.split('/');\n        const currentDate = new Date();\n        const currentYear = currentDate.getFullYear() % 100;\n        const currentMonth = currentDate.getMonth() + 1;\n\n        const expYear = parseInt(year);\n        const expMonth = parseInt(month);\n\n        if (expYear < currentYear || (expYear === currentYear && expMonth < currentMonth)) {\n            return false;\n        }\n\n        return true;\n    }\n\n    checkFormCompletion() {\n        const selectedPaymentMethod = document.querySelector('input[name=\"payment-method\"]:checked').value;\n        const termsAgreed = document.getElementById('terms-agreement').checked;\n        const completePaymentBtn = document.getElementById('complete-payment');\n        \n        let isFormComplete = termsAgreed;\n        \n        if (selectedPaymentMethod === 'card') {\n            const cardFields = ['card-number', 'expiry', 'cvv', 'cardholder-name'];\n            const billingFields = ['first-name', 'last-name', 'address', 'city', 'postal-code', 'country'];\n            \n            const allFieldsComplete = [...cardFields, ...billingFields].every(fieldId => {\n                const field = document.getElementById(fieldId);\n                return field && field.value.trim() !== '';\n            });\n            \n            isFormComplete = isFormComplete && allFieldsComplete;\n        }\n        \n        completePaymentBtn.disabled = !isFormComplete;\n        \n        if (isFormComplete) {\n            this.updateProgressStep(2);\n        }\n    }\n\n    updateProgressStep(step) {\n        // Update progress indicator\n        const steps = document.querySelectorAll('.progress-step');\n        steps.forEach((stepEl, index) => {\n            if (index + 1 <= step) {\n                stepEl.classList.add('active');\n                if (index + 1 < step) {\n                    stepEl.classList.add('completed');\n                }\n            } else {\n                stepEl.classList.remove('active', 'completed');\n            }\n        });\n        \n        this.currentStep = step;\n    }\n\n    setupDigitalWallets() {\n        // Apple Pay setup\n        const applePayButton = document.getElementById('apple-pay-button');\n        const googlePayButton = document.getElementById('google-pay-button');\n        \n        // Check Apple Pay availability\n        if (window.ApplePaySession && ApplePaySession.canMakePayments()) {\n            document.getElementById('apple-pay-status').textContent = 'Available';\n            applePayButton.addEventListener('click', this.handleApplePay.bind(this));\n        } else {\n            document.getElementById('apple-pay-status').textContent = 'Not Available';\n            applePayButton.addEventListener('click', this.handleWalletDemo.bind(this, 'Apple Pay'));\n        }\n        \n        // Google Pay setup (demo)\n        googlePayButton.addEventListener('click', this.handleWalletDemo.bind(this, 'Google Pay'));\n    }\n\n    async handlePayment() {\n        const selectedPaymentMethod = document.querySelector('input[name=\"payment-method\"]:checked').value;\n        \n        if (selectedPaymentMethod === 'applepay') {\n            return;\n        }\n        \n        this.updateProgressStep(3);\n        this.showLoadingOverlay('Tokenizing card details...');\n        \n        try {\n            // Step 1: Tokenize card\n            const cardData = this.getCardData();\n            this.paymentToken = await this.api.tokenizeCard(cardData);\n            \n            this.updateLoadingMessage('Processing payment...');\n            \n            // Step 2: Create payment\n            const paymentData = this.getPaymentData();\n            const paymentResult = await this.api.createPayment(paymentData);\n            \n            this.hideLoadingOverlay();\n            \n            if (paymentResult.requires_3ds) {\n                this.show3DSChallenge();\n            } else if (paymentResult.approved) {\n                this.showSuccessModal(paymentResult);\n            } else {\n                this.showErrorModal(paymentResult);\n            }\n            \n        } catch (error) {\n            this.hideLoadingOverlay();\n            this.showErrorModal({\n                response_code: '30000',\n                response_summary: 'Network error. Please try again.',\n                decline_reason: 'network_error'\n            });\n        }\n    }\n\n    getCardData() {\n        return {\n            number: document.getElementById('card-number').value,\n            expiry_month: document.getElementById('expiry').value.split('/')[0],\n            expiry_year: '20' + document.getElementById('expiry').value.split('/')[1],\n            cvv: document.getElementById('cvv').value,\n            name: document.getElementById('cardholder-name').value\n        };\n    }\n\n    getPaymentData() {\n        return {\n            source: {\n                type: 'token',\n                token: this.paymentToken.token\n            },\n            amount: 16120, // €161.20 in cents\n            currency: 'EUR',\n            reference: 'iPhone Cases Order',\n            customer: {\n                email: 'customer@example.com',\n                name: document.getElementById('cardholder-name').value\n            },\n            billing_address: {\n                address_line1: document.getElementById('address').value,\n                city: document.getElementById('city').value,\n                zip: document.getElementById('postal-code').value,\n                country: document.getElementById('country').value\n            },\n            '3ds': {\n                enabled: true\n            },\n            success_url: window.location.href + '?success=true',\n            failure_url: window.location.href + '?failure=true'\n        };\n    }\n\n    show3DSChallenge() {\n        document.getElementById('threeds-modal').style.display = 'flex';\n    }\n\n    async handleThreeDSVerification() {\n        const code = document.getElementById('threeds-code').value;\n        \n        if (code.length === 6) {\n            this.showLoadingOverlay('Verifying authentication...');\n            \n            // Simulate 3DS verification\n            await this.api.delay(2000);\n            \n            document.getElementById('threeds-modal').style.display = 'none';\n            this.hideLoadingOverlay();\n            \n            // Simulate successful payment after 3DS\n            const successResult = {\n                id: 'pay_' + Math.random().toString(36).substr(2, 16),\n                status: 'Authorized',\n                approved: true,\n                reference: 'ORD-' + Math.random().toString(36).substr(2, 9).toUpperCase()\n            };\n            \n            this.showSuccessModal(successResult);\n        } else {\n            this.showNotification('Please enter a 6-digit verification code', 'error');\n        }\n    }\n\n    async handleWalletDemo(walletType) {\n        this.showLoadingOverlay(`Processing ${walletType} payment...`);\n        \n        // Simulate wallet payment processing\n        await this.api.delay(1500);\n        \n        this.hideLoadingOverlay();\n        \n        const successResult = {\n            id: 'pay_' + Math.random().toString(36).substr(2, 16),\n            status: 'Authorized',\n            approved: true,\n            reference: 'ORD-' + Math.random().toString(36).substr(2, 9).toUpperCase(),\n            payment_method: walletType\n        };\n        \n        this.showSuccessModal(successResult);\n    }\n\n    showSuccessModal(paymentResult) {\n        document.getElementById('order-id').textContent = paymentResult.reference || paymentResult.id;\n        document.getElementById('transaction-id').textContent = paymentResult.id;\n        document.getElementById('payment-method-used').textContent = paymentResult.payment_method || this.paymentToken?.scheme || 'Credit Card';\n        document.getElementById('success-modal').style.display = 'flex';\n    }\n\n    showErrorModal(paymentResult) {\n        document.getElementById('error-message').textContent = paymentResult.response_summary || 'Payment failed';\n        document.getElementById('error-code-value').textContent = paymentResult.response_code || '20000';\n        document.getElementById('error-modal').style.display = 'flex';\n    }\n\n    retryPayment() {\n        document.getElementById('error-modal').style.display = 'none';\n        // Reset form state\n        this.updateProgressStep(1);\n    }\n\n    changePaymentMethod() {\n        document.getElementById('error-modal').style.display = 'none';\n        // Switch to wallet payment\n        document.querySelector('input[name=\"payment-method\"][value=\"applepay\"]').checked = true;\n        document.querySelector('input[name=\"payment-method\"][value=\"applepay\"]').dispatchEvent(new Event('change'));\n    }\n\n    showLoadingOverlay(message = 'Processing your payment...') {\n        const overlay = document.getElementById('loading-overlay');\n        const messageEl = overlay.querySelector('p');\n        messageEl.textContent = message;\n        overlay.style.display = 'flex';\n    }\n\n    updateLoadingMessage(message) {\n        const overlay = document.getElementById('loading-overlay');\n        const messageEl = overlay.querySelector('p');\n        messageEl.textContent = message;\n    }\n\n    hideLoadingOverlay() {\n        document.getElementById('loading-overlay').style.display = 'none';\n    }\n\n    showNotification(message, type = 'info') {\n        const notification = document.createElement('div');\n        notification.className = `notification ${type}`;\n        notification.style.cssText = `\n            position: fixed;\n            top: 20px;\n            right: 20px;\n            padding: 15px 20px;\n            background: ${type === 'error' ? '#e74c3c' : type === 'success' ? '#27ae60' : '#323416'};\n            color: white;\n            border-radius: 8px;\n            z-index: 1002;\n            font-weight: 500;\n            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);\n            animation: slideInRight 0.3s ease-out;\n        `;\n        notification.textContent = message;\n\n        document.body.appendChild(notification);\n\n        setTimeout(() => {\n            notification.style.animation = 'slideOutRight 0.3s ease-in';\n            setTimeout(() => notification.remove(), 300);\n        }, 5000);\n    }\n\n    // Validation helper methods\n    validateField(e) {\n        const field = e.target;\n        const fieldId = field.id;\n        \n        switch (fieldId) {\n            case 'card-number':\n                this.validateCardNumberField(field);\n                break;\n            case 'expiry':\n                this.validateExpiryField(field);\n                break;\n            case 'cvv':\n                this.validateCVVField(field);\n                break;\n            case 'cardholder-name':\n                this.validateNameField(field);\n                break;\n        }\n        \n        this.checkFormCompletion();\n    }\n\n    validateCardNumber() {\n        const field = document.getElementById('card-number');\n        this.validateCardNumberField(field);\n    }\n\n    validateExpiryDate() {\n        const field = document.getElementById('expiry');\n        this.validateExpiryField(field);\n    }\n\n    validateCVV() {\n        const field = document.getElementById('cvv');\n        this.validateCVVField(field);\n    }\n\n    validateCardholderName() {\n        const field = document.getElementById('cardholder-name');\n        this.validateNameField(field);\n    }\n}\n\n// Add CSS animations\nconst style = document.createElement('style');\nstyle.textContent = `\n    @keyframes slideInRight {\n        from {\n            transform: translateX(100%);\n            opacity: 0;\n        }\n        to {\n            transform: translateX(0);\n            opacity: 1;\n        }\n    }\n    \n    @keyframes slideOutRight {\n        from {\n            transform: translateX(0);\n            opacity: 1;\n        }\n        to {\n            transform: translateX(100%);\n            opacity: 0;\n        }\n    }\n`;\ndocument.head.appendChild(style);\n\n// Initialize enhanced checkout page\ndocument.addEventListener('DOMContentLoaded', () => {\n    new EnhancedCheckoutPage();\n\n    // Enhanced demo information\n    console.log('=== ENHANCED CHECKOUT.COM DEMO ===');\n    console.log('🔹 Card Testing:');\n    console.log('  ✅ Success: 4242424242424242');\n    console.log('  🔐 3D Secure: 4000000000003220');\n    console.log('  ❌ Declined: 4000000000000002');\n    console.log('  ⚠️ Invalid: 4000000000000119');\n    console.log('');\n    console.log('🔹 Features:');\n    console.log('  • Real-time card validation');\n    console.log('  • BIN lookup simulation');\n    console.log('  • 3D Secure authentication');\n    console.log('  • Digital wallet integration');\n    console.log('  • Enhanced error handling');\n    console.log('  • Progress tracking');\n    console.log('====================================');\n});