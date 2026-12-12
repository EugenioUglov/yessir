class FirebaseData {
    async signIn({email, password}) {
        try {
            const userCredential = await firebase.auth().signInWithEmailAndPassword(email, password);
            return userCredential.user;
        } catch (error) {
            throw new Error(error.message);
        }
    }

    async signOut() {
        await firebase.auth().signOut();
    }

    getCurrentUser() {
        return firebase.auth().currentUser;
    }

    onAuthStateChanged(callback) {
        return firebase.auth().onAuthStateChanged(callback);
    }

    async getActionBlocksMapStringAsync({onGetActionBlocks, onError}) {
        const user = firebase.auth().currentUser;
        if (!user) {
            onError('Не авторизован');
            return;
        }

        const dbRef = firebase.database().ref();
        const userRef = dbRef.child('users').child(user.uid);

        try {
            const snapshot = await userRef.once('value');
            const userData = snapshot.val();

            if (!userData || !userData.actionBlocksKey) {
                onError('Данные пользователя не найдены');
                return;
            }

            const actionBlocksRef = dbRef.child('actionBlocks').child(userData.actionBlocksKey);

            actionBlocksRef.on('value', (snapshot) => {
                const actionBlocksMapString = snapshot.val();
                onGetActionBlocks(actionBlocksMapString);
            });
        } catch (error) {
            onError(error.message);
        }
    }

    async saveActionBlocksAsync({ actionBlocksMapString, onSuccess, onError }) {
        const user = firebase.auth().currentUser;
        if (!user) {
            onError('Не авторизован');
            return;
        }

        const dbRef = firebase.database().ref();
        const userRef = dbRef.child('users').child(user.uid);

        try {
            const snapshot = await userRef.once('value');
            const userData = snapshot.val();

            if (!userData || !userData.actionBlocksKey) {
                onError('Ключ Action-Blocks не найден');
                return;
            }

            const newdata = {};
            newdata[userData.actionBlocksKey] = actionBlocksMapString;

            const actionBlocksRef = dbRef.child('actionBlocks');
            await actionBlocksRef.update(newdata);

            onSuccess();
        } catch (error) {
            onError(error.message);
        }
    }
}
