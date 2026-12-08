class AuthController {
    constructor({view, model}) {
        this.#view = view;
        this.#model = model;

        this.#view.setOnClose(() => {
            if (this.#onPanelClose) this.#onPanelClose();
        });

        this.#view.setSubmitHandler(credentials => this.#handleLogin(credentials));
        this.#view.setRegisterSubmitHandler(credentials => this.#handleRegister(credentials));
    }

    #view;
    #model;
    #onPanelClose;
    #onAuthSuccess;

    setOnPanelClose(handler) {
        this.#onPanelClose = handler;
    }

    setOnAuthSuccess(handler) {
        this.#onAuthSuccess = handler;
    }

    async #handleLogin({email, password}) {
        if (!email || !password) {
            this.#view.showLoginError('Заполните все поля');
            return;
        }
        this.#view.setLoading(true);
        this.#view.showLoginError('');
        try {
            const result = await this.#model.signIn({email, password});
            if (result.success) {
                this.#view.hideAll();
                this.#view.clearInputs();
                if (this.#onAuthSuccess) this.#onAuthSuccess(result.user);
            } else {
                this.#view.showLoginError(result.error);
            }
        } finally {
            this.#view.setLoading(false);
        }
    }

    async #handleRegister({email, password, confirm}) {
        if (!email || !password || !confirm) {
            this.#view.showRegisterError('Заполните все поля');
            return;
        }
        if (password !== confirm) {
            this.#view.showRegisterError('Пароли не совпадают');
            return;
        }
        if (password.length < 6) {
            this.#view.showRegisterError('Пароль должен быть не короче 6 символов');
            return;
        }
        this.#view.setLoading(true);
        this.#view.showRegisterError('');
        try {
            const result = await this.#model.signUp({email, password});
            if (result.success) {
                this.#view.hideAll();
                this.#view.clearInputs();
                if (this.#onAuthSuccess) this.#onAuthSuccess(result.user);
            } else {
                this.#view.showRegisterError(result.error);
            }
        } finally {
            this.#view.setLoading(false);
        }
    }

    async signOut() {
        const result = await this.#model.signOut();
        if (result.success && this.#onPanelClose) {
            this.#onPanelClose();
        }
        return result;
    }

    getCurrentUser() {
        return this.#model.getCurrentUser();
    }

    onAuthStateChanged(callback) {
        return this.#model.onAuthStateChanged(callback);
    }
}
