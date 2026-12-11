import { useEffect, useState } from "react";
import { type Committee } from "../types/committeeTypes";
import { useAllCommittees } from "../fetching/UseCommittee";
import { useAuth } from "../auth/AuthContext";
import { MissingAdminTokenMessage } from "../fetching/helper/ErrorHandling";

export default function CommitteePage(){
    const [committees, setCommittees] = useState<Committee[]>([]);

    const { committees: fetchedCommittees, loading, error} = useAllCommittees();
    const { token } = useAuth();

    if (token == null) {return <MissingAdminTokenMessage />}

    useEffect(() => {
        if (fetchedCommittees) {
        setCommittees(fetchedCommittees);
        }
    }, [fetchedCommittees]);

    return (
        <>
        <ul>
            {committees.map((c: Committee) => {
                return (
                <li>
                    [{c.id}] {c.category} n°{c.number} {c.year} 
                </li>
            )
            })}
        </ul>
        </>
    )
}