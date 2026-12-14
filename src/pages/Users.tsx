import { useEffect, useState } from "react";
import { useUsers } from "../fetching/useUsers";
import type { UserDTO } from "../types/authTypes";
import { useAuth } from "../auth/AuthContext";
import { MissingAdminTokenMessage } from "../fetching/helper/ErrorHandling";


export default function UsersPage(){
  
    const [users, setUsers] = useState<UserDTO[]>([]);

    const { users: fetchedUsers, loading, error} = useUsers();
    const { token } = useAuth();

    if (token == null) {return <MissingAdminTokenMessage />}

    useEffect(() => {
        if (fetchedUsers) {
        setUsers(fetchedUsers);
        }
    }, [fetchedUsers]);

    return (
        <>
        <ul>
            {users.map((user: UserDTO) => {
                return (
                <li>
                    {user.username} : {user.role}, actif.ve : {user.active ? "oui" : "non"} 
                </li>
            )
            })}
        </ul>
        </>
    )
}