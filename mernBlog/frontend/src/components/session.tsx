

const storeInSession = (key : string, value : any) : any  => {
    return sessionStorage.setItem(key, JSON.stringify(value));
}

const getFromSession = (key : string) => {
    const value = sessionStorage.getItem(key);
    return value ? JSON.parse(value) : null;
}

const removeFromSession = (key : string) => {
    return sessionStorage.removeItem(key);
}

const logOutUser = () => {
    sessionStorage.clear();
    window.location.href = '/'; 
}

export { storeInSession, getFromSession, removeFromSession, logOutUser };