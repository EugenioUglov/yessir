class AuthModel {
    constructor() {
        this.#auth = firebase.auth();
    }

    #auth;

    async signIn({email, password}) {
        try {
            const userCredential = await this.#auth.signInWithEmailAndPassword(email, password);
            return { success: true, user: userCredential.user };
        } catch (error) {
            return { success: false, error: this.#normalizeError(error) };
        }
    }

    async signUp({email, password}) {
        try {
            const userCredential = await this.#auth.createUserWithEmailAndPassword(email, password);
            return { success: true, user: userCredential.user };
        } catch (error) {
            return { success: false, error: this.#normalizeError(error) };
        }
    }

    async signOut() {
        try {
            await this.#auth.signOut();
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    getCurrentUser() {
        return this.#auth.currentUser;
    }

    onAuthStateChanged(callback) {
        return this.#auth.onAuthStateChanged(callback);
    }

    #normalizeError(error) {
        const map = {
            'auth/user-not-found': 'Пользователь с таким email не найден',
            'auth/wrong-password': 'Неверный пароль',
            'auth/email-already-in-use': 'Этот email уже используется',
            'auth/weak-password': 'Пароль слишком простой (минимум 6 символов)',
            'auth/invalid-email': 'Неверный формат email',
            'auth/too-many-requests': 'Слишком много попыток. Попробуйте позже',
            'auth/network-request-failed': 'Ошибка сети. Проверьте подключение к интернету',
        };
        return map[error.code] || error.message || 'Произошла ошибка авторизации';
    }
}
