// This page is used to create a committee when you're an admin user

import { useEffect, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { type CommitteeCategory, NumberNeedingCategories } from "../constants/roles";
import { useAllCommittees, useCommitteeCategories, useCreateCommittee } from "../fetching/UseCommittee";
import { MissingTokenMessage, useAsyncStatus } from "../fetching/helper/ErrorHandling";
import type { Committee, CreatedCommittee } from "../types/committeeTypes";
import {
  createCreateCommitteeRequest,
  type CreateCommitteeRequest,
} from "../types/Requests/CreateCommitteeRequest";

type ApiAnswer = { success: boolean; message: string };

const emptyCreatedCommittee = (): CreatedCommittee => ({
  category: "" as CommitteeCategory,
  number: null,
  year: 2026,
  active: true,
  isListe: false,
});

export function CreateCommitteePage() {
  const { mutate: createCommittee } = useCreateCommittee();
  const [committee, setCommittee] = useState<CreatedCommittee>(emptyCreatedCommittee);
  const [loadingCreate, setLoading] = useState(false);
  const [errorCreate, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [committees, setCommittees] = useState<Committee[]>([]);
  const [search, setSearch] = useState("");

  const { token } = useAuth();
  const { committees: fetchedCommittees, loading: loadingCommittees, error: errorCommittees } = useAllCommittees();

  useEffect(() => {
    if (fetchedCommittees) {
      setCommittees(fetchedCommittees);
    }
  }, [fetchedCommittees]);

  const { categories, loadingCategories, errorCategories } = useCommitteeCategories(committee.year);
  const status = useAsyncStatus({ loading: loadingCategories, error: errorCategories });

  if (token == null) return <MissingTokenMessage />;
  if (status) return status;

  // Every word typed must appear in "category n°number year" (e.g. "bde 2 2026")
  const searchTerms = search.toLowerCase().split(/\s+/).filter(Boolean);
  const filteredCommittees = committees.filter((c: Committee) => {
    const text = `${c.category} n°${c.number} ${c.year}`.toLowerCase();
    return searchTerms.every((term) => text.includes(term));
  });

  const needNumber: boolean = committee.category
    ? NumberNeedingCategories.includes(committee.category)
    : false;

  const handleSpecificChange = <K extends keyof CreatedCommittee>(
    fieldName: K,
    fieldValue: CreatedCommittee[K]
  ) => {
    setSuccessMessage(null);
    setCommittee((prev) => ({ ...prev, [fieldName]: fieldValue }));
  };

  function handleCategorySelect(e: React.ChangeEvent<HTMLSelectElement>) {
    const newCategory = e.target.value as CommitteeCategory;
    setSuccessMessage(null);
    // Update category and number together so the number always matches the category
    setCommittee((prev) => ({
      ...prev,
      category: newCategory,
      number: NumberNeedingCategories.includes(newCategory) ? (prev.number || 1) : 0,
    }));
  }

  function handleNumberChange(e: React.ChangeEvent<HTMLInputElement>) {
    handleSpecificChange("number", Number(e.target.value));
  }

  function handleYearChange(e: React.ChangeEvent<HTMLInputElement>) {
    handleSpecificChange("year", Number(e.target.value));
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMessage(null);
    try {
      if (!committee.category) {
        throw new Error("Le champ 'association' manque");
      }
      if (needNumber && (!committee.number || committee.number < 1)) {
        throw new Error("Le champ 'numéro' manque");
      }
      else {
        committee.number = null;
      }
      if (!committee.year) {
        throw new Error("Le champ 'année' manque");
      }
      console.log(committee);
      const request: CreateCommitteeRequest = createCreateCommitteeRequest(committee);
      const answer = await createCommittee(request);

      if (!answer.success) {
        setError(answer.message);
      } else {
        setSuccessMessage(answer.message || "Comité créé.");
        // Show the new committee in the list right away (no id until the list is refetched)
        setCommittees((prev) => [
          ...prev,
          { id: "", category: committee.category, number: committee.number || 0, year: committee.year },
        ]);
        setCommittee(emptyCreatedCommittee());
      }
    } catch (err: any) {
      console.log(err);
      setError("Something went wrong: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.layout}>
      <div style={styles.card}>
        <div style={styles.tabs}>Create committee</div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <label style={styles.label}>
            Année
            <input
              style={styles.input}
              name="year"
              type="number"
              value={committee.year}
              min={2000}
              step={1}
              onChange={handleYearChange}
              required
            />
          </label>

          <label style={styles.label}>
            Association
            <select
              name="select-category"
              value={committee.category ?? ""}
              onChange={handleCategorySelect}
              required
            >
              <option value="" disabled>choisissez l'asso</option>
              {categories.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>

          {needNumber && (
            <label style={styles.label}>
              Numéro
              <input
                style={styles.input}
                name="number"
                type="number"
                value={committee.number || 0}
                min={1}
                max={3}
                step={1}
                onChange={handleNumberChange}
                required
              />
            </label>
          )}

          <label style={styles.checkboxLabel}>
            <input
              name="active"
              type="checkbox"
              checked={committee.active}
              onChange={(e) => handleSpecificChange("active", e.target.checked)}
            />
            Actif
          </label>

          <label style={styles.checkboxLabel}>
            <input
              name="isListe"
              type="checkbox"
              checked={committee.isListe}
              onChange={(e) => handleSpecificChange("isListe", e.target.checked)}
            />
            Liste
          </label>

          <button type="submit" disabled={loadingCreate} style={styles.submit}>
            {loadingCreate ? "Please wait…" : "Create committee"}
          </button>
        </form>

        {errorCreate && <p style={styles.error}>{errorCreate}</p>}
        {successMessage && <p style={styles.success}>{successMessage}</p>}
      </div>

      {/* The list's height follows the form card: the scroll area is absolutely
          positioned inside a stretched flex item, so it never makes the row taller. */}
      <div style={styles.listCard}>
        <div style={styles.listPanel}>
          <div style={styles.listHeader}>
            <div style={styles.listTitle}>
              Existing committees ({filteredCommittees.length}
              {searchTerms.length > 0 ? `/${committees.length}` : ""})
            </div>
            <input
              style={styles.input}
              type="search"
              placeholder="Search a committee"
              aria-label="Search a committee"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div style={styles.listBody}>
            {loadingCommittees && <p style={styles.muted}>Loading…</p>}
            {errorCommittees && <p style={styles.error}>Could not load committees.</p>}
            {!loadingCommittees && !errorCommittees && committees.length === 0 && (
              <p style={styles.muted}>No committees yet.</p>
            )}
            {committees.length > 0 && filteredCommittees.length === 0 && (
              <p style={styles.muted}>No committee matches "{search}".</p>
            )}
            <ul style={styles.list}>
              {filteredCommittees.map((c: Committee) => (
                <li key={`${c.category}-${c.number}-${c.year}`} style={styles.listItem}>
                  {c.category} n°{c.number} {c.year}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#f5f5f5",
    fontFamily: "system-ui, sans-serif",
  },
  layout: {
    display: "flex",
    alignItems: "stretch",
    gap: 16,
  },
  card: {
    width: 360,
    background: "#fff",
    borderRadius: 8,
    padding: 24,
    boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
  },
  tabs: {
    display: "flex",
    marginBottom: 20,
    borderBottom: "1px solid #e0e0e0",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  label: {
    display: "flex",
    flexDirection: "column",
    fontSize: 13,
    color: "#333",
    gap: 4,
  },
  checkboxLabel: {
    display: "flex",
    alignItems: "center",
    fontSize: 13,
    color: "#333",
    gap: 8,
  },
  input: {
    padding: "8px 10px",
    fontSize: 14,
    border: "1px solid #ccc",
    borderRadius: 4,
  },
  submit: {
    marginTop: 8,
    padding: "10px 0",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: 4,
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
  },
  error: {
    marginTop: 16,
    color: "#dc2626",
    fontSize: 13,
  },
  listCard: {
    position: "relative",
    width: 280,
    background: "#fff",
    borderRadius: 8,
    boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
  },
  listPanel: {
    position: "absolute",
    inset: 0,
    display: "flex",
    flexDirection: "column",
  },
  listHeader: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
    padding: "24px 24px 12px",
    borderBottom: "1px solid #e0e0e0",
  },
  listBody: {
    flex: 1,
    minHeight: 0,
    overflowY: "auto",
    padding: "4px 24px 24px",
  },
  listTitle: {
    fontSize: 14,
    fontWeight: 600,
    color: "#333",
  },
  list: {
    listStyle: "none",
    margin: 0,
    padding: 0,
  },
  listItem: {
    padding: "6px 0",
    fontSize: 13,
    color: "#333",
    borderBottom: "1px solid #f0f0f0",
  },
  muted: {
    fontSize: 13,
    color: "#888",
  },
  success: {
    marginTop: 16,
    color: "#16a34a",
    fontSize: 13,
  },
};