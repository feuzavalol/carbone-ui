import { useEffect, useState } from "react";
import { toDisplay, type Committee } from "../types/committeeTypes";
import { useAllCommittees } from "../fetching/UseCommittee";
import { useAuth } from "../auth/AuthContext";
import { MissingAdminTokenMessage } from "../fetching/helper/ErrorHandling";
import { useRouteChange } from "../components/helper/onRouteChange";

export default function CommitteePage(){
    const { goTo } = useRouteChange();
    const [committees, setCommittees] = useState<Committee[]>([]);

    const { committees: fetchedCommittees, loading, error} = useAllCommittees();
    const { token } = useAuth();

    useEffect(() => {
        if (fetchedCommittees) {
        setCommittees(fetchedCommittees);
        }
    }, [fetchedCommittees]);

    if (token == null) {return <MissingAdminTokenMessage />}

    return (
        <>
        <ul>
            {committees.map((c: Committee) => {
                return (
                <li>
                    {toDisplay(c)} 
                </li>
            )
            })}
        </ul>
        <br/>
        <button onClick={() => goTo("/createCommittee")}>Create Committee</button>
        </>
    )
}