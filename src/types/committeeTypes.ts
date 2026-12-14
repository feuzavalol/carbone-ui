import type { CommitteeCategory } from "../constants/roles";

type Committee = {
  id: string,
  category: CommitteeCategory,
  number: number,
  year: number
};

type CreatedCommittee = {
  category: CommitteeCategory,
  number: number | null,
  year: number,
  active: boolean,
  isListe: boolean,
}

const EmptyCommittee: () => Committee = () => {
    return {
      id: "",
      category: "",
      number: 0,
      year: 0,
    }
  }

const toDisplay = (c: Committee) => {
      if (c.number >= 1) {
          return `${c.category} n°${c.number} ${c.year} `;
      }
      else {
          return `${c.category} ${c.year} `
      }
      
  }

export type { Committee, CreatedCommittee }
export { EmptyCommittee, toDisplay }