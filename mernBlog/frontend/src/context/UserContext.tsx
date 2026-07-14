import { createContext, useState, useEffect } from 'react';
import { storeInSession, getFromSession, removeFromSession, logOutUser } from '../components/session.tsx';


export const UserContext = createContext<any>({access_token: null});

const UserProvider = ({ children } : { children: React.ReactNode }) => {
    const [userAuth, setUserAuth] = useState<any>(null);

    useEffect(() => {
        const user = getFromSession('user');
        if (user) {
            setUserAuth(user);
        }
        else {
            setUserAuth({access_token: null});
        }
    }, [])

    return (
        <UserContext.Provider value={{ userAuth, setUserAuth, storeInSession, getFromSession, removeFromSession, logOutUser }}>
            {children}
        </UserContext.Provider>
    );
}

export default UserProvider;