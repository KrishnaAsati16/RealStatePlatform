import { createContext, useContext } from "react";
import { AuthValue } from "../types";

export const Auth = createContext<AuthValue>({ user: null, loading: true, login: () => {}, logout: () => {} });
export const useAuth = () => useContext(Auth);
