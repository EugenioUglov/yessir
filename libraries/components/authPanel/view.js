class AuthView {
    constructor({domContainer}) {
        this.#domContainer = domContainer;
        this.#bindCloseButtons();
    }

    #domContainer;

    #bindCloseButtons() {
        // Close login panel
        this.#domContainer.querySelector('#auth-panel .auth-close-icon')?.addEventListener('click', () => {
            this.hideLogin();
            this.#onClose?.();
        });

        // Close register panel
        this.#domContainer.querySelector('#auth-register-panel .auth-close-icon')?.addEventListener('click', () => {
            this.hideRegister();
            this.#onClose?.();
        });

        // Switch to register
        const btnRegister = this.#domContainer.querySelector('#auth-btn-register');
        if (btnRegister) {
            btnRegister.addEventListener('click', () => {
                this.hideLogin();
                this.showRegister();
            });
        }

        // Switch back to login
        const btnBack = this.#domContainer.querySelector('#auth-btn-back-to-login');
        if (btnBack) {
            btnBack.addEventListener('click', () => {
                this.hideRegister();
                this.showLogin();
            });
        }
    }

    #onClose;

    setOnClose(handler) {
        this.#onClose = handler;
    }

    showLogin() {
        const panel = this.#domContainer.querySelector('#auth-panel');
        const register = this.#domContainer.querySelector('#auth-register-panel');
        if (register) register.style.display = 'none';
        if (panel) {
            panel.style.display = 'flex';
            panel.querySelector('#auth-email')?.focus();
        }
        this.#clearError('auth-error');
        this.#clearError('auth-register-error');
    }

    hideLogin() {
        const panel = this.#domContainer.querySelector('#auth-panel');
        if (panel) panel.style.display = 'none';
    }

    showRegister() {
        const panel = this.#domContainer.querySelector('#auth-panel');
        const register = this.#domContainer.querySelector('#auth-register-panel');
        if (panel) panel.style.display = 'none';
        if (register) {
            register.style.display = 'flex';
            register.querySelector('#auth-reg-email')?.focus();
        }
        this.#clearError('auth-error');
        this.#clearError('auth-register-error');
    }

    hideRegister() {
        const register = this.#domContainer.querySelector('#auth-register-panel');
        if (register) register.style.display = 'none';
    }

    hideAll() {
        this.hideLogin();
        this.hideRegister();
    }

    getLoginCredentials() {
        const email = this.#domContainer.querySelector('#auth-email')?.value?.trim() || '';
        const password = this.#domContainer.querySelector('#auth-password')?.value || '';
        return {email, password};
    }

    getRegisterCredentials() {
        const email = this.#domContainer.querySelector('#auth-reg-email')?.value?.trim() || '';
        const password = this.#domContainer.querySelector('#auth-reg-password')?.value || '';
        const confirm = this.#domContainer.querySelector('#auth-reg-password-confirm')?.value || '';
        return {email, password, confirm};
    }

    clearInputs() {
        const inputs = this.#domContainer.querySelectorAll('input');
        inputs.forEach(input => (input.value = ''));
    }

    showLoginError(message) {
        this.#showError('auth-error', message);
    }

    showRegisterError(message) {
        this.#showError('auth-register-error', message);
    }

    #showError(elementId, message) {
        const el = this.#domContainer.querySelector('#' + elementId);
        if (!el) return;
        el.textContent = message;
        el.style.display = 'block';
    }

    #clearError(elementId) {
        const el = this.#domContainer.querySelector('#' + elementId);
        if (!el) return;
        el.textContent = '';
        el.style.display = 'none';
    }

    setSubmitHandler(handler) {
        const form = this.#domContainer.querySelector('#auth-form');
        if (!form) return;
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            handler(this.getLoginCredentials());
        });
    }

    setRegisterSubmitHandler(handler) {
        const form = this.#domContainer.querySelector('#auth-register-form');
        if (!form) return;
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            handler(this.getRegisterCredentials());
        });
    }

    setLoading(loading) {
        const btn = this.#domContainer.querySelector('#auth-btn-submit');
        const btnReg = this.#domContainer.querySelector('#auth-btn-register-submit');
        if (btn) {
            btn.disabled = loading;
            btn.textContent = loading ? 'Подождите...' : 'Войти';
        }
        if (btnReg) {
            btnReg.disabled = loading;
            btnReg.textContent = loading ? 'Создаём...' : 'Создать аккаунт';
        }
    }
}
