import { account } from "@/models/client/config";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

import { AppwriteException,ID,Models } from "appwrite";

interface userPrefs{
    reputation:number;
}

interface AuthStore {
    session: Models.Session | null;
    jwt: string | null;
    user: Models.User<userPrefs> | null;
    hydrated: boolean;
    setHyderated: () => void;
    verifySession: () => Promise<void>;
    login: (email: string, password: string) => Promise<{ success: boolean; error: AppwriteException | null }>;
    createAccount: (name: string, email: string, password: string) => Promise<{ success: boolean; error: AppwriteException | null }>;
    logout: () => Promise<void>;
}

export const useAuthStore= create<AuthStore>()(
    persist(
        immer((set)=>({
            session:null,
            jwt:null,
            user:null,
            hyderated:false,

            setHyderated(){
                set({hydrated:true})
            },

      async verfiySession() {
        try {
          const session = await account.getSession("current")
          set({session})

        } catch (error) {
          console.log(error)
        }
      },

      async login(email: string, password: string) {
        try {
          const session = await account.createEmailPasswordSession(email, password)
          const [user, {jwt}] = await Promise.all([
            account.get<userPrefs>(),
            account.createJWT()

          ])
          if (!user.prefs?.reputation) await account.updatePrefs<userPrefs>({
            reputation: 0
          })

          set({session, user, jwt})
          
          return { success: true, error: null }

        } catch (error) {

          console.log(error)
          return {
            success: false,
            error: error instanceof AppwriteException ? error: null,
            
          }
        }
      },

      async createAccount(name: string, email: string, password: string) {
        try {
          await account.create(ID.unique(), email, password, name)
          return { success: true, error: null }
        } catch (error) {
          console.log(error)
          return {
            success: false,
            error: error instanceof AppwriteException ? error: null,
            
          }
        }
      },

      async logout() {
        try {
          await account.deleteSessions()
          set({session: null, jwt: null, user: null})
          
        } catch (error) {
          console.log(error)
        }
      },       
        })),
        {
            name:"auth-storage",
            onRehydrateStorage(){
                return (state,error)=>{
                    if(!error) state?.setHyderated();
                }
            }
        }
    )
)