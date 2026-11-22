import type { Summary } from "../../types/summaryTypes";
import { useAsyncStatus } from "../../fetching/helper/ErrorHandling";
import { PieChart } from "../../components/PieChart";
import { toDisplay } from "../../constants/categories";
import { useFoodSummary } from "../../fetching/UseSummary";

export default function FoodSummary(){
    const queryString = window.location.search;
    const urlParams = new URLSearchParams(queryString);
    const fetchedCommitteeId: string | null = urlParams.get('id');

    const { summary, loading, error } = useFoodSummary(fetchedCommitteeId);
    const displayedLabels: string[] = toDisplay(summary?.labels ?? []);
    const displayedSummary: Summary = {labels: displayedLabels, datasets: summary?.datasets ?? []}

    const status = useAsyncStatus({loading, error});

    if (fetchedCommitteeId == null){
        return <div>Something went wrong when fetching the url parameter...<br/>The committee id parameter doesn't seem to be present</div>
    }

    if (status) {return status;}
    return (
        <div>
            <PieChart data={displayedSummary} />
        </div>
    )
}