import type { CreatedCommittee } from "../committeeTypes"

type CreateCommitteeRequest = {
  committee: CreatedCommittee
}

function createCreateCommitteeRequest(committee: CreatedCommittee): CreateCommitteeRequest{
    return { committee };
}

export type { CreateCommitteeRequest }
export { createCreateCommitteeRequest }